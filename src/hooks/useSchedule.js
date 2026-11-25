// src/hooks/useSchedule.js
import { useState, useEffect, useCallback, useMemo } from 'react';
import { apiRequest } from '../api/client';
import { MUSZAKOK } from '../constants/muszakok';
import { useAutoSchedule } from './useAutoSchedule';

function normalizeCode(val) {
  const clean = String(val ?? '00').trim().padStart(2, '0');
  return MUSZAKOK.some((m) => m.id === clean) ? clean : '00';
}

function parseScheduleString(str) {
  const map = {};
  if (!str || typeof str !== 'string') return map;

  const entries = str.split(';').filter(Boolean);
  entries.forEach((entry) => {
    const [idPart, daysPart] = entry.split(':');
    if (idPart && daysPart) {
      const workerId = Number(idPart.trim());
      const days = daysPart.split(',').map(normalizeCode);
      while (days.length < 7) days.push('00');
      map[workerId] = days.slice(0, 7);
    }
  });
  return map;
}

function serializeScheduleMap(map, workers) {
  return workers
    .map((w) => {
      const days = map[w.id] || map[Number(w.id)] || Array.of('00', '00', '00', '00', '00', '00', '00');
      return `${w.id}:${days.join(',')}`;
    })
    .join(';');
}

function getWorkerTeamAndRole(worker) {
  const raw = String(worker?.beosztas || '').trim().toLowerCase();
  const parts = raw.split(',');
  const teamPart = (parts.at(0) || '').trim();
  const rolePart = (parts.at(1) || '').trim();
  return {
    team: teamPart,
    role: rolePart || (worker?.isDagasztó ? 'dagasztó' : ''),
  };
}

function applyShiftWithRules(prevMap, workerId, dayIndex, newShiftId, workers) {
  const nextMap = { ...prevMap };

  const targetDays = nextMap[workerId]
    ? Array.from(nextMap[workerId])
    : Array.of('00', '00', '00', '00', '00', '00', '00');
  targetDays[dayIndex] = newShiftId;
  nextMap[workerId] = targetDays;

  const targetWorker = workers.find((w) => Number(w.id) === Number(workerId));
  if (!targetWorker) return nextMap;

  const { team, role } = getWorkerTeamAndRole(targetWorker);
  const isProtected = (code) => code === '08' || code === '09';

  // 1. Pék műszakvezető viszi a saját csapatát az adott napon
  const isBakerTeam = team === '11' || team === '12';
  const isShiftLeader = role === 'műszakvezető' || role === 'muszakvezeto';
  const isActiveWorkShift = newShiftId !== '00' && newShiftId !== '08' && newShiftId !== '09';

  if (isBakerTeam && isShiftLeader && isActiveWorkShift) {
    workers.forEach((member) => {
      if (Number(member.id) === Number(workerId)) return;
      const memberInfo = getWorkerTeamAndRole(member);
      if (memberInfo.team === team) {
        const memberDays = nextMap[member.id]
          ? Array.from(nextMap[member.id])
          : Array.of('00', '00', '00', '00', '00', '00', '00');

        if (!isProtected(memberDays.at(dayIndex))) {
          memberDays[dayIndex] = newShiftId;
          nextMap[member.id] = memberDays;
        }
      }
    });
  }

  // 2. Futár -> ha '02' (Raktári kisegítő), a többi futár '04' (Futár) lesz
  const isFutar = (w) => {
    const r = String(w.displayRole || '').toLowerCase();
    return r.includes('futár') || r.includes('futar');
  };

  if (isFutar(targetWorker) && newShiftId === '02') {
    workers.forEach((member) => {
      if (Number(member.id) === Number(workerId)) return;
      if (isFutar(member)) {
        const courierDays = nextMap[member.id]
          ? Array.from(nextMap[member.id])
          : Array.of('00', '00', '00', '00', '00', '00', '00');

        if (!isProtected(courierDays.at(dayIndex))) {
          courierDays[dayIndex] = '04';
          nextMap[member.id] = courierDays;
        }
      }
    });
  }

  return nextMap;
}

export const useSchedule = (session, selectedWeek, workers = new Array(), weeks = new Array()) => {
  const selectedWeekNumber =
    selectedWeek && typeof selectedWeek === 'object' ? selectedWeek.het : selectedWeek;

  const [scheduleMap, setScheduleMap] = useState({});
  const [monthlySchedules, setMonthlySchedules] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  const { generateScheduleMap } = useAutoSchedule(workers);

  // Hónap összes hetének betöltése a havi óraszámhoz és a nyomtatáshoz
  useEffect(() => {
    if (!weeks || weeks.length === 0) return;

    let isMounted = true;
    const loadAllMonthWeeks = async () => {
      try {
        const results = await Promise.all(
          weeks.map(async (w) => {
            const res = await apiRequest(
              `beosztasok.php?het=${w.het}`,
              null,
              session?.pin,
              'GET'
            );
            return { het: w.het, map: parseScheduleString(res.beosztas) };
          })
        );

        if (isMounted) {
          const combined = {};
          results.forEach((item) => {
            combined[item.het] = item.map;
          });
          setMonthlySchedules(combined);
        }
      } catch (err) {
        console.error('Havi hetek betöltési hiba:', err);
      }
    };

    loadAllMonthWeeks();
    return () => {
      isMounted = false;
    };
  }, [weeks, session?.pin]);

  // Kiválasztott hét betöltése
  useEffect(() => {
    if (!selectedWeekNumber) return;

    const loadSchedule = async () => {
      setLoading(true);
      setStatusMessage({ type: '', text: '' });
      setHasChanges(false);
      try {
        const res = await apiRequest(
          `beosztasok.php?het=${selectedWeekNumber}`,
          null,
          session?.pin,
          'GET'
        );
        const parsed = parseScheduleString(res.beosztas);
        setScheduleMap(parsed);
        setMonthlySchedules((prev) => ({ ...prev, [selectedWeekNumber]: parsed }));
      } catch (err) {
        setStatusMessage({ type: 'error', text: err.message || 'Hiba a beosztás betöltésekor.' });
      } finally {
        setLoading(false);
      }
    };

    loadSchedule();
  }, [selectedWeekNumber, session?.pin]);

  // Havi óraszámok élő kiszámítása dolgozónként (csak a hónapba eső napokra!)
  const monthlyHoursMap = useMemo(() => {
    const hoursByWorker = {};
    if (!Array.isArray(workers) || !Array.isArray(weeks) || weeks.length === 0) {
      return hoursByWorker;
    }

    const shiftHoursLookup = {};
    MUSZAKOK.forEach((m) => {
      shiftHoursLookup[m.id] = Number(m.ora) || 0;
    });

    workers.forEach((worker) => {
      let totalHours = 0;
      const wIdNum = Number(worker.id);
      const wIdStr = String(worker.id);

      weeks.forEach((week) => {
        const weekData =
          Number(week.het) === Number(selectedWeekNumber)
            ? scheduleMap
            : monthlySchedules[week.het] || {};

        const workerDays = weekData[wIdNum] || weekData[wIdStr] || new Array();

        week.days.forEach((day) => {
          if (day.isCurrentMonth) {
            const shiftCode = workerDays.at(day.dayIndex) || '00';
            totalHours += shiftHoursLookup[shiftCode] || 0;
          }
        });
      });

      hoursByWorker[worker.id] = totalHours;
    });

    return hoursByWorker;
  }, [workers, weeks, selectedWeekNumber, scheduleMap, monthlySchedules]);

  const toggleDayShift = useCallback(
    (workerId, dayIndex) => {
      setScheduleMap((prev) => {
        const currentDays = prev[workerId] || Array.of('00', '00', '00', '00', '00', '00', '00');
        const currentCode = currentDays.at(dayIndex);
        const currentIdx = MUSZAKOK.findIndex((m) => m.id === currentCode);
        const nextShiftId = MUSZAKOK.at((currentIdx + 1) % MUSZAKOK.length).id;

        return applyShiftWithRules(prev, workerId, dayIndex, nextShiftId, workers);
      });
      setHasChanges(true);
      setStatusMessage({ type: '', text: '' });
    },
    [workers]
  );

  const setDayShift = useCallback(
    (workerId, dayIndex, newShiftId) => {
      const validId = normalizeCode(newShiftId);
      setScheduleMap((prev) => {
        const currentDays = prev[workerId] || Array.of('00', '00', '00', '00', '00', '00', '00');
        if (currentDays.at(dayIndex) === validId) return prev;

        return applyShiftWithRules(prev, workerId, dayIndex, validId, workers);
      });
      setHasChanges(true);
      setStatusMessage({ type: '', text: '' });
    },
    [workers]
  );

  const saveSchedule = async () => {
    if (!selectedWeekNumber || workers.length === 0) return;
    setSaving(true);
    setStatusMessage({ type: '', text: '' });

    try {
      const serialized = serializeScheduleMap(scheduleMap, workers);
      await apiRequest(
        'beosztasok.php',
        { het: selectedWeekNumber, beosztas: serialized },
        session?.pin,
        'POST'
      );
      setMonthlySchedules((prev) => ({
        ...prev,
        [selectedWeekNumber]: { ...scheduleMap },
      }));
      setHasChanges(false);
      setStatusMessage({ type: 'success', text: `A(z) ${selectedWeekNumber}. hét beosztása mentve!` });
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message || 'Hiba a mentés során.' });
    } finally {
      setSaving(false);
    }
  };

  const runAutoGenerate = () => {
    if (!selectedWeek || workers.length === 0) return;
    const weekPayload = typeof selectedWeek === 'object' ? selectedWeek : { het: selectedWeek };
    const generated = generateScheduleMap(weekPayload, scheduleMap);
    setScheduleMap(generated);
    setHasChanges(true);
    setStatusMessage({
      type: 'success',
      text: `A(z) ${selectedWeekNumber}. hét beosztása legenerálva. Ellenőrizd, majd mentsd el!`,
    });
  };

  return {
    scheduleMap,
    monthlySchedules,
    monthlyHoursMap,
    loading,
    saving,
    hasChanges,
    statusMessage,
    toggleDayShift,
    setDayShift,
    saveSchedule,
    runAutoGenerate,
  };
};

// src/hooks/useSchedule.js
import { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../api/client';
import { MUSZAKOK } from '../constants/muszakok';
import { useAutoSchedule } from './useAutoSchedule';

// Kód normalizálása kétjegyű szöveggé (pl. "1" -> "01", "0" -> "00")
function normalizeCode(val) {
  const clean = String(val ?? '00').trim().padStart(2, '0');
  return MUSZAKOK.some((m) => m.id === clean) ? clean : '00';
}

// Szöveges formátum ("13:01,01,00,08...") -> Objektum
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

// Objektum -> Szöveges formátum mentéshez
function serializeScheduleMap(map, workers) {
  return workers
    .map((w) => {
      const days = map[w.id] || ['00', '00', '00', '00', '00', '00', '00'];
      return `${w.id}:${days.join(',')}`;
    })
    .join(';');
}

// Dolgozó csapatának és szerepkörének kinyerése (useWorkerRoles logika alapján)
function getWorkerTeamAndRole(worker) {
  const raw = String(worker?.beosztas || '').trim().toLowerCase();
  const [teamPart, rolePart] = raw.split(',').map((s) => s.trim());
  return {
    team: teamPart || '',
    role: rolePart || (worker?.isDagasztó ? 'dagasztó' : ''),
  };
}

// Napi automatikus szabályok alkalmazása egy cella módosításakor
function applyShiftWithRules(prevMap, workerId, dayIndex, newShiftId, workers) {
  const nextMap = { ...prevMap };

  // 1. Az adott dolgozó módosítása
  const targetDays = nextMap[workerId]
    ? [...nextMap[workerId]]
    : ['00', '00', '00', '00', '00', '00', '00'];
  targetDays[dayIndex] = newShiftId;
  nextMap[workerId] = targetDays;

  const targetWorker = workers.find((w) => w.id === workerId);
  if (!targetWorker) return nextMap;

  const { team, role } = getWorkerTeamAndRole(targetWorker);

  // Védett státuszok (Szabadság '08', Beteg '09'), amiket nem írunk felül automatikusan
  const isProtected = (code) => ['08', '09'].includes(code);

  // 2. SZABÁLY: Pék műszakvezető ('11' vagy '12' csapat) viszi a saját csapatát az adott napon
  const isBakerTeam = team === '11' || team === '12';
  const isShiftLeader = ['műszakvezető', 'muszakvezeto'].includes(role);
  const isActiveWorkShift = !['00', '08', '09'].includes(newShiftId);

  if (isBakerTeam && isShiftLeader && isActiveWorkShift) {
    workers.forEach((member) => {
      if (member.id === workerId) return;

      const memberInfo = getWorkerTeamAndRole(member);
      if (memberInfo.team === team) {
        const memberDays = nextMap[member.id]
          ? [...nextMap[member.id]]
          : ['00', '00', '00', '00', '00', '00', '00'];

        // Csak akkor osztjuk be a csapattagot, ha aznap nincs szabadságon vagy betegállományban
        if (!isProtected(memberDays[dayIndex])) {
          memberDays[dayIndex] = newShiftId;
          nextMap[member.id] = memberDays;
        }
      }
    });
  }

  // 3. SZABÁLY: Futár ('4' csapat) -> ha '02' (Raktári kisegítő), a többi futár '04' (Futár) lesz
  if (team === '4' && newShiftId === '02') {
    workers.forEach((member) => {
      if (member.id === workerId) return;

      const memberInfo = getWorkerTeamAndRole(member);
      if (memberInfo.team === '4') {
        const courierDays = nextMap[member.id]
          ? [...nextMap[member.id]]
          : ['00', '00', '00', '00', '00', '00', '00'];

        if (!isProtected(courierDays[dayIndex])) {
          courierDays[dayIndex] = '04';
          nextMap[member.id] = courierDays;
        }
      }
    });
  }

  return nextMap;
}

export const useSchedule = (session, selectedWeek, workers) => {
  const selectedWeekNumber =
    selectedWeek && typeof selectedWeek === 'object' ? selectedWeek.het : selectedWeek;

  const [scheduleMap, setScheduleMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  const { generateScheduleMap } = useAutoSchedule(workers);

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
        setScheduleMap(parseScheduleString(res.beosztas));
      } catch (err) {
        setStatusMessage({ type: 'error', text: err.message || 'Hiba a beosztás betöltésekor.' });
      } finally {
        setLoading(false);
      }
    };

    loadSchedule();
  }, [selectedWeekNumber, session?.pin]);

  // Léptetés a MUSZAKOK listán kattintásra (szabályokkal együtt)
  const toggleDayShift = useCallback(
    (workerId, dayIndex) => {
      setScheduleMap((prev) => {
        const currentDays = prev[workerId] || ['00', '00', '00', '00', '00', '00', '00'];
        const currentCode = currentDays[dayIndex];
        const currentIdx = MUSZAKOK.findIndex((m) => m.id === currentCode);
        const nextShiftId = MUSZAKOK[(currentIdx + 1) % MUSZAKOK.length].id;

        return applyShiftWithRules(prev, workerId, dayIndex, nextShiftId, workers);
      });
      setHasChanges(true);
      setStatusMessage({ type: '', text: '' });
    },
    [workers]
  );

  // Közvetlen műszak beállítása gyorsbillentyűhöz (szabályokkal együtt)
  const setDayShift = useCallback(
    (workerId, dayIndex, newShiftId) => {
      const validId = normalizeCode(newShiftId);
      setScheduleMap((prev) => {
        const currentDays = prev[workerId] || ['00', '00', '00', '00', '00', '00', '00'];
        if (currentDays[dayIndex] === validId) return prev;

        return applyShiftWithRules(prev, workerId, dayIndex, validId, workers);
      });
      setHasChanges(true);
      setStatusMessage({ type: '', text: '' });
    },
    [workers]
  );

  // Mentés szerverre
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
      setHasChanges(false);
      setStatusMessage({ type: 'success', text: `A(z) ${selectedWeekNumber}. hét beosztása mentve!` });
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message || 'Hiba a mentés során.' });
    } finally {
      setSaving(false);
    }
  };

  // Automata generálás indítása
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

import { useState, useEffect } from 'react';
import { apiRequest } from '../api/client';

// Kódok jelentése (0 = Munkanap, 1 = Pihenőnap, 2 = Szabadság)
export const SHIFT_TYPES = {
  0: { code: 0, label: 'Munka', short: 'M', style: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  1: { code: 1, label: 'Pihenő', short: 'P', style: 'bg-slate-100 text-slate-500 border-slate-200' },
  2: { code: 2, label: 'Szabadság', short: 'SZ', style: 'bg-amber-100 text-amber-800 border-amber-300' },
};

// Szöveges formátum ("13:0,0,0,0,0,0,1;14:...") -> Objektum ({ 13:, ... })
function parseScheduleString(str) {
  const map = {};
  if (!str || typeof str !== 'string') return map;

  const entries = str.split(';').filter(Boolean);
  entries.forEach((entry) => {
    const [idPart, daysPart] = entry.split(':');
    if (idPart && daysPart) {
      const workerId = Number(idPart.trim());
      const days = daysPart.split(',').map((n) => Number(n.trim()) || 0);
      while (days.length < 7) days.push(1);
      map[workerId] = days.slice(0, 7);
    }
  });
  return map;
}

// Objektum -> Szöveges formátum ("13:0,0,0,0,0,0,1;14:...")
function serializeScheduleMap(map, workers) {
  return workers
    .map((w) => {
      // Ha még nincs rögzítve a dolgozóra sor, alapértelmezetten 6 munkanap + vasárnap pihenő
      const days = map[w.id] || [1, 1, 1, 1, 1, 1, 0];
      return `${w.id}:${days.join(',')}`;
    })
    .join(';');
}

export const useSchedule = (session, selectedWeekNumber, workers) => {
  const [scheduleMap, setScheduleMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  // Adatok betöltése a hét sorszáma alapján
  useEffect(() => {
    if (!selectedWeekNumber) return;

    const loadSchedule = async () => {
      setLoading(true);
      setStatusMessage({ type: '', text: '' });
      setHasChanges(false);
      try {
        const res = await apiRequest(`beosztasok.php?het=${selectedWeekNumber}`, null, session?.pin, 'GET');
        setScheduleMap(parseScheduleString(res.beosztas));
      } catch (err) {
        setStatusMessage({ type: 'error', text: err.message || 'Hiba a beosztás betöltésekor.' });
      } finally {
        setLoading(false);
      }
    };

    loadSchedule();
  }, [selectedWeekNumber, session?.pin]);

  // Egy adott dolgozó és nap állapotának léptetése kattintásra (0 -> 1 -> 2 -> 0)
  const toggleDayShift = (workerId, dayIndex) => {
    setScheduleMap((prev) => {
      const currentDays = prev[workerId] ? [...prev[workerId]] :[1, 1, 1, 1, 1, 1, 0]; // Alapértelmezett: 6 munkanap + vasárnap pihenő
      const nextCode = (currentDays[dayIndex] + 1) % 3;
      currentDays[dayIndex] = nextCode;
      return { ...prev, [workerId]: currentDays };
    });
    setHasChanges(true);
    setStatusMessage({ type: '', text: '' });
  };

  // Teljes hét mentése az adatbázisba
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

  return {
    scheduleMap,
    loading,
    saving,
    hasChanges,
    statusMessage,
    toggleDayShift,
    saveSchedule,
  };
};

// src/hooks/useKm.js
import { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../api/client';

export function useKm(session, selectedMonth) {
  // Alapértelmezett hónap: pl. '2026-11'
  const currentMonth = selectedMonth || new Date().toISOString().slice(0, 7);

  const [vehicles, setVehicles] = useState([]);
  const [lastKmMap, setLastKmMap] = useState({});
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const fetchKmData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest(
        `km.php?month=${currentMonth}`,
        null,
        session?.pin,
        'GET'
      );
      setVehicles(res.vehicles || []);
      setLastKmMap(res.lastKmMap || {});
      setLogs(res.logs || []);
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Nem sikerült betölteni a km adatokat.' });
    } finally {
      setLoading(false);
    }
  }, [currentMonth, session?.pin]);

  useEffect(() => {
    fetchKmData();
  }, [fetchKmData]);

  const saveKmEntry = async ({ rendszam, datum, indulo, befejezo, megj }) => {
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      const payload = {
        rendszam,
        datum,
        indulo: Number(indulo) || 0,
        befejezo: Number(befejezo) || 0,
        megj: megj || '',
        d_id: Number(session?.user?.id) || 0,
      };
      const res = await apiRequest('km.php', payload, session?.pin, 'POST');
      setStatus({ type: 'success', text: res.message || 'Sikeres mentés!' });
      await fetchKmData();
      return true;
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Hiba a mentés során!' });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const addVehicle = async (rendszam, tipus) => {
    setSaving(true);
    try {
      const res = await apiRequest(
        'km.php',
        { action: 'add_vehicle', rendszam, tipus },
        session?.pin,
        'POST'
      );
      setStatus({ type: 'success', text: res.message || 'Jármű hozzáadva!' });
      await fetchKmData();
      return true;
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Hiba a jármű mentésekor!' });
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    vehicles,
    lastKmMap,
    logs,
    loading,
    saving,
    status,
    setStatus,
    saveKmEntry,
    addVehicle,
    refresh: fetchKmData,
  };
}

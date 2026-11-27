// src/hooks/useTank.js
import { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../api/client';

export function useTank(session, selectedMonth) {
  const currentMonth = selectedMonth || new Date().toISOString().slice(0, 7);

  const [vehicles, setVehicles] = useState([]);
  const [lastKmMap, setLastKmMap] = useState({});
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const fetchTankData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest(
        `tank.php?month=${currentMonth}`,
        null,
        session?.pin,
        'GET'
      );
      setVehicles(res.vehicles || []);
      setLastKmMap(res.lastKmMap || {});
      setLogs(res.logs || []);
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Nem sikerült betölteni a tankolásokat.' });
    } finally {
      setLoading(false);
    }
  }, [currentMonth, session?.pin]);

  useEffect(() => {
    fetchTankData();
  }, [fetchTankData]);

  const saveTankEntry = async ({ rendszam, datum, km, ft, liter }) => {
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      const payload = {
        rendszam,
        datum,
        km: Number(km) || 0,
        ft: Number(ft) || 0,
        liter: Number(liter) || 0,
      };
      const res = await apiRequest('tank.php', payload, session?.pin, 'POST');
      setStatus({ type: 'success', text: res.message || 'Tankolás mentve!' });
      await fetchTankData();
      return true;
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Hiba a mentés során!' });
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
    saveTankEntry,
    refresh: fetchTankData,
  };
}

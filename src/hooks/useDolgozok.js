import { useState, useEffect } from 'react';

export function useDolgozok(url, storageKey = 'apiData') {
  const [data, setData] = useState(() => {
    // 1. Megpróbáljuk beolvasni a localStorage-ból
    const savedData = localStorage.getItem(storageKey);
    return savedData ? JSON.parse(savedData) : [];
  });
  
  // Ha már van elmentett adatunk, a betöltést (loading) hamisra állítjuk, mert nincs mire várni
  const [loading, setLoading] = useState(() => !localStorage.getItem(storageKey));
  const [error, setError] = useState(null);

    useEffect(() => {
    // 2. HA VAN ADAT A TÁROLÓBAN, megállunk, nem hívjuk meg az API-t újra
    if (data.length > 0) {
      setLoading(false);
      return; 
    }

    // Ha nincs adat, akkor letöltjük
    setLoading(true);
    setError(null);

    const fetchData = async () => {
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Hiba: ${response.status}`);
        }
        const result = await response.json();
        const arrayData = Array.isArray(result) ? result : [result];

        // Mentés mindhárom helyre
        setData(arrayData);
        localStorage.setItem(storageKey, JSON.stringify(arrayData));
        sessionStorage.setItem(storageKey, JSON.stringify(arrayData));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [url, storageKey, data.length]); // Figyeljük a data.length-et is

  // Biztosítjuk, hogy manuálisan is lehessen frissíteni, ha a felhasználó akarja
  const refetch = () => {
    localStorage.removeItem(storageKey);
    sessionStorage.removeItem(storageKey);
    setData([]);
  };

  return { data, loading, error, refetch };
}

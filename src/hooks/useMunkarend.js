// src/hooks/useMunkarend.js
import { useState, useEffect, useCallback } from 'react';
import { AUTH_CONFIG } from '../config/authConfig';

const BEOSZTAS_TIPUSOK = {
  "01": "08:00 - 16:30",
  "02": "08:00 - 14:00",
  "03": "06:00 - 14:30",
  "04": "14:00 - 22:30",
  "05": "08:00 - 18:00",
};

export function useMunkarend(weekOffset) {
  const [kategoriaAdatok, setKategoriaAdatok] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMunkarend = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // 1. Heti dátumok generálása helyi idő szerint
      const most = new Date();
      most.setDate(most.getDate() + (weekOffset * 7));
      const maiNapIndex = most.getDay();
      const hetfoiEltolas = most.getDate() - maiNapIndex + (maiNapIndex === 0 ? -6 : 1);
      const hetfo = new Date(most.setDate(hetfoiEltolas));

      const datumok = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(hetfo);
        d.setDate(hetfo.getDate() + i);
        const ev = d.getFullYear();
        const honap = String(d.getMonth() + 1).padStart(2, '0');
        const nap = String(d.getDate()).padStart(2, '0');
        datumok.push(`${ev}-${honap}-${nap}`);
      }

      // 2. Lekérjük a PHP backendtől mind a 7 napot
      const apiHivasok = datumok.map(datum =>
        fetch(`${AUTH_CONFIG.apiUrl}?datum=${datum}`, { method: 'GET' })
          .then(res => res.ok ? res.json() : { status: 'success', beosztas: '', dolgozo_torzs: {} })
      );

      const hetiValaszok = await Promise.all(apiHivasok);

      // 3. Kinyerjük a dolgozói törzset a PHP válaszból 
      // (Bármelyik nap válaszából jó, mert a törzs ugyanaz mindegyiknél)
      const elsoNapValasz = hetiValaszok.find(v => v.dolgozo_torzs) || { dolgozo_torzs: {} };
      const adatbazisDolgozok = elsoNapValasz.dolgozo_torzs || {};

      // 4. Felépítjük az alapmátrixot a törzs alapján, mindenki alapból Pihenőnapos
      const dolgozoMatrix = Object.keys(adatbazisDolgozok).map(id => ({
        id: id,
        nev: adatbazisDolgozok[id].nev,
        kategoria: adatbazisDolgozok[id].kategoria || "Egyéb",
        beosztasok: Array(7).fill('Pihenőnap')
      }));

      // 5. Beillesztjük az adatbázisból jött pontosvesszős stringeket a megfelelő napokhoz
      hetiValaszok.forEach((napValasz, napIndex) => {
        const rawString = napValasz.beosztas || "";
        
        if (rawString.trim() !== "") {
          const bejegyzesek = rawString.split(';').filter(x => x.includes('-'));
          
          bejegyzesek.forEach(bejegyzes => {
            const [dolgId, beosztId] = bejegyzes.split('-');
            
            // Megkeressük az adott kétjegyű ID-jú dolgozót
            const talaltDolgozo = dolgozoMatrix.find(d => d.id === dolgId);
            if (talaltDolgozo) {
              talaltDolgozo.beosztasok[napIndex] = BEOSZTAS_TIPUSOK[beosztId] || "Ismeretlen";
            }
          });
        }
      });

      // 6. Dinamikus kategória csoportosítás a beérkezett kategóriák alapján
      const egyediKategoriak = [...new Set(dolgozoMatrix.map(d => d.kategoria))];
      
      const szinesKategoriak = {
        "Adminisztráció": "bg-blue-100 text-blue-900 border-blue-200",
        "Logisztika": "bg-purple-100 text-purple-900 border-purple-200"
      };

      const veglegesStruktura = egyediKategoriak.map(katNev => ({
        kategoriaNev: katNev,
        bgColor: szinesKategoriak[katNev] || "bg-slate-100 text-slate-800",
        dolgozok: dolgozoMatrix.filter(d => d.kategoria === katNev)
      }));

      setKategoriaAdatok(veglegesStruktura);
    } catch (err) {
      console.error("Adatfeldolgozási hiba a kliensen:", err);
      setError("Nem sikerült feldolgozni az adatbázisból érkező dolgozói adatokat.");
    } finally {
      setIsLoading(false);
    }
  }, [weekOffset]);

  useEffect(() => {
    fetchMunkarend();
  }, [fetchMunkarend]);

  return { kategoriaAdatok, isLoading, error, refresh: fetchMunkarend };
}

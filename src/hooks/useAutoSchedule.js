// src/hooks/useAutoSchedule.js
import { useCallback } from 'react';
import { useWorkerRoles } from './useWorkerRoles';

// Hétfő = 0, Kedd = 1, Szerda = 2, Csütörtök = 3, Péntek = 4, Szombat = 5, Vasárnap = 6
const SHIFT = {
  PIHENO: '00',
  PEK: '01',
  KISEGITO: '02',
  RAKTAROS: '03',
  FUTAR: '04',
  TAKARITO: '05',
  IRODA: '06',
  SZABADSAG: '08',
  BETEG: '09',
};

const EMPTY_WEEK = Array(7).fill(SHIFT.PIHENO);

export const useAutoSchedule = (workers = Array.of()) => {
  const { roleGroups } = useWorkerRoles(workers);

  const generateScheduleMap = useCallback(
    (selectedWeek, currentScheduleMap = {}) => {
      if (!selectedWeek || !Array.isArray(workers)) return currentScheduleMap;

      const newMap = { ...currentScheduleMap };
      const weekNumber = Number(selectedWeek.het) || 1;
      const isOddWeek = weekNumber % 2 !== 0;

      // --- 1. PÉKEK (11: Simkó csapat, 12: Mikó csapat) - Napra pontos havi forgás ---
      // Páratlan hónap: 11-es V-H-K (index: 6, 0, 1), 12-es Sze-Cs-P (index: 2, 3, 4)
      // Páros hónap: fordítva
      const isSunTueDay = (dayIdx) => dayIdx === 6 || dayIdx === 0 || dayIdx === 1;
      const isWedFriDay = (dayIdx) => dayIdx === 2 || dayIdx === 3 || dayIdx === 4;

            const getBakerWeek = (teamCode) => {
        return Array.from({ length: 7 }, (_, dayIdx) => {
          const dayObj = selectedWeek.days?.at(dayIdx);
          const dateObj = dayObj?.dateObject ? new Date(dayObj.dateObject) : new Date();
          const isOddMonth = (dateObj.getMonth() + 1) % 2 !== 0;

          if (teamCode === '11') {
            const worksToday = isOddMonth ? isSunTueDay(dayIdx) : isWedFriDay(dayIdx);
            return worksToday ? SHIFT.PEK : SHIFT.PIHENO;
          }
          if (teamCode === '12') {
            const worksToday = isOddMonth ? isWedFriDay(dayIdx) : isSunTueDay(dayIdx);
            return worksToday ? SHIFT.PEK : SHIFT.PIHENO;
          }
          return SHIFT.PIHENO;
        });
      };


      const team11Schedule = getBakerWeek('11');
      const team12Schedule = getBakerWeek('12');

      // --- 2. RAKTÁROSOK - Vasárnaptól Péntekig [d, d, p, p, d, d, p] ---
      // Hosszú hetes (V, H, Cs, P dolgozik): H, K, Sze, Cs, P, Szo, V
           // --- 2. RAKTÁROSOK - Vasárnaptól induló [d, d, p, p, d, d, p] váltás ---
      // Táblázat oszlopai: [Hétfő, Kedd, Szerda, Csütörtök, Péntek, Szombat, Vasárnap]
      
      // 1. Minta: H, Cs, P dolgozik (az előző vasárnapon kezdett, így ez a vasárnap már a másiké!)
      const raktarHosszuHet = Array.of(
        SHIFT.RAKTAROS, // Hétfő (d)
        SHIFT.PIHENO,   // Kedd (p)
        SHIFT.PIHENO,   // Szerda (p)
        SHIFT.RAKTAROS, // Csütörtök (d)
        SHIFT.RAKTAROS, // Péntek (d)
        SHIFT.PIHENO,   // Szombat (p)
        SHIFT.PIHENO    // Vasárnap (p - ezt már a másik raktáros kezdi!)
      );

      // 2. Minta: K, Sze dolgozik, és Vasárnap ő kezdi az új hetet (V -> H)
      const raktarRovidHet = Array.of(
        SHIFT.PIHENO,   // Hétfő (p)
        SHIFT.RAKTAROS, // Kedd (d)
        SHIFT.RAKTAROS, // Szerda (d)
        SHIFT.PIHENO,   // Csütörtök (p)
        SHIFT.PIHENO,   // Péntek (p)
        SHIFT.PIHENO,   // Szombat (p)
        SHIFT.RAKTAROS  // Vasárnap (d - itt kezd ő, és viszi tovább hétfőn!)
      );

      // --- 3. FUTÁROK - 3 heti rotáció (H-Szo) ---
      // 0: Kieső (H-Sze kisegítő, Cs pihenő, P-Szo futár)
      const futarKieso = Array.of(SHIFT.KISEGITO, SHIFT.KISEGITO, SHIFT.KISEGITO, SHIFT.PIHENO, SHIFT.FUTAR, SHIFT.FUTAR, SHIFT.PIHENO);
      // 1: 1. aktív futár (Szombaton pihen -> következő héten ő lesz a Kieső)
      const futarAktiv1 = Array.of(SHIFT.FUTAR, SHIFT.FUTAR, SHIFT.FUTAR, SHIFT.FUTAR, SHIFT.FUTAR, SHIFT.PIHENO, SHIFT.PIHENO);
      // 2: 2. aktív futár (Pénteken pihen -> következő héten ő lesz az Aktiv1)
      const futarAktiv2 = Array.of(SHIFT.FUTAR, SHIFT.FUTAR, SHIFT.FUTAR, SHIFT.FUTAR, SHIFT.PIHENO, SHIFT.FUTAR, SHIFT.PIHENO);

      const futarPatterns = Array.of(futarKieso, futarAktiv1, futarAktiv2);

      // Csapatkód kinyerése a pékekhez ('11' vagy '12')
      const getTeamCode = (worker) => {
        const raw = String(worker.beosztas || '').trim();
        return raw.split(',').at(0)?.trim() || '';
      };

      // Szerepkör kinyerése a táblázatban is megjelenő displayRole mezőből
      const isRaktaros = (w) => {
        const roleText = String(w.displayRole || '').toLowerCase();
        return roleText.includes('raktár') || roleText.includes('raktar');
      };

      const isFutar = (w) => {
        const roleText = String(w.displayRole || '').toLowerCase();
        return roleText.includes('futár') || roleText.includes('futar');
      };

      const isIroda = (w) => {
        const roleText = String(w.displayRole || '').toLowerCase();
        return roleText.includes('iroda');
      };

      const sortedWorkers = Array.from(workers).sort((a, b) => Number(a.id) - Number(b.id));

      const raktarosok = sortedWorkers.filter(isRaktaros);
      const futarok = sortedWorkers.filter(isFutar);

      // Segédfüggvény a szabadság ('08') és betegség ('09') védelméhez
      const applyWithProtection = (workerId, generatedDays) => {
        const existingDays = currentScheduleMap[workerId] || Array.from(EMPTY_WEEK);
        newMap[workerId] = generatedDays.map((code, dayIdx) => {
          const currentCode = existingDays.at(dayIdx);
          if (currentCode === SHIFT.SZABADSAG || currentCode === SHIFT.BETEG) {
            return currentCode;
          }
          return code;
        });
      };

      // A) Pékek (11 és 12) és Iroda beosztása
      sortedWorkers.forEach((worker) => {
        const team = getTeamCode(worker);

        if (team === '11') {
          applyWithProtection(worker.id, Array.from(team11Schedule));
        } else if (team === '12') {
          applyWithProtection(worker.id, Array.from(team12Schedule));
        } else if (isIroda(worker)) {
          applyWithProtection(
            worker.id,
            Array.of(SHIFT.IRODA, SHIFT.IRODA, SHIFT.IRODA, SHIFT.IRODA, SHIFT.IRODA, SHIFT.PIHENO, SHIFT.PIHENO)
          );
        }
      });

      // B) Raktárosok (2 fő) beosztása - hétről hétre cserélődik a hosszú és a rövid hét
      raktarosok.forEach((worker, idx) => {
        const isLongWeek = isOddWeek ? idx % 2 === 0 : idx % 2 !== 0;
        const pattern = isLongWeek ? raktarHosszuHet : raktarRovidHet;
        applyWithProtection(worker.id, Array.from(pattern));
      });

      // C) Futárok (3 fő) beosztása - 3 heti rotáció (Aktiv2 -> Aktiv1 -> Kieso)
      futarok.forEach((worker, idx) => {
        const rotatedIndex = (((idx - weekNumber) % 3) + 3) % 3;
        const pattern = futarPatterns.at(rotatedIndex);
        applyWithProtection(worker.id, Array.from(pattern));
      });

      return newMap;
    },
    [workers]
  );

  return { generateScheduleMap, roleGroups };
};

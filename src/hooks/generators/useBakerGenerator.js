import { useCallback } from 'react';

export function useBakerGenerator() {
  const generateBakers = useCallback((workers, weekData, existingMap = {}) => {
    const bakerSchedule = {};

    // Ha objektum jön (van mondayDate), abból veszi a hónapot, ha csak szám, akkor az aktuálisból
    const monthIndex = weekData?.mondayDate
      ? new Date(weekData.mondayDate).getMonth()
      : new Date().getMonth();
    const isEvenMonth = monthIndex % 2 === 0;

    // Pékek szűrése (beosztás vagy csoportkód alapján)
    const bakers = workers.filter((w) => {
      const role = String(w.displayRole || w.beosztas || '').toLowerCase();
      return (
        role.includes('pék') ||
        role.includes('pek') ||
        role.includes('simk') ||
        role.includes('mik')
      );
    });

    bakers.forEach((worker) => {
      const role = String(worker.displayRole || worker.beosztas || '').toLowerCase();

      // Simkó -> '01', Mikó -> '02'
      const isSimko = role.includes('simk');
      const activeShiftCode = isSimko ? '01' : '02';

      // Havi forgás: melyik csapat dolgozik az 1. blokkban (Vasárnap, Hétfő, Kedd)
      const worksFirstBlock = isSimko ? isEvenMonth : !isEvenMonth;

      const currentDays = Array.isArray(existingMap[worker.id])
        ? existingMap[worker.id]
        : ['00', '00', '00', '00', '00', '00', '00'];

      const newDays = ['00', '00', '00', '00', '00', '00', '00'];

      for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
        // Meglévő szabadság ('08') vagy betegség ('09') megőrzése
        if (currentDays[dayIdx] === '08' || currentDays[dayIdx] === '09') {
          newDays[dayIdx] = currentDays[dayIdx];
          continue;
        }

        // Szombat (5) -> Mindig pihenő ('00')
        if (dayIdx === 5) {
          newDays[dayIdx] = '00';
        }
        // 1. blokk: Vasárnap (6), Hétfő (0), Kedd (1)
        else if (dayIdx === 6 || dayIdx === 0 || dayIdx === 1) {
          newDays[dayIdx] = worksFirstBlock ? activeShiftCode : '00';
        }
        // 2. blokk: Szerda (2), Csütörtök (3), Péntek (4)
        else {
          newDays[dayIdx] = !worksFirstBlock ? activeShiftCode : '00';
        }
      }

      bakerSchedule[worker.id] = newDays;
    });

    return bakerSchedule;
  }, []);

  return { generateBakers };
}

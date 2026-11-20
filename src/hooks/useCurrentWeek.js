// src/hooks/useCurrentWeek.js
import { useState, useMemo } from 'react';

// Segédfüggvény: ISO 8601 hét sorszámának kiszámítása egy dátumból (1-53)
function getISOWeekNumber(date) {
  const tempDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = tempDate.getUTCDay() || 7;
  tempDate.setUTCDate(tempDate.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tempDate.getUTCFullYear(), 0, 1));
  return Math.ceil((((tempDate - yearStart) / 86400000) + 1) / 7);
}

export function useDatum() {
  // 0 = aktuális hónap, -1 = előző hónap, +1 = következő hónap
  const [monthOffset, setMonthOffset] = useState(0);

  const monthData = useMemo(() => {
    const today = new Date();
    const currentWeekNumber = getISOWeekNumber(today);
    const currentYear = today.getFullYear();

    // Célzott hónap első napja
    const targetMonthDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
    const year = targetMonthDate.getFullYear();
    const month = targetMonthDate.getMonth();

    // Hónap neve megjelenítéshez (pl. "2026. november")
    const monthLabel = targetMonthDate.toLocaleDateString('hu-HU', {
      year: 'numeric',
      month: 'long',
    });

    // A hónap első napjához tartozó hét hétfője
    const firstDayOfMonth = new Date(year, month, 1);
    const firstDayWeekday = firstDayOfMonth.getDay() === 0 ? 7 : firstDayOfMonth.getDay();
    const firstMonday = new Date(firstDayOfMonth);
    firstMonday.setDate(firstDayOfMonth.getDate() - (firstDayWeekday - 1));

    // A hónap utolsó napja
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const weeks = [];
    const dayNames = ['Hétfő', 'Kedd', 'Szerda', 'Csütörtök', 'Péntek', 'Szombat', 'Vasárnap'];
    const shortDateOptions = { month: '2-digit', day: '2-digit' };
    const fullDateOptions = { year: 'numeric', month: 'long', day: '2-digit' };

    let cursorMonday = new Date(firstMonday);

    // Végigmegyünk az összes héten, ami érinti az adott hónapot
    while (cursorMonday <= lastDayOfMonth) {
      const weekNumber = getISOWeekNumber(cursorMonday);
      const sunday = new Date(cursorMonday);
      sunday.setDate(cursorMonday.getDate() + 6);

      // A hét 7 napjának felépítése
      const days = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(cursorMonday);
        d.setDate(cursorMonday.getDate() + i);
        days.push({
          dayIndex: i, // 0 = Hétfő ... 6 = Vasárnap
          name: dayNames[i],
          shortDate: d.toLocaleDateString('hu-HU', shortDateOptions), // Pl. "11. 12."
          dateObject: d,
          isCurrentMonth: d.getMonth() === month,
        });
      }

      weeks.push({
        het: weekNumber, // Adatbázisba mentendő integer (pl. 46)
        year: cursorMonday.getFullYear(),
        mondayDate: new Date(cursorMonday),
        mondayFormatted: cursorMonday.toLocaleDateString('hu-HU', fullDateOptions), // Pl. "2026. november 09."
        rangeLabel: `${cursorMonday.toLocaleDateString('hu-HU', shortDateOptions)} – ${sunday.toLocaleDateString('hu-HU', shortDateOptions)}`,
        isCurrentWeek: weekNumber === currentWeekNumber && cursorMonday.getFullYear() === currentYear,
        days,
      });

      // Lépés a következő hét hétfőjére
      cursorMonday.setDate(cursorMonday.getDate() + 7);
    }

    return {
      year,
      month,
      monthLabel,
      currentWeekNumber,
      weeks,
    };
  }, [monthOffset]);

  return {
    ...monthData,
    monthOffset,
    nextMonth: () => setMonthOffset((prev) => prev + 1),
    prevMonth: () => setMonthOffset((prev) => prev - 1),
    resetMonth: () => setMonthOffset(0),
  };
}

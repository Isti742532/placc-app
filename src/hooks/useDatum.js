// src/hooks/useCurrentWeek.js
import { useState, useEffect } from 'react';

export function useDatum() {
  const [datum, setDays] = useState([]);

  useEffect(() => {
    const today = new Date();
    
    // Vasárnap (0) kezelése, hogy a hétfő (1) legyen az első nap
    const dayOfWeek = today.getDay() === 0 ? 7 : today.getDay();
    
    // Kiszámoljuk a hétfőt
    const monday = new Date(today);
    monday.setDate(today.getDate() - (dayOfWeek - 1));

    const weekDays = [];
    const options = { year: 'numeric', month: 'long', day: '2-digit' }; // Pl: 2026. 09. 21.
    const dayNames = ['Hétfő', 'Kedd', 'Szerda', 'Csütörtök', 'Péntek', 'Szombat', 'Vasárnap'];

    // Legeneráljuk a 7 napot hétfőtől kezdve
    for (let i = 0; i < 7; i++) {
      const nextDay = new Date(monday);
      nextDay.setDate(monday.getDate() + i);

      weekDays.push({
        name: dayNames[i],                                     // "Hétfő"
        dateObject: nextDay,                                   // Nyers Date objektum
        formattedDate: nextDay.toLocaleDateString('hu-HU', options) // "2026. 09. 21." helyett csak "09. 21."
});
    }

    setDays(weekDays);
  }, []);

  return datum;
}

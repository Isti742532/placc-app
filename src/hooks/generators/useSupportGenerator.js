// src/hooks/generators/useSupportGenerator.js
import { useCallback } from 'react';

export function useSupportGenerator() {
  const generateSupport = useCallback((workers, weekNumber, existingMap = {}) => {
    const supportSchedule = {};

    const supportWorkers = workers.filter((w) => {
      const role = (w.displayRole || w.beosztas || '').toLowerCase();
      return role.includes('iroda') || role.includes('admin') || role.includes('takarít');
    });

    supportWorkers.forEach((worker) => {
      const role = (worker.displayRole || '').toLowerCase();
      const shiftCode = role.includes('takarít') ? '05' : '06';

      const currentDays = existingMap[worker.id] || ['00', '00', '00', '00', '00', '00', '00'];
      const newDays = [];

      for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
        if (currentDays[dayIdx] === '08' || currentDays[dayIdx] === '09') {
          newDays.push(currentDays[dayIdx]);
        } else if (dayIdx >= 5) {
          // Szombat (5) és Vasárnap (6) pihenőnap az irodánál és takarítóknál
          newDays.push('00');
        } else {
          newDays.push(shiftCode);
        }
      }

      supportSchedule[worker.id] = newDays;
    });

    return supportSchedule;
  }, []);

  return { generateSupport };
}

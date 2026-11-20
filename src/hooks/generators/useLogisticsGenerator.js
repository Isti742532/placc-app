// src/hooks/generators/useLogisticsGenerator.js
import { useCallback } from 'react';

export function useLogisticsGenerator() {
  const generateLogistics = useCallback((workers, weekNumber, existingMap = {}) => {
    const logisticsSchedule = {};

    const logisticsWorkers = workers.filter((w) => {
      const role = (w.displayRole || w.beosztas || '').toLowerCase();
      return role.includes('raktár') || role.includes('futár') || role.includes('sofőr');
    });

    logisticsWorkers.forEach((worker) => {
      const role = (worker.displayRole || '').toLowerCase();
      const shiftCode = role.includes('raktár') ? '03' : '04';

      const currentDays = existingMap[worker.id] || ['00', '00', '00', '00', '00', '00', '00'];
      const newDays = [];

      for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
        if (currentDays[dayIdx] === '08' || currentDays[dayIdx] === '09') {
          newDays.push(currentDays[dayIdx]);
        } else if (dayIdx === 6) {
          // Vasárnap pihenő
          newDays.push('00');
        } else {
          newDays.push(shiftCode);
        }
      }

      logisticsSchedule[worker.id] = newDays;
    });

    return logisticsSchedule;
  }, []);

  return { generateLogistics };
}

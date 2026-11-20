import React, { useState, useEffect } from 'react';
import { useDatum } from '../hooks/useCurrentWeek';
import { useWorkers } from '../hooks/useWorkers';
import { useSchedule } from '../hooks/useSchedule';
import { MUSZAKOK } from '../constants/muszakok';
import { ChevronLeft, ChevronRight, Clock, Coffee } from 'lucide-react';

export default function MobileScheduleView({ session }) {
  const { monthLabel, weeks, currentWeekNumber, nextMonth, prevMonth, resetMonth } = useDatum();
  const { workers, loading: workersLoading } = useWorkers(session);
  const [selectedWeek, setSelectedWeek] = useState(null);

  useEffect(() => {
    if (weeks.length > 0) {
      const foundCurrent = weeks.find((w) => w.het === currentWeekNumber);
      setSelectedWeek(foundCurrent || weeks[0]);
    }
  }, [weeks, currentWeekNumber]);

  const { scheduleMap, loading: scheduleLoading } = useSchedule(session, selectedWeek?.het, workers);
  const isLoading = workersLoading || scheduleLoading;

  const myWorkerId = Number(session.user.id);
  const myDays = scheduleMap[myWorkerId] || ['00', '00', '00', '00', '00', '00', '00'];

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-slate-50 p-3">
      {/* Hónap léptető */}
      <div className="mb-2.5 flex shrink-0 items-center justify-between gap-2">
        <div className="flex flex-1 items-center justify-between rounded-xl border border-gray-200 bg-white p-1 shadow-2xs">
          <button
            onClick={prevMonth}
            className="rounded-lg p-1.5 text-gray-500 active:bg-gray-100"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-xs font-bold capitalize text-gray-800">{monthLabel}</span>
          <button
            onClick={nextMonth}
            className="rounded-lg p-1.5 text-gray-500 active:bg-gray-100"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <button
          onClick={resetMonth}
          className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 active:bg-gray-100"
        >
          Ma
        </button>
      </div>

      {/* Hétválasztó gombok vízszintesen görgetve */}
      <div className="mb-3 flex shrink-0 gap-1.5 overflow-x-auto pb-1">
        {weeks.map((week) => {
          const isSelected = selectedWeek?.het === week.het;
          return (
            <button
              key={week.het}
              onClick={() => setSelectedWeek(week)}
              className={`shrink-0 rounded-xl border px-3 py-1.5 text-left transition ${
                isSelected
                  ? 'border-blue-600 bg-blue-600 text-white shadow-2xs'
                  : 'border-gray-200 bg-white text-gray-700'
              }`}
            >
              <div className="text-xs font-bold">{week.het}. hét</div>
              <div className={`text-[10px] ${isSelected ? 'text-blue-100' : 'text-gray-400'}`}>
                {week.rangeLabel}
              </div>
            </button>
          );
        })}
      </div>

      {/* Görgethető napi kártyák listája */}
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pb-2">
        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          </div>
        ) : (
          selectedWeek?.days.map((day) => {
            const shiftCode = myDays[day.dayIndex] || '00';
            const shiftInfo = MUSZAKOK.find((m) => m.id === shiftCode) || MUSZAKOK[0];

            return (
              <div
                key={day.dayIndex}
                className="flex items-center justify-between rounded-xl border border-gray-200/90 bg-white p-3 shadow-2xs"
              >
                {/* Nap neve és dátuma */}
                <div>
                  <p className="text-sm font-bold text-gray-800">{day.name}</p>
                  <p className="text-xs text-gray-400">{day.shortDate}</p>
                </div>

                {/* Műszak kártya */}
                <div className={`rounded-xl border px-3 py-1.5 text-right ${shiftInfo.szinKod}`}>
                  <p className="text-xs font-bold">{shiftInfo.megnevezes}</p>
                  {shiftInfo.tol !== '—' && (
                    <div className="mt-0.5 flex items-center justify-end gap-2 text-[10px] opacity-85">
                      <span className="flex items-center gap-0.5">
                        <Clock size={10} />
                        {shiftInfo.tol}–{shiftInfo.ig}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <Coffee size={10} />
                        {shiftInfo.szunet}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

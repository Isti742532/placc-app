import React, { useState, useEffect } from 'react';
import { useDatum } from '../hooks/useCurrentWeek';
import { useWorkers } from '../hooks/useWorkers';
import { useSchedule } from '../hooks/useSchedule';
import { MUSZAKOK } from '../constants/muszakok';
import WeekSelector from '../adminLayouts/schedule/WeekSelector';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function UserScheduleView({ session }) {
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

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-slate-50 p-4 sm:p-6">
      <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col">
        
        {/* Felső hónap léptető (mentés és generálás gombok nélkül) */}
        <div className="mb-3 flex shrink-0 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-xl border border-gray-200 bg-white p-1 shadow-xs">
              <button
                onClick={prevMonth}
                title="Előző hónap"
                className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="min-w-36 px-3 text-center text-sm font-bold capitalize text-gray-800">
                {monthLabel}
              </span>
              <button
                onClick={nextMonth}
                title="Következő hónap"
                className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <button
              onClick={resetMonth}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100"
            >
              Ma
            </button>
          </div>

          <span className="hidden text-xs font-medium text-gray-400 sm:inline">
            Csak olvasható munkarend
          </span>
        </div>

        {/* Hétválasztó fülek */}
        <WeekSelector
          weeks={weeks}
          selectedWeek={selectedWeek}
          onSelectWeek={setSelectedWeek}
        />

        {/* Görgethető, csak olvasható táblázat */}
        <div className="min-h-0 flex-1 overflow-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          {isLoading ? (
            <div className="flex h-48 items-center justify-center">
              <div className="h-7 w-7 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            </div>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead className="sticky top-0 z-10 border-b border-gray-200 bg-slate-100/95 backdrop-blur-xs">
                <tr>
                  <th className="min-w-48 px-4 py-3 font-bold text-gray-700">Dolgozó / Csapat</th>
                  {selectedWeek?.days.map((day) => (
                    <th key={day.dayIndex} className="min-w-28 px-2 py-2.5 text-center">
                      <div className="font-bold text-gray-800">{day.name}</div>
                      <div className="text-[11px] font-normal text-gray-500">{day.shortDate}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200/80">
                {workers.map((worker) => {
                  const isMe = Number(worker.id) === Number(session.user.id);
                  const workerDays = scheduleMap[worker.id] || ['00', '00', '00', '00', '00', '00', '00'];

                  return (
                    <tr
                      key={worker.id}
                      className={`transition ${worker.theme.row} ${isMe ? 'ring-2 ring-inset ring-blue-500/50' : ''}`}
                    >
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${worker.theme.avatar}`}
                          >
                            {worker.nev.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className={`leading-tight text-gray-800 ${worker.isDagasztó || isMe ? 'font-bold' : 'font-medium'}`}>
                                {worker.nev}
                              </p>
                              {isMe && (
                                <span className="rounded bg-blue-600 px-1.5 py-0.2 text-[10px] font-semibold text-white">
                                  Én
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-500">{worker.displayRole}</p>
                          </div>
                        </div>
                      </td>

                      {workerDays.map((shiftCode, dayIdx) => {
                        const shiftInfo = MUSZAKOK.find((m) => m.id === shiftCode) || MUSZAKOK[0];
                        return (
                          <td key={dayIdx} className="px-1.5 py-2 text-center">
                            <div
                              title={`${shiftInfo.megnevezes} (Szünet: ${shiftInfo.szunet})`}
                              className={`mx-auto flex w-full min-w-24 flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center ${shiftInfo.szinKod}`}
                            >
                              <span className="text-[11px] font-bold leading-tight">
                                {shiftInfo.megnevezes}
                              </span>
                              {shiftInfo.tol !== '—' && (
                                <span className="mt-0.5 text-[10px] opacity-80">
                                  {shiftInfo.tol}–{shiftInfo.ig}
                                </span>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

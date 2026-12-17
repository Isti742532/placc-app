// src/views/AttendanceView.jsx
import React, { useState, useMemo } from 'react';
import { useDatum } from '../hooks/useCurrentWeek';
import { useWorkers } from '../hooks/useWorkers';
import { useSchedule } from '../hooks/useSchedule';
import { parseWorkerRole } from '../utils/workerUtils';
import AttendanceSheet from '../components/AttendanceSheet';
import { ChevronLeft, ChevronRight, Calendar, Users, Printer } from 'lucide-react';

export default function AttendanceView({
  session,
  embeddedInPrint = false,
  externalMonthLabel,
  externalWeeks,
}) {
  const internalDatum = useDatum();
  const monthLabel = embeddedInPrint ? externalMonthLabel : internalDatum.monthLabel;
  const weeks = embeddedInPrint ? externalWeeks : internalDatum.weeks;
  const { nextMonth, prevMonth, resetMonth } = internalDatum;

  const { workers, loading: workersLoading } = useWorkers(session);
  const { monthlySchedules, loading: scheduleLoading } = useSchedule(session, null, workers, weeks);

  const { isAdmin, isIroda } = parseWorkerRole(session?.user);
  const canViewAll = isAdmin || isIroda;

  const [selectedWorkerId, setSelectedWorkerId] = useState('ALL');

  const validWorkers = useMemo(() => {
    return workers.filter((w) => !parseWorkerRole(w).isAdmin);
  }, [workers]);

  const visibleWorkers = useMemo(() => {
    if (!canViewAll) {
      const me = validWorkers.find((w) => Number(w.id) === Number(session?.user?.id));
      return me ? [me] : [];
    }
    if (selectedWorkerId === 'ALL') return validWorkers;
    const found = validWorkers.find((w) => Number(w.id) === Number(selectedWorkerId));
    return found ? [found] : [];
  }, [canViewAll, validWorkers, selectedWorkerId, session?.user?.id]);

  const isLoading = workersLoading || scheduleLoading;

  return (
    <div
      className={`flex min-h-0 flex-1 flex-col ${
        embeddedInPrint ? 'bg-transparent p-0' : 'bg-slate-50 p-4 sm:p-6'
      } print:bg-white print:p-0`}
    >
      {/* Vezérlősáv: beágyazva csak akkor jelenik meg, ha van dolgozóválasztó */}
      {(!embeddedInPrint || canViewAll) && (
        <div className="mx-auto mb-4 flex w-full max-w-[820px] shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-xs print:hidden">
          {/* Hónap léptető csak önálló nézetben (PrintLayout-ban a felső sáv léptet!) */}
          {!embeddedInPrint ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-xl border border-gray-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={prevMonth}
                  className="rounded-lg p-1.5 text-gray-600 transition hover:bg-white hover:shadow-2xs"
                  title="Előző hónap"
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="flex min-w-36 items-center justify-center gap-1.5 px-2 text-xs font-bold capitalize text-gray-800 sm:text-sm">
                  <Calendar size={15} className="text-blue-600" />
                  {monthLabel}
                </span>
                <button
                  type="button"
                  onClick={nextMonth}
                  className="rounded-lg p-1.5 text-gray-600 transition hover:bg-white hover:shadow-2xs"
                  title="Következő hónap"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <button
                type="button"
                onClick={resetMonth}
                className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                Ma
              </button>
            </div>
          ) : (
            <span className="text-xs font-semibold text-gray-500">
              Dolgozó szűrése a nyomtatáshoz:
            </span>
          )}

          {/* Admin / Iroda dolgozóválasztó */}
          {canViewAll ? (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <Users size={16} className="text-gray-400" />
                <select
                  value={selectedWorkerId}
                  onChange={(e) => setSelectedWorkerId(e.target.value)}
                  className="rounded-xl border border-gray-200 bg-slate-50 px-3 py-2 text-xs font-bold text-gray-800 focus:border-blue-500 focus:outline-none sm:text-sm"
                >
                  <option value="ALL">Összes dolgozó ({validWorkers.length} fő)</option>
                  {validWorkers.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.nev} ({w.displayRole})
                    </option>
                  ))}
                </select>
              </div>

              {!embeddedInPrint && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 sm:text-sm"
                >
                  <Printer size={15} />
                  <span>Nyomtatás</span>
                </button>
              )}
            </div>
          ) : (
            <span className="text-xs font-medium text-gray-400">
              Adategyeztető havi összesítő
            </span>
          )}
        </div>
      )}

      {/* Jelenléti ívek listája */}
      <div
        className={`${
          embeddedInPrint ? '' : 'min-h-0 flex-1 overflow-y-auto pb-8'
        } print:overflow-visible print:pb-0`}
      >
        {isLoading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          </div>
        ) : visibleWorkers.length === 0 ? (
          <div className="mx-auto max-w-[820px] rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
            Nincs megjeleníthető jelenléti adat erre a hónapra.
          </div>
        ) : (
          visibleWorkers.map((worker, idx) => (
            <AttendanceSheet
              key={worker.id}
              worker={worker}
              monthLabel={monthLabel}
              weeks={weeks}
              monthlySchedules={monthlySchedules}
              pageBreakAfter={idx < visibleWorkers.length - 1}
            />
          ))
        )}
      </div>
    </div>
  );
}

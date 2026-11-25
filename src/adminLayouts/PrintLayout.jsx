// src/adminLayouts/PrintLayout.jsx
import React, { useState } from 'react';
import { useDatum } from '../hooks/useCurrentWeek';
import { useWorkers } from '../hooks/useWorkers';
import { useSchedule } from '../hooks/useSchedule';
import MonthlySchedulePrint from './print/MonthlySchedulePrint';
import { ChevronLeft, ChevronRight, Printer, Calendar, FileText } from 'lucide-react';

export default function PrintLayout({ session }) {
  const { monthLabel, weeks, nextMonth, prevMonth, resetMonth } = useDatum();
  const { workers, loading: workersLoading } = useWorkers(session);
  const { monthlySchedules, monthlyHoursMap } = useSchedule(session, null, workers, weeks);

  // Előkészítve a nézetváltáshoz: 'schedule' (Havi beosztás) | 'attendance' (Jelenléti ív)
  const [docType, setDocType] = useState('schedule');

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-slate-100 p-4 sm:p-6 print:bg-white print:p-0">
      {/* Vezérlő sáv (nyomtatáskor rejtve) */}
      <div className="mx-auto mb-4 flex w-full max-w-[1120px] shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-xs print:hidden">
        {/* Bal oldal: Hónap léptető */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl border border-gray-200 bg-slate-50 p-1">
            <button
              onClick={prevMonth}
              className="rounded-lg p-1.5 text-gray-600 transition hover:bg-white hover:shadow-2xs"
              title="Előző hónap"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="flex min-w-40 items-center justify-center gap-1.5 px-3 text-sm font-bold capitalize text-gray-800">
              <Calendar size={15} className="text-blue-600" />
              {monthLabel}
            </span>
            <button
              onClick={nextMonth}
              className="rounded-lg p-1.5 text-gray-600 transition hover:bg-white hover:shadow-2xs"
              title="Következő hónap"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <button
            onClick={resetMonth}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
          >
            Aktuális hónap
          </button>
        </div>

        {/* Közép: Dokumentum típus választó */}
        <div className="flex items-center rounded-xl border border-gray-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setDocType('schedule')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              docType === 'schedule'
                ? 'bg-white text-blue-600 shadow-2xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Calendar size={14} />
            <span>Havi beosztás</span>
          </button>

          <button
            type="button"
            onClick={() => setDocType('attendance')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              docType === 'attendance'
                ? 'bg-white text-blue-600 shadow-2xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileText size={14} />
            <span>Jelenléti ív</span>
          </button>
        </div>

        {/* Jobb oldal: Nyomtatás gomb */}
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Printer size={16} />
          <span>Nyomtatás / PDF</span>
        </button>
      </div>

      {/* Görgethető előnézeti terület */}
      <div className="min-h-0 flex-1 overflow-auto pb-8 print:overflow-visible print:pb-0">
        {workersLoading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          </div>
        ) : (
          <>
            {docType === 'schedule' && (
              <MonthlySchedulePrint
                monthLabel={monthLabel}
                weeks={weeks}
                workers={workers}
                monthlySchedules={monthlySchedules}
                monthlyHoursMap={monthlyHoursMap}
              />
            )}

            {docType === 'attendance' && (
              <div className="mx-auto max-w-[800px] rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
                Ide kerül a Jelenléti ív előnézete.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

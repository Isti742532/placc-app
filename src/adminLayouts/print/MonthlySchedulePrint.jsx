// src/adminLayouts/print/MonthlySchedulePrint.jsx
import React, { useMemo } from 'react';
import { MUSZAKOK } from '../../constants/muszakok';

function getWorkerPrintMeta(worker) {
  const raw = String(worker.beosztas || '').trim().toLowerCase();
  const teamCode = (raw.split(',').at(0) || '').trim();
  const isBaker = teamCode === '11' || teamCode === '12';

  const nameParts = String(worker.nev || '').trim().split(/\s+/);
  const lastName = nameParts.at(0) || '';
  const firstName = nameParts.slice(1).join(' ');

  return {
    teamCode,
    lastName,
    firstName,
    printRole: isBaker ? 'Pék' : worker.displayRole || '',
  };
}

export default function MonthlySchedulePrint({
  monthLabel,
  weeks,
  workers,
  monthlySchedules,
  monthlyHoursMap,
}) {
  // Dolgozók rendezése csoportok szerint és vastag elválasztóvonalak jelölése
  const orderedWorkers = useMemo(() => {
    const teamOrder = { '11': 1, '12': 2, '3': 3, '4': 4, '6': 5 };

    const enriched = workers.map((w) => ({
      ...w,
      meta: getWorkerPrintMeta(w),
    }));

    enriched.sort((a, b) => {
      const orderA = teamOrder[a.meta.teamCode] || 99;
      const orderB = teamOrder[b.meta.teamCode] || 99;
      if (orderA !== orderB) return orderA - orderB;
      return Number(a.id) - Number(b.id);
    });

    return enriched.map((w, idx) => {
      const nextWorker = enriched.at(idx + 1);
      const isLastInGroup = nextWorker && nextWorker.meta.teamCode !== w.meta.teamCode;
      return {
        ...w,
        isLastInGroup: Boolean(isLastInGroup),
      };
    });
  }, [workers]);

  // Hónap összes napjának kigyűjtése 1-től 28/30/31-ig
  const monthDays = useMemo(() => {
    const daysList = new Array();

    weeks.forEach((week) => {
      const weekData = monthlySchedules[week.het] || {};

      week.days.forEach((day) => {
        if (!day.isCurrentMonth) return;

        const dayNum = day.dateObject.getDate();
        const isWeekend = day.dayIndex === 5 || day.dayIndex === 6;

        const shiftsByWorker = {};
        orderedWorkers.forEach((w) => {
          const workerWeek = weekData[w.id] || new Array();
          shiftsByWorker[w.id] = workerWeek.at(day.dayIndex) || '00';
        });

        daysList.push({
          dayNumber: dayNum,
          dayName: day.name.slice(0, 3),
          isWeekend,
          shiftsByWorker,
        });
      });
    });

    return daysList.sort((a, b) => a.dayNumber - b.dayNumber);
  }, [weeks, monthlySchedules, orderedWorkers]);

  const page1Days = useMemo(() => monthDays.filter((d) => d.dayNumber <= 15), [monthDays]);
  const page2Days = useMemo(() => monthDays.filter((d) => d.dayNumber > 15), [monthDays]);

  const renderSheetTable = (daysSubset, pageIndex, showTotals) => (
    <div
      className={`mx-auto mb-6 w-full max-w-[1120px] rounded-xl border border-gray-300 bg-white p-4 shadow-md print:mb-0 print:max-w-none print:rounded-none print:border-none print:p-0 print:shadow-none ${
        pageIndex === 1 ? 'print-page-break' : ''
      }`}
    >
      {/* Lap fejléc */}
      <div className="mb-2 flex items-center justify-between border-b border-gray-300 pb-1.5">
        <div>
          <h2 className="text-base font-bold uppercase tracking-wide text-gray-900">
            Munkaidő-beosztás — {monthLabel}
          </h2>
          <p className="text-[11px] text-gray-500">
            {pageIndex === 1 ? '1. oldal (1–15. nap)' : `2. oldal (16–${monthDays.length}. nap)`}
          </p>
        </div>
        <div className="text-right text-[11px] text-gray-500">
          Készült: {new Date().toLocaleDateString('hu-HU')}
        </div>
      </div>

      {/* Táblázat */}
      <table className="w-full table-fixed border-collapse border border-gray-400 text-[10px]">
        <thead>
          <tr className="bg-slate-100">
            <th className="w-16 border border-gray-400 border-r-2 border-r-gray-800 px-1 py-1.5 text-center font-bold text-gray-800">
              Nap
            </th>
            {orderedWorkers.map((worker) => (
              <th
                key={worker.id}
                className={`border border-gray-400 px-1 py-1 text-center font-bold text-gray-900 ${
                  worker.isLastInGroup ? 'border-r-2 border-r-gray-800' : ''
                }`}
              >
                <div className="leading-tight">
                  <div className="truncate">{worker.meta.lastName}</div>
                  <div className="truncate">{worker.meta.firstName || '\u00A0'}</div>
                </div>
                <div className="mt-0.5 truncate border-t border-gray-300 pt-0.5 text-[8px] font-normal text-gray-600">
                  {worker.meta.printRole}
                </div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {daysSubset.map((day) => (
            <tr
              key={day.dayNumber}
              className={day.isWeekend ? 'bg-slate-100/80' : 'bg-white'}
            >
              <td className="border border-gray-400 border-r-2 border-r-gray-800 px-1.5 py-1 font-bold text-gray-800">
                <div className="flex items-center justify-between">
                  <span>{String(day.dayNumber).padStart(2, '0')}.</span>
                  <span className="text-[9px] font-normal text-gray-500">{day.dayName}</span>
                </div>
              </td>

              {orderedWorkers.map((worker) => {
                const code = day.shiftsByWorker[worker.id] || '00';
                const shift = MUSZAKOK.find((m) => m.id === code) || MUSZAKOK.at(0);
                const isOff = code === '00';

                return (
                  <td
                    key={worker.id}
                    className={`border border-gray-400 px-0.5 py-1 text-center leading-tight ${
                      worker.isLastInGroup ? 'border-r-2 border-r-gray-800' : ''
                    } ${isOff ? 'font-normal text-gray-500' : 'font-semibold text-gray-900'}`}
                  >
                    {isOff ? 'Pihenőnap' : shift.megnevezes}
                  </td>
                );
              })}
            </tr>
          ))}

          {/* Összesítő sor csak a 2. oldal alján */}
          {showTotals && (
            <tr className="border-t-2 border-gray-800 bg-blue-50/70 font-bold text-gray-900">
              <td className="border border-gray-400 border-r-2 border-r-gray-800 px-1.5 py-1.5 text-center uppercase">
                Össz. óra
              </td>
              {orderedWorkers.map((worker) => (
                <td
                  key={worker.id}
                  className={`border border-gray-400 px-1 py-1.5 text-center text-[11px] font-extrabold text-blue-900 ${
                    worker.isLastInGroup ? 'border-r-2 border-r-gray-800' : ''
                  }`}
                >
                  {monthlyHoursMap[worker.id] ?? 0} ó
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <>
      {renderSheetTable(page1Days, 1, false)}
      {renderSheetTable(page2Days, 2, true)}
    </>
  );
}

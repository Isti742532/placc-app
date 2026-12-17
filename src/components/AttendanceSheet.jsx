// src/components/AttendanceSheet.jsx
import React, { useMemo } from 'react';
import { MUSZAKOK } from '../constants/muszakok';
import { parseWorkerRole } from '../utils/workerUtils';

function formatBreakInterval(startStr, endStr, breakStr) {
  const breakMins = parseInt(breakStr, 10);
  if (!startStr || !endStr || Number.isNaN(breakMins) || breakMins <= 0) {
    return breakStr || '—';
  }

  const [startH, startM] = startStr.split(':').map(Number);
  const [endH, endM] = endStr.split(':').map(Number);

  const startTotal = startH * 60 + startM;
  let endTotal = endH * 60 + endM;

  // Éjszakába nyúló műszak kezelése (pl. 13:00 -> 01:45)
  if (endTotal <= startTotal) {
    endTotal += 24 * 60;
  }

  // A szünetet pontosan a műszak felezőpontjára igazítjuk
  const midpoint = (startTotal + endTotal) / 2;
  const breakStart = Math.round(midpoint - breakMins / 2);
  const breakEnd = breakStart + breakMins;

  const formatTime = (totalMins) => {
    const normalized = ((totalMins % (24 * 60)) + 24 * 60) % (24 * 60);
    const h = String(Math.floor(normalized / 60)).padStart(2, '0');
    const m = String(normalized % 60).padStart(2, '0');
    return `${h}:${m}`;
  };

  return `${formatTime(breakStart)}-${formatTime(breakEnd)}`;
}

export default function AttendanceSheet({
  worker,
  monthLabel,
  weeks,
  monthlySchedules,
  pageBreakAfter = false,
}) {
  const { displayRole, isBaker } = parseWorkerRole(worker);

  // Munkakör tisztítása nyomtatáshoz (a 11/12-es pékeknél egységesen "Pék")
  const jobTitle = isBaker ? 'Pék' : displayRole || '—';

  // Év és hónap kinyerése a weeks vagy a monthLabel alapján
  const { yearText, monthText } = useMemo(() => {
    const firstCurrentDay = weeks
      ?.flatMap((w) => w.days)
      .find((d) => d.isCurrentMonth);

    if (firstCurrentDay?.dateObject) {
      const d = new Date(firstCurrentDay.dateObject);
      return {
        yearText: String(d.getFullYear()),
        monthText: d.toLocaleDateString('hu-HU', { month: 'long' }),
      };
    }

    const parts = String(monthLabel || '').replace('.', '').trim().split(/\s+/);
    return {
      yearText: parts[0] || String(new Date().getFullYear()),
      monthText: parts[1] || '',
    };
  }, [weeks, monthLabel]);

  // Hónap napjainak (1-től 28/30/31-ig) összeállítása
  const { rows, totalHours, workedDaysCount } = useMemo(() => {
    const dayRows = [];
    let sumHours = 0;
    let activeDays = 0;

    if (!worker || !Array.isArray(weeks)) {
      return { rows: dayRows, totalHours: 0, workedDaysCount: 0 };
    }

    const wIdNum = Number(worker.id);
    const wIdStr = String(worker.id);

    weeks.forEach((week) => {
      const weekData = monthlySchedules?.[week.het] || {};
      const workerWeek = weekData[wIdNum] || weekData[wIdStr] || [];

      week.days.forEach((day) => {
        if (!day.isCurrentMonth) return;

        const code = workerWeek.at(day.dayIndex) || '00';
        const shift = MUSZAKOK.find((m) => m.id === code) || MUSZAKOK[0];
        const hours = Number(shift.ora) || 0;
        const isOff = code === '00';
        const isAbsence = code === '08' || code === '09';
        const isWorkShift = !isOff && !isAbsence;

        sumHours += hours;
        if (isWorkShift) activeDays += 1;

        dayRows.push({
          dayNumber: day.dateObject.getDate(),
          dayName: day.name.toLowerCase(),
          isWeekend: day.dayIndex === 5 || day.dayIndex === 6,
          code,
          shiftName: shift.megnevezes,
          start: isWorkShift ? shift.tol : '—',
          end: isWorkShift ? shift.ig : '—',
          breakTime: isWorkShift ? formatBreakInterval(shift.tol, shift.ig, shift.szunet) : '—',
          hours,
          isOff,
          isAbsence,
          isWorkShift,
        });
      });
    });

    dayRows.sort((a, b) => a.dayNumber - b.dayNumber);

    return {
      rows: dayRows,
      totalHours: sumHours,
      workedDaysCount: activeDays,
    };
  }, [worker, weeks, monthlySchedules]);

  if (!worker) return null;

  return (
    <div
      className={`mx-auto mb-6 w-full max-w-[820px] rounded-2xl border border-gray-300 bg-white p-5 text-gray-900 shadow-sm sm:p-7 print:mb-0 print:max-w-none print:rounded-none print:border-none print:p-0 print:shadow-none print:break-inside-avoid ${
        pageBreakAfter ? 'print-page-break' : ''
      }`}
    >
      {/* FELSŐ CÉGES FEJLÉC */}
      <div className="mb-2 flex items-start justify-between">
        {/* Bal: MAGAZA Kft. logó felirat */}
        <div className="flex items-center gap-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-slate-800 font-black text-white text-base tracking-tighter">
            M
          </div>
          <div className="leading-none">
            <span className="text-lg font-extrabold tracking-wide text-slate-900">MAGAZA</span>
            <span className="block text-right text-[10px] font-semibold text-slate-600">Kft.</span>
          </div>
        </div>

        {/* Jobb: Cégadatok */}
        <div className="text-right text-[10px] leading-tight text-gray-700">
          <div className="font-bold text-gray-900">MAGAZA Kft.</div>
          <div>4600 Kisvárda, Szent György tér 6–7. 4. ajtó</div>
        </div>
      </div>

      {/* DOKUMENTUM CÍME */}
      <h2 className="my-2 text-center text-base font-extrabold uppercase tracking-wider text-gray-900 sm:text-lg print:my-1.5 print:text-base">
        MUNKAIDŐ NYILVÁNTARTÓ
      </h2>

      {/* MUNKAVÁLLALÓ ÉS IDŐSZAK ADATAI */}
      <div className="mb-3 flex flex-wrap items-end justify-between gap-4 text-xs sm:text-[13px] print:mb-2 print:text-[11px]">
        {/* Bal oldal */}
        <div className="space-y-1">
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-gray-800">Munkavállaló neve:</span>
            <span className="min-w-48 border-b border-gray-700 px-1 font-bold text-gray-950">
              {worker.nev}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-gray-800">Munkakör:</span>
            <span className="min-w-48 border-b border-gray-700 px-1 font-medium text-gray-900">
              {jobTitle}
            </span>
          </div>
          <div>
            <span className="font-semibold text-gray-800">Szervezeti egység: </span>
            <span className="font-medium text-gray-900">Pékség</span>
          </div>
        </div>

        {/* Jobb oldal: Év és Hónap */}
        <div className="space-y-1 text-left sm:min-w-36">
          <div>
            <span className="font-semibold text-gray-800">Év: </span>
            <span className="font-bold text-gray-950">{yearText}</span>
          </div>
          <div>
            <span className="font-semibold text-gray-800">Hónap: </span>
            <span className="font-bold capitalize text-gray-950">{monthText}</span>
          </div>
        </div>
      </div>

      {/* NYILVÁNTARTÓ TÁBLÁZAT */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-500 text-xs print:text-[10px]">
          <thead>
            <tr className="bg-slate-800 text-white">
              <th className="w-12 border border-gray-500 px-1.5 py-1.5 text-center font-bold print:py-1">
                Dátum
              </th>
              <th className="w-24 border border-gray-500 px-2 py-1.5 text-left font-bold print:py-1">
                Nap
              </th>
              <th className="w-20 border border-gray-500 px-2 py-1.5 text-center font-bold print:py-1">
                Érkezés
              </th>
              <th className="w-20 border border-gray-500 px-2 py-1.5 text-center font-bold print:py-1">
                Távozás
              </th>
              <th className="w-20 border border-gray-500 px-2 py-1.5 text-center font-bold print:py-1">
                Szünet
              </th>
              <th className="w-16 border border-gray-500 px-2 py-1.5 text-center font-bold print:py-1">
                Ledolg.
              </th>
              <th className="border border-gray-500 px-2 py-1.5 text-center font-bold print:py-1">
                Aláírás
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr
                key={row.dayNumber}
                className={row.isWeekend ? 'bg-slate-100' : 'bg-white'}
              >
                {/* 1. Dátum (1..31) */}
                <td className="border border-gray-400 px-1.5 py-1 text-center font-semibold text-gray-800 print:py-[2.5px]">
                  {row.dayNumber}
                </td>

                {/* 2. Nap neve */}
                <td className="border border-gray-400 px-2 py-1 text-left text-gray-700 print:py-[2.5px]">
                  {row.dayName}
                </td>

                {/* 3-5. Érkezés / Távozás / Szünet vagy Pihenőnap/Szabadság/Beteg */}
                {row.isWorkShift ? (
                  <>
                    <td className="border border-gray-400 px-2 py-1 text-center font-mono text-gray-900 print:py-[2.5px]">
                      {row.start}
                    </td>
                    <td className="border border-gray-400 px-2 py-1 text-center font-mono text-gray-900 print:py-[2.5px]">
                      {row.end}
                    </td>
                    <td className="border border-gray-400 px-2 py-1 text-center text-gray-700 print:py-[2.5px]">
                      {row.breakTime}
                    </td>
                  </>
                ) : (
                  <td
                    colSpan={3}
                    className={`border border-gray-400 px-2 py-1 text-center print:py-[2.5px] ${
                      row.isOff
                        ? 'text-gray-400 italic'
                        : 'font-semibold text-amber-800'
                    }`}
                  >
                    {row.isOff ? 'Pihenőnap' : row.shiftName}
                  </td>
                )}

                {/* 6. Ledolgozott óra */}
                <td className="border border-gray-400 px-2 py-1 text-center font-mono font-bold text-gray-900 print:py-[2.5px]">
                  {row.hours > 0 ? `${row.hours} ó` : '—'}
                </td>

                {/* 7. Aláírás mező */}
                <td className="border border-gray-400 px-2 py-1 print:py-[2.5px]" />
              </tr>
            ))}

            {/* ÖSSZESÍTŐ SOR */}
            <tr className="border-t-2 border-gray-800 bg-slate-100 font-bold text-gray-900">
              <td colSpan={5} className="border border-gray-400 px-2 py-1.5 text-right print:py-1">
                Összesen ({workedDaysCount} munkanap):
              </td>
              <td className="border border-gray-400 px-2 py-1.5 text-center font-mono font-extrabold text-gray-950 print:py-1">
                {totalHours} ó
              </td>
              <td className="border border-gray-400 px-2 py-1.5 print:py-1" />
            </tr>
          </tbody>
        </table>


{/* HIVATALOS LÁBLÉC ÉS IGAZOLÁS */}
<div className="mt-4 text-xs text-gray-800 print:mt-3 print:text-[11px]">
  <p className="mb-4">
    Igazolom, hogy a jelenléti íven feltüntetett adatok a valóságnak megfelelnek.
  </p>

  <div className="flex items-end justify-between gap-4">
    {/* Bal oldal: Kelt */}
    <div className="flex items-baseline gap-2">
      <span>Kelt:</span>
      <span className="inline-block w-48 border-b border-gray-700" />
    </div>

    {/* Jobb oldal: Munkáltatói igazolás */}
    <div className="flex flex-col items-end gap-1">
      <div className="w-56 border-b border-gray-700 pt-4" />
      <span className="w-56 text-center font-semibold text-gray-900">
        Munkáltatói igazolás
      </span>
    </div>
  </div>
</div>

      </div>
    </div>            
  );
}            

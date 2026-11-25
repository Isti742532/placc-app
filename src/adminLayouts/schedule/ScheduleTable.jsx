import React from 'react';
import { MUSZAKOK } from '../../constants/muszakok';

export default function ScheduleTable({
  loading,
  workers,
  selectedWeek,
  scheduleMap,
   monthlyHoursMap, // <-- EZT ADD HOZZÁ A LISTÁHOZ!
  hoveredCell,
  onHoverCell,
  onToggleShift,
}) {
  return (
    <div className="min-h-0 flex-1 overflow-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-7 w-7 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 border-b border-gray-200 bg-slate-100/95 backdrop-blur-xs">
            <tr>
              <th className="min-w-48 px-4 py-3 font-bold text-gray-700">Dolgozó / Csapat</th>
              {selectedWeek?.days?.map((day) => (
                <th key={day.dayIndex} className="min-w-28 px-2 py-2.5 text-center">
                  <div className="font-bold text-gray-800">{day.name}</div>
                  <div className="text-[11px] font-normal text-gray-500">{day.shortDate}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200/80">
            {workers.map((worker) => {
              const workerDays = scheduleMap[worker.id] || ['00', '00', '00', '00', '00', '00', '00'];
              return (
                <tr key={worker.id} className={`transition ${worker.theme.row}`}>
                  <td className="px-4 py-2.5">
  <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-2.5">
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${worker.theme.avatar}`}
      >
        {worker.nev.charAt(0).toUpperCase()}
      </div>
      <div>
        <p className={`leading-tight text-gray-800 ${worker.isDagasztó ? 'font-bold' : 'font-medium'}`}>
          {worker.nev}
        </p>
        <p className="text-[11px] text-gray-500">{worker.displayRole}</p>
      </div>
    </div>

    {/* Havi összesített óraszám jelvény */}
    <span
      title="Havi összesített óraszám (szabadsággal és igazolt betegséggel)"
      className="shrink-0 rounded-lg border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700"
    >
      {monthlyHoursMap?.[worker.id] ?? 0} óra
    </span>
  </div>
</td>


                  {workerDays.map((shiftCode, dayIdx) => {
                    const shiftInfo = MUSZAKOK.find((m) => m.id === shiftCode) || MUSZAKOK.at(0);
                    const isHovered =
                      hoveredCell?.workerId === worker.id && hoveredCell?.dayIndex === dayIdx;

                    return (
                      <td
                        key={dayIdx}
                        onMouseEnter={() => onHoverCell({ workerId: worker.id, dayIndex: dayIdx })}
                        onMouseLeave={() => onHoverCell(null)}
                        className="px-1.5 py-2 text-center"
                      >
                        <button
                          type="button"
                          onClick={() => onToggleShift(worker.id, dayIdx)}
                          title={`${shiftInfo.megnevezes} (Szünet: ${shiftInfo.szunet})`}
                          className={`mx-auto flex w-full min-w-24 flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center transition active:scale-95 ${
                            shiftInfo.szinKod
                          } ${isHovered ? 'ring-2 ring-blue-500 ring-offset-1' : ''}`}
                        >
                          <span className="text-[11px] font-bold leading-tight">
                            {shiftInfo.megnevezes}
                          </span>
                          {shiftInfo.tol !== '—' && (
                            <span className="mt-0.5 text-[10px] opacity-80">
                              {shiftInfo.tol}–{shiftInfo.ig}
                            </span>
                          )}
                        </button>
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
  );
}

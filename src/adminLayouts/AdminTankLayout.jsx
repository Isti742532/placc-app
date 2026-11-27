// src/adminLayouts/AdminTankLayout.jsx
import React, { useState } from 'react';
import { Fuel } from 'lucide-react';
import { useTank } from '../hooks/useTank';

export default function AdminTankLayout({ session }) {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [filterPlate, setFilterPlate] = useState('ALL');

  const { vehicles, logs, loading } = useTank(session, selectedMonth);

  const filteredLogs =
    filterPlate === 'ALL' ? logs : logs.filter((l) => l.rendszam === filterPlate);

  const totalLiters = filteredLogs.reduce((sum, r) => sum + (Number(r.liter) || 0), 0);
  const totalFt = filteredLogs.reduce((sum, r) => sum + (Number(r.ft) || 0), 0);

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Szűrők és Havi összesítők */}
        <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-500">Hónap</label>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="rounded-xl border border-gray-300 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-500">Jármű szűrő</label>
              <select
                value={filterPlate}
                onChange={(e) => setFilterPlate(e.target.value)}
                className="rounded-xl border border-gray-300 px-3 py-2 text-sm font-bold"
              >
                <option value="ALL">Összes jármű</option>
                {vehicles.map((v) => (
                  <option key={v.rendszam} value={v.rendszam}>
                    {v.rendszam} ({v.tipus})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-xl bg-amber-50 px-4 py-2 text-right">
              <p className="text-[11px] font-bold uppercase text-amber-700">Összes üzemanyag</p>
              <p className="font-mono text-xl font-extrabold text-amber-900">
                {totalLiters.toLocaleString('hu-HU', { maximumFractionDigits: 2 })} liter
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 px-4 py-2 text-right">
              <p className="text-[11px] font-bold uppercase text-emerald-700">Összes költség</p>
              <p className="font-mono text-xl font-extrabold text-emerald-900">
                {totalFt.toLocaleString('hu-HU')} Ft
              </p>
            </div>
          </div>
        </div>

        {/* Táblázat */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-slate-100 text-xs font-bold uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3">Dátum</th>
                  <th className="px-4 py-3">Rendszám</th>
                  <th className="px-4 py-3 text-right">Óraállás (km)</th>
                  <th className="px-4 py-3 text-right">Mennyiség (liter)</th>
                  <th className="px-4 py-3 text-right">Összeg (Ft)</th>
                  <th className="px-4 py-3 text-right">Egységár</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400">
                      Adatok betöltése...
                    </td>
                  </tr>
                ) : filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400">
                      Nincs rögzített tankolás ebben a hónapban.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((row, idx) => {
                    const unitPrice =
                      Number(row.liter) > 0 ? Math.round(Number(row.ft) / Number(row.liter)) : 0;
                    return (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium">{row.datum}</td>
                        <td className="px-4 py-3 font-mono font-bold text-gray-900">
                          <span className="inline-flex items-center gap-1.5">
                            <Fuel size={14} className="text-amber-600" />
                            {row.rendszam}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono">
                          {Number(row.km).toLocaleString('hu-HU')} km
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-amber-700">
                          {Number(row.liter).toLocaleString('hu-HU')} l
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold">
                          {Number(row.ft).toLocaleString('hu-HU')} Ft
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs text-gray-500">
                          {unitPrice > 0 ? `${unitPrice} Ft/l` : '—'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

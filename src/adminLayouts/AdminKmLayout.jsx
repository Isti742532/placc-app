// src/adminLayouts/AdminKmLayout.jsx
import React, { useState } from 'react';
import { Truck, Plus, CheckCircle2, AlertCircle } from 'lucide-react';
import { useKm } from '../hooks/useKm';

export default function AdminKmLayout({ session }) {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [filterPlate, setFilterPlate] = useState('ALL');
  const [newPlate, setNewPlate] = useState('');
  const [newType, setNewType] = useState('');

  const { vehicles, logs, loading, saving, status, addVehicle } = useKm(session, selectedMonth);

  const filteredLogs =
    filterPlate === 'ALL' ? logs : logs.filter((l) => l.rendszam === filterPlate);

  const totalMonthKm = filteredLogs.reduce((sum, row) => {
    const diff =
      Number(row.befejezo) > 0 && Number(row.indulo) > 0
        ? Number(row.befejezo) - Number(row.indulo)
        : 0;
    return sum + diff;
  }, 0);

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    if (!newPlate.trim()) return;
    const ok = await addVehicle(newPlate, newType);
    if (ok) {
      setNewPlate('');
      setNewType('');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {status.text && (
          <div
            className={`flex items-center gap-2 rounded-xl border p-3 text-sm font-medium ${
              status.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-600'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {status.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
            <span>{status.text}</span>
          </div>
        )}

        {/* Felső sáv: Szűrők + Új jármű hozzáadása */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Szűrő és Összesítő */}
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

            <div className="rounded-xl bg-blue-50 px-4 py-2 text-right">
              <p className="text-[11px] font-bold uppercase text-blue-600">Havi futásteljesítmény</p>
              <p className="font-mono text-xl font-extrabold text-blue-900">
                {totalMonthKm.toLocaleString('hu-HU')} km
              </p>
            </div>
          </div>

          {/* Új jármű felvétele */}
          <form
            onSubmit={handleAddVehicle}
            className="flex flex-wrap items-end gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs"
          >
            <div className="flex-1 min-w-32">
              <label className="mb-1 block text-xs font-bold text-gray-500">Új rendszám</label>
              <input
                type="text"
                value={newPlate}
                onChange={(e) => setNewPlate(e.target.value.toUpperCase())}
                placeholder="Pl. AA-BB-123"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono text-sm font-bold uppercase"
              />
            </div>
            <div className="flex-1 min-w-36">
              <label className="mb-1 block text-xs font-bold text-gray-500">Típus</label>
              <input
                type="text"
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                placeholder="Pl. Fiat Ducato"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving || !newPlate.trim()}
              className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700 disabled:opacity-50"
            >
              <Plus size={16} />
              <span>Jármű felvétele</span>
            </button>
          </form>
        </div>

        {/* Táblázat */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-slate-100 text-xs font-bold uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3">Dátum</th>
                  <th className="px-4 py-3">Rendszám</th>
                  <th className="px-4 py-3">Sofőr</th>
                  <th className="px-4 py-3 text-right">Induló km</th>
                  <th className="px-4 py-3 text-right">Befejező km</th>
                  <th className="px-4 py-3 text-right">Megtett táv</th>
                  <th className="px-4 py-3">Megjegyzés</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-400">
                      Adatok betöltése...
                    </td>
                  </tr>
                ) : filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-400">
                      Nincs rögzített kilométer ebben a hónapban.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((row, idx) => {
                    const diff =
                      Number(row.befejezo) > 0 && Number(row.indulo) > 0
                        ? Number(row.befejezo) - Number(row.indulo)
                        : null;
                    return (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium">{row.datum}</td>
                        <td className="px-4 py-3 font-mono font-bold text-gray-900">
                          <span className="inline-flex items-center gap-1.5">
                            <Truck size={14} className="text-blue-600" />
                            {row.rendszam}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-gray-700">
                          {row.dolgozo_nev || `ID: ${row.d_id}`}
                        </td>
                        <td className="px-4 py-3 text-right font-mono">
                          {Number(row.indulo).toLocaleString('hu-HU')}
                        </td>
                        <td className="px-4 py-3 text-right font-mono">
                          {row.befejezo > 0 ? Number(row.befejezo).toLocaleString('hu-HU') : '—'}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-emerald-600">
                          {diff !== null ? `${diff.toLocaleString('hu-HU')} km` : 'Folyamatban'}
                        </td>
                        <td className="px-4 py-3 text-gray-500">{row.megj}</td>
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

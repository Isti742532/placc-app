
// src/userLayouts/UserTankLayout.jsx
import React, { useState, useEffect } from 'react';
import { Fuel, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { useTank } from '../hooks/useTank';

export default function UserTankLayout({ session }) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedPlate, setSelectedPlate] = useState('');
  const [km, setKm] = useState('');
  const [liter, setLiter] = useState('');
  const [ft, setFt] = useState('');

  const currentMonth = selectedDate.slice(0, 7);
  const { vehicles, lastKmMap, logs, loading, saving, status, saveTankEntry } = useTank(
    session,
    currentMonth
  );

  useEffect(() => {
    if (!selectedPlate && Array.isArray(vehicles) && vehicles.length > 0) {
      setSelectedPlate(vehicles[0].rendszam);
    }
  }, [vehicles, selectedPlate]);

  useEffect(() => {
    if (!selectedPlate) return;
    const lastKnown = Number(lastKmMap?.[selectedPlate]) || 0;
    setKm(lastKnown > 0 ? String(lastKnown) : '');
  }, [selectedPlate, lastKmMap]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await saveTankEntry({
      rendszam: selectedPlate,
      datum: selectedDate,
      km: Number(km),
      liter: Number(liter),
      ft: Number(ft),
    });
    if (ok) {
      setLiter('');
      setFt('');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs space-y-4"
        >
          <h2 className="flex items-center gap-2 text-lg font-bold text-gray-800">
            <Fuel className="text-amber-600" size={20} />
            Tankolás rögzítése
          </h2>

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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-500">Jármű</label>
              <select
                value={selectedPlate}
                onChange={(e) => setSelectedPlate(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm font-bold"
              >
                {vehicles.map((v) => (
                  <option key={v.rendszam} value={v.rendszam}>
                    {v.rendszam} ({v.tipus})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-gray-500">Dátum</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-gray-500">Óraállás (km)</label>
              <input
                type="number"
                required
                value={km}
                onChange={(e) => setKm(e.target.value)}
                placeholder="Pl. 145300"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono text-sm font-bold"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-gray-500">Mennyiség (liter)</label>
              <input
                type="number"
                step="0.01"
                required
                value={liter}
                onChange={(e) => setLiter(e.target.value)}
                placeholder="Pl. 42.5"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono text-sm font-bold"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-gray-500">Összeg (Ft)</label>
              <input
                type="number"
                required
                value={ft}
                onChange={(e) => setFt(e.target.value)}
                placeholder="Pl. 26500"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono text-sm font-bold"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || !selectedPlate}
              className="flex items-center gap-2 rounded-xl bg-amber-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-amber-700 disabled:opacity-50"
            >
              <Save size={16} />
              <span>{saving ? 'Mentés...' : 'Tankolás mentése'}</span>
            </button>
          </div>
        </form>

        {/* Havi lista */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
          <div className="border-b border-gray-200 bg-slate-50 px-5 py-3 font-bold text-gray-700">
            Havi tankolások ({currentMonth})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-slate-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Dátum</th>
                  <th className="px-4 py-3">Rendszám</th>
                  <th className="px-4 py-3 text-right">Óraállás</th>
                  <th className="px-4 py-3 text-right">Mennyiség</th>
                  <th className="px-4 py-3 text-right">Összeg</th>
                  <th className="px-4 py-3 text-right">Egységár</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-gray-400">
                      Betöltés...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-gray-400">
                      Nincs tankolás ebben a hónapban.
                    </td>
                  </tr>
                ) : (
                  logs.map((row, i) => {
                    const unitPrice =
                      Number(row.liter) > 0 ? Math.round(Number(row.ft) / Number(row.liter)) : 0;
                    return (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="px-4 py-2.5 font-medium">{row.datum}</td>
                        <td className="px-4 py-2.5 font-mono font-bold">{row.rendszam}</td>
                        <td className="px-4 py-2.5 text-right font-mono">
                          {Number(row.km).toLocaleString('hu-HU')} km
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-amber-700">
                          {Number(row.liter).toLocaleString('hu-HU')} l
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold">
                          {Number(row.ft).toLocaleString('hu-HU')} Ft
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-xs text-gray-500">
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
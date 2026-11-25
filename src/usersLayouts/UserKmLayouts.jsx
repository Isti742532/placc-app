// src/userLayouts/UserKmView.jsx
import React, { useState, useEffect } from 'react';
import { Truck, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { useKm } from '../hooks/useKm';

export default function UserKmView({ session }) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedPlate, setSelectedPlate] = useState('');
  const [indulo, setIndulo] = useState('');
  const [befejezo, setBefejezo] = useState('');
  const [megj, setMegj] = useState('');

  const currentMonth = selectedDate.slice(0, 7);
  const { vehicles, lastKmMap, logs, loading, saving, status, saveKmEntry } = useKm(
    session,
    currentMonth
  );

  useEffect(() => {
    if (!selectedPlate && vehicles.length > 0) {
      setSelectedPlate(vehicles.rendszam);
    }
  }, [vehicles, selectedPlate]);

  useEffect(() => {
    if (!selectedPlate) return;
    const existing = logs.find((l) => l.rendszam === selectedPlate && l.datum === selectedDate);
    if (existing) {
      setIndulo(existing.indulo > 0 ? String(existing.indulo) : '');
      setBefejezo(existing.befejezo > 0 ? String(existing.befejezo) : '');
      setMegj(existing.megj || '');
    } else {
      setIndulo(lastKmMap[selectedPlate] ? String(lastKmMap[selectedPlate]) : '');
      setBefejezo('');
      setMegj('');
    }
  }, [selectedPlate, selectedDate, logs, lastKmMap]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await saveKmEntry({
      rendszam: selectedPlate,
      datum: selectedDate,
      indulo: Number(indulo) || 0,
      befejezo: Number(befejezo) || 0,
      megj,
    });
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs"
        >
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-gray-800">
            <Truck className="text-blue-600" size={20} />
            Kilométeróra rögzítése
          </h2>

          {status.text && (
            <div
              className={`mb-4 flex items-center gap-2 rounded-xl border p-3 text-sm font-medium ${
                status.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-600'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              }`}
            >
              {status.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
              <span>{status.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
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
              <label className="mb-1 block text-xs font-bold text-gray-500">Induló km</label>
              <input
                type="number"
                value={indulo}
                onChange={(e) => setIndulo(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono text-sm font-bold"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-gray-500">Befejező km</label>
              <input
                type="number"
                value={befejezo}
                onChange={(e) => setBefejezo(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono text-sm font-bold"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              maxLength={50}
              value={megj}
              onChange={(e) => setMegj(e.target.value)}
              placeholder="Megjegyzés (opcionális, max. 50 karakter)"
              className="flex-1 rounded-xl border border-gray-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={saving || !selectedPlate}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={16} />
              <span>{saving ? 'Mentés...' : 'Rögzítés'}</span>
            </button>
          </div>
        </form>

        {/* Havi lista */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
          <div className="border-b border-gray-200 bg-slate-50 px-5 py-3 font-bold text-gray-700">
            Havi rögzítések ({currentMonth})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-slate-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Dátum</th>
                  <th className="px-4 py-3">Rendszám</th>
                  <th className="px-4 py-3 text-right">Induló</th>
                  <th className="px-4 py-3 text-right">Befejező</th>
                  <th className="px-4 py-3 text-right">Megtett</th>
                  <th className="px-4 py-3">Sofőr</th>
                  <th className="px-4 py-3">Megjegyzés</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-gray-400">
                      Betöltés...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-gray-400">
                      Nincs rögzítés ebben a hónapban.
                    </td>
                  </tr>
                ) : (
                  logs.map((row, i) => {
                    const diff =
                      Number(row.befejezo) > 0 && Number(row.indulo) > 0
                        ? Number(row.befejezo) - Number(row.indulo)
                        : null;
                    return (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="px-4 py-2.5 font-medium">{row.datum}</td>
                        <td className="px-4 py-2.5 font-mono font-bold">{row.rendszam}</td>
                        <td className="px-4 py-2.5 text-right font-mono">
                          {Number(row.indulo).toLocaleString('hu-HU')}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono">
                          {row.befejezo > 0 ? Number(row.befejezo).toLocaleString('hu-HU') : '—'}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-emerald-600">
                          {diff !== null ? `${diff.toLocaleString('hu-HU')} km` : '—'}
                        </td>
                        <td className="px-4 py-2.5 text-gray-600">{row.dolgozo_nev || '—'}</td>
                        <td className="px-4 py-2.5 text-gray-500">{row.megj}</td>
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
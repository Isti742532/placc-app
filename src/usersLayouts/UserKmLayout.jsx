// src/userLayouts/UserKmLayout.jsx
import React, { useState, useEffect } from 'react';
import { Truck, Play, Flag, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { useKm } from '../hooks/useKm';

export default function UserKmLayout({ session }) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedPlate, setSelectedPlate] = useState('');
  const [indulo, setIndulo] = useState('');
  const [befejezo, setBefejezo] = useState('');
  const [megj, setMegj] = useState('');

  const currentMonth = selectedDate.slice(0, 7);
  const { vehicles, lastKmMap, logs, loading, saving, status, setStatus, saveKmEntry } = useKm(
    session,
    currentMonth
  );

  // Automatikusan kiválasztja az első járművet
  useEffect(() => {
    if (!selectedPlate && Array.isArray(vehicles) && vehicles.length > 0) {
      setSelectedPlate(vehicles[0].rendszam);
    }
  }, [vehicles, selectedPlate]);

  // Adatok betöltése jármű vagy dátum váltásakor
  useEffect(() => {
    if (!selectedPlate) return;
    setStatus({ type: '', text: '' });

    const existing = logs.find((l) => l.rendszam === selectedPlate && l.datum === selectedDate);
    if (existing) {
      const ind = Number(existing.indulo) || 0;
      const bef = Number(existing.befejezo) || 0;
      setIndulo(ind > 0 ? String(ind) : '');
      setBefejezo(bef > 0 ? String(bef) : '');
      setMegj(existing.megj || '');
    } else {
      const lastKnown = Number(lastKmMap?.[selectedPlate]) || 0;
      setIndulo(lastKnown > 0 ? String(lastKnown) : '');
      setBefejezo('');
      setMegj('');
    }
  }, [selectedPlate, selectedDate, logs, lastKmMap, setStatus]);

  // Külön mentés: Csak az INDULÓ km rögzítése
  const handleSaveIndulo = async () => {
    if (!selectedPlate || !indulo) return;
    await saveKmEntry({
      rendszam: selectedPlate,
      datum: selectedDate,
      indulo: Number(indulo),
      befejezo: Number(befejezo) || 0,
      megj,
    });
  };

  // Külön mentés: Csak a BEFEJEZŐ km rögzítése
  const handleSaveBefejezo = async () => {
    if (!selectedPlate || !befejezo) return;
    await saveKmEntry({
      rendszam: selectedPlate,
      datum: selectedDate,
      indulo: Number(indulo) || 0,
      befejezo: Number(befejezo),
      megj,
    });
  };

  // Megjegyzés külön mentése
  const handleSaveMegj = async () => {
    if (!selectedPlate) return;
    await saveKmEntry({
      rendszam: selectedPlate,
      datum: selectedDate,
      indulo: Number(indulo) || 0,
      befejezo: Number(befejezo) || 0,
      megj,
    });
  };

  const diffKm =
    Number(befejezo) > 0 && Number(indulo) > 0 && Number(befejezo) >= Number(indulo)
      ? Number(befejezo) - Number(indulo)
      : null;
        const savedRecord = logs.find((l) => l.rendszam === selectedPlate && l.datum === selectedDate);
  const isLocked = Boolean(
    savedRecord && Number(savedRecord.indulo) > 0 && Number(savedRecord.befejezo) > 0
  );


  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold text-gray-800">
              <Truck className="text-blue-600" size={20} />
              Kilométeróra rögzítése
            </h2>

            {diffKm !== null && (
              <div className="rounded-xl bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 border border-emerald-200">
                Napi megtett táv:{' '}
                <span className="font-mono text-sm font-extrabold">
                  {diffKm.toLocaleString('hu-HU')} km{'  '}
                </span>
                {isLocked && (
  <span className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
    🔒 Lezárt napi rögzítés
  </span>
)}

              </div>
            )}
          </div>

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

          {/* 1. sor: Jármű és Dátum választó */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-gray-500">Jármű</label>
              <select
                value={selectedPlate}
                onChange={(e) => setSelectedPlate(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-slate-50 px-3 py-2.5 text-sm font-bold text-gray-800"
              >
                {vehicles.map((v) => (
                  <option key={v.rendszam} value={v.rendszam}>
                    {v.rendszam} ({v.tipus})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-gray-500">Dátum</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-gray-800"
              />
            </div>
          </div>

          {/* 2. sor: Különálló Induló és Befejező km kártyák saját mentés gombbal */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* INDULÓ KM DOBOZ */}
            <div className="rounded-xl border-2 border-emerald-200 bg-emerald-50/30 p-4">
              <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase text-emerald-800">
                <Play size={14} />
                <span>Induló óraállás (km)</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={indulo}
                  disabled={isLocked}
                  onChange={(e) => setIndulo(e.target.value)}
                  placeholder="Pl. 145200"
                  className="w-full rounded-xl border border-emerald-300 bg-white px-3 py-2 font-mono text-base font-bold text-gray-900 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={saving || !selectedPlate || !indulo || isLocked}
                  onClick={handleSaveIndulo}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-40"
                >
                  <Save size={16} />
                  <span>Mentés</span>
                </button>
              </div>
            </div>

            {/* BEFEJEZŐ KM DOBOZ */}
            <div className="rounded-xl border-2 border-blue-200 bg-blue-50/30 p-4">
              <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase text-blue-800">
                <Flag size={14} />
                <span>Befejező óraállás (km)</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={befejezo}
                  disabled={isLocked}
                  onChange={(e) => setBefejezo(e.target.value)}
                  placeholder="Pl. 145380"
                  className="w-full rounded-xl border border-blue-300 bg-white px-3 py-2 font-mono text-base font-bold text-gray-900 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={saving || !selectedPlate || !befejezo || isLocked}
                  onClick={handleSaveBefejezo}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-40"
                >
                  <Save size={16} />
                  <span>Mentés</span>
                </button>
              </div>
            </div>
          </div>

          {/* 3. sor: Megjegyzés külön mentéssel */}
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-gray-500">
              Megjegyzés (opcionális, max. 50 karakter)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={50}
                value={megj}
                disabled={isLocked} 
                onChange={(e) => setMegj(e.target.value)}
                placeholder="Pl. Vidéki kör, tankolás..."
                className="flex-1 rounded-xl border border-gray-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                disabled={saving || !selectedPlate || isLocked}
                onClick={handleSaveMegj}
                className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-700 disabled:opacity-40"
              >
                Megjegyzés mentése
              </button>
            </div>
          </div>
        </div>

               {/* Havi rögzítések táblázat */}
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
                          {Number(row.indulo) > 0
                            ? Number(row.indulo).toLocaleString('hu-HU')
                            : '—'}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono">
                          {Number(row.befejezo) > 0
                            ? Number(row.befejezo).toLocaleString('hu-HU')
                            : '—'}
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

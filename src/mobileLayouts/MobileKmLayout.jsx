// src/userLayouts/MobileKmView.jsx
import React, { useState, useEffect } from 'react';
import { Truck, Play, Flag, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useKm } from '../hooks/useKm';
import NumPad from '../components/NumPad';

export default function MobileKmView({ session }) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedPlate, setSelectedPlate] = useState('');
  const [indulo, setIndulo] = useState('');
  const [befejezo, setBefejezo] = useState('');
  const [megj, setMegj] = useState('');

  // Melyik mezőhöz van megnyitva a NumPad: null | 'indulo' | 'befejezo'
  const [activePad, setActivePad] = useState(null);

  const currentMonth = selectedDate.slice(0, 7);
  const { vehicles, lastKmMap, logs, loading, saving, status, setStatus, saveKmEntry } = useKm(
    session,
    currentMonth
  );

  // Automatikusan kiválasztja az első járművet, ha még nincs választva
    // 1. Automatikusan kiválasztja az első járművet, ha még nincs választva
  useEffect(() => {
    if (!selectedPlate && Array.isArray(vehicles) && vehicles.length > 0) {
      setSelectedPlate(vehicles[0].rendszam);
    }
  }, [vehicles, selectedPlate]);

  // 2. Ha változik a rendszám vagy a dátum, betölti az aznapi meglévő értéket, vagy az utolsó ismert km-t
  useEffect(() => {
    if (!selectedPlate) return;

    const existingToday = logs.find(
      (l) => l.rendszam === selectedPlate && l.datum === selectedDate
    );

    if (existingToday) {
      const ind = Number(existingToday.indulo) || 0;
      const bef = Number(existingToday.befejezo) || 0;
      setIndulo(ind > 0 ? String(ind) : '');
      setBefejezo(bef > 0 ? String(bef) : '');
      setMegj(existingToday.megj || '');
    } else {
      const lastKnown = Number(lastKmMap?.[selectedPlate]) || 0;
      setIndulo(lastKnown > 0 ? String(lastKnown) : '');
      setBefejezo('');
      setMegj('');
    }
  }, [selectedPlate, selectedDate, logs, lastKmMap]);


  // Amikor a NumPad-on megnyomja a zöld OK gombot
  const handlePadSubmit = async (numericValue) => {
    const field = activePad;
    setActivePad(null);

    if (field === 'indulo') {
      setIndulo(String(numericValue));
      // Azonnal elmentjük az induló km-t is!
      await saveKmEntry({
        rendszam: selectedPlate,
        datum: selectedDate,
        indulo: numericValue,
        befejezo: Number(befejezo) || 0,
        megj,
      });
    } else if (field === 'befejezo') {
      setBefejezo(String(numericValue));
      await saveKmEntry({
        rendszam: selectedPlate,
        datum: selectedDate,
        indulo: Number(indulo) || 0,
        befejezo: numericValue,
        megj,
      });
    }
  };

  const diffKm =
    Number(befejezo) > 0 && Number(indulo) > 0 && Number(befejezo) >= Number(indulo)
      ? Number(befejezo) - Number(indulo)
      : null;

      // Akkor zárolt a nap, ha az adatbázisban már mindkét érték (> 0) el van mentve
  const savedRecord = logs.find((l) => l.rendszam === selectedPlate && l.datum === selectedDate);
  const isLocked = Boolean(
    savedRecord && Number(savedRecord.indulo) > 0 && Number(savedRecord.befejezo) > 0
  );


  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-4 pb-20">
      <div className="mx-auto max-w-md space-y-4">
        {/* Dátum és Jármű választó kártya */}
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs space-y-3">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-gray-500">Dátum</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-slate-50 px-3 py-2.5 text-sm font-bold text-gray-800"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-gray-500">
              Válassz járművet
            </label>
            {loading && vehicles.length === 0 ? (
              <p className="text-sm text-gray-400">Járművek betöltése...</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {vehicles.map((v) => {
                  const active = selectedPlate === v.rendszam;
                  return (
                    <button
                      key={v.rendszam}
                      type="button"
                      onClick={() => setSelectedPlate(v.rendszam)}
                      className={`flex flex-col items-start rounded-xl border-2 p-3 text-left transition ${
                        active
                          ? 'border-blue-600 bg-blue-50/70 text-blue-900'
                          : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-mono text-base font-extrabold">
                        <Truck size={16} className={active ? 'text-blue-600' : 'text-gray-400'} />
                        <span>{v.rendszam}</span>
                      </div>
                      <span className="mt-0.5 text-[11px] text-gray-500">{v.tipus}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Állapotüzenet */}
        {status.text && (
          <div
            className={`flex items-center gap-2 rounded-xl border p-3 text-sm font-semibold ${
              status.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-600'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {status.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{status.text}</span>
          </div>
        )}
        {isLocked && (
  <div className="flex items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-800">
    <span>🔒 Ez a nap már lezárva (csak olvasható).</span>
  </div>
)}

        {/* Két nagy érintőgomb az Induló és Befejező km-hez */}
        <div className="grid grid-cols-1 gap-3">
          {/* INDULÓ KM */}
          <button
            type="button"
            disabled={!selectedPlate || saving || isLocked}
            onClick={() => setActivePad('indulo')}
            className="flex items-center justify-between rounded-2xl border-2 border-emerald-200 bg-white p-4 text-left shadow-xs transition active:scale-98"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Play size={22} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Induló óraállás</p>
                <p className="font-mono text-2xl font-extrabold text-gray-900">
                  {indulo ? `${Number(indulo).toLocaleString('hu-HU')} km` : 'Nincs megadva'}
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              Módosít
            </span>
          </button>

          {/* BEFEJEZŐ KM */}
          <button
            type="button"
            disabled={!selectedPlate || saving || isLocked}
            onClick={() => setActivePad('befejezo')}
            className="flex items-center justify-between rounded-2xl border-2 border-blue-200 bg-white p-4 text-left shadow-xs transition active:scale-98"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                <Flag size={22} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Befejező óraállás</p>
                <p className="font-mono text-2xl font-extrabold text-gray-900">
                  {befejezo ? `${Number(befejezo).toLocaleString('hu-HU')} km` : 'Kattints ide'}
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
              Rögzít
            </span>
          </button>
        </div>

        {/* Napi megtett táv kijelzése */}
        {diffKm !== null && (
          <div className="rounded-xl bg-slate-800 px-4 py-3 text-center text-white shadow-sm">
            <span className="text-xs uppercase text-slate-400">Mai megtett távolság: </span>
            <span className="ml-1 font-mono text-lg font-extrabold text-emerald-400">
              {diffKm.toLocaleString('hu-HU')} km
            </span>
          </div>
        )}

        {/* Opcionális megjegyzés */}
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
          <label className="mb-1 block text-xs font-bold uppercase text-gray-500">
            Megjegyzés (max 50 karakter)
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
              onClick={() =>
                saveKmEntry({
                  rendszam: selectedPlate,
                  datum: selectedDate,
                  indulo: Number(indulo) || 0,
                  befejezo: Number(befejezo) || 0,
                  megj,
                })
              }
              className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:bg-slate-700"
            >
              Mentés
            </button>
          </div>
        </div>
      </div>

            {/* FELUGRÓ NUMPAD MODÁL */}
      {activePad && !isLocked && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-sm">
            <button
              type="button"
              onClick={() => setActivePad(null)}
              className="absolute -top-11 right-0 flex items-center gap-1 rounded-full bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white"
            >
              <X size={15} />
              <span>Bezárás</span>
            </button>

            <NumPad
              title={activePad === 'indulo' ? 'Induló kilométer' : 'Befejező kilométer'}
              subtitle={`${selectedPlate} • ${selectedDate}`}
              unit="km"
              allowDecimal={false}
              initialValue={activePad === 'indulo' ? indulo : befejezo}
              isLoading={saving}
              onSubmit={handlePadSubmit}
              onCancel={() => setActivePad(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

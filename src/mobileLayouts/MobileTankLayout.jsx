// src/userLayouts/MobileTankLayout.jsx
import React, { useState, useEffect } from 'react';
import { Truck, Gauge, Droplet, Banknote, Save, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useTank } from '../hooks/useTank';
import NumPad from '../components/NumPad';

export default function MobileTankLayout({ session }) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedPlate, setSelectedPlate] = useState('');
  const [km, setKm] = useState('');
  const [liter, setLiter] = useState('');
  const [ft, setFt] = useState('');

  // Melyik mezőhöz van megnyitva a NumPad: null | 'km' | 'liter' | 'ft'
  const [activePad, setActivePad] = useState(null);

  const currentMonth = selectedDate.slice(0, 7);
  const { vehicles, lastKmMap, loading, saving, status, setStatus, saveTankEntry } = useTank(
    session,
    currentMonth
  );

  // Automatikusan kiválasztja az első járművet
  useEffect(() => {
    if (!selectedPlate && Array.isArray(vehicles) && vehicles.length > 0) {
      setSelectedPlate(vehicles[0].rendszam);
    }
  }, [vehicles, selectedPlate]);

  // Jármű váltásakor előtölti az utolsó ismert km-t
  useEffect(() => {
    if (!selectedPlate) return;
    const lastKnown = Number(lastKmMap?.[selectedPlate]) || 0;
    setKm(lastKnown > 0 ? String(lastKnown) : '');
  }, [selectedPlate, lastKmMap]);

  const handlePadSubmit = (numericValue) => {
    if (activePad === 'km') setKm(String(numericValue));
    if (activePad === 'liter') setLiter(String(numericValue));
    if (activePad === 'ft') setFt(String(numericValue));
    setActivePad(null);
  };

  const handleSave = async () => {
    if (!selectedPlate || !km || !liter || !ft) {
      setStatus({ type: 'error', text: 'Kérlek add meg a km-t, a litert és az összeget is!' });
      return;
    }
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

  const isComplete = Boolean(selectedPlate && Number(km) > 0 && Number(liter) > 0 && Number(ft) > 0);

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-4 pb-20">
      <div className="mx-auto max-w-md space-y-4">
        {/* Dátum és Jármű választó */}
        <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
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
                          ? 'border-amber-600 bg-amber-50/70 text-amber-950'
                          : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-mono text-base font-extrabold">
                        <Truck size={16} className={active ? 'text-amber-600' : 'text-gray-400'} />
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

        {/* 3 nagy érintőkártya a NumPad-hoz */}
        <div className="space-y-3">
          {/* 1. KILOMÉTERÓRA */}
          <button
            type="button"
            disabled={!selectedPlate || saving}
            onClick={() => setActivePad('km')}
            className="flex w-full items-center justify-between rounded-2xl border-2 border-slate-200 bg-white p-4 text-left shadow-xs transition active:scale-98"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Gauge size={22} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Óraállás tankoláskor</p>
                <p className="font-mono text-2xl font-extrabold text-gray-900">
                  {km ? `${Number(km).toLocaleString('hu-HU')} km` : 'Add meg'}
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
              Beír
            </span>
          </button>

          {/* 2. TANKOLT LITER */}
          <button
            type="button"
            disabled={!selectedPlate || saving}
            onClick={() => setActivePad('liter')}
            className="flex w-full items-center justify-between rounded-2xl border-2 border-amber-200 bg-white p-4 text-left shadow-xs transition active:scale-98"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Droplet size={22} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Tankolt mennyiség</p>
                <p className="font-mono text-2xl font-extrabold text-gray-900">
                  {liter ? `${String(liter).replace('.', ',')} liter` : 'Add meg'}
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
              Beír
            </span>
          </button>

          {/* 3. FIZETETT ÖSSZEG (FT) */}
          <button
            type="button"
            disabled={!selectedPlate || saving}
            onClick={() => setActivePad('ft')}
            className="flex w-full items-center justify-between rounded-2xl border-2 border-emerald-200 bg-white p-4 text-left shadow-xs transition active:scale-98"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Banknote size={22} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Fizetett összeg</p>
                <p className="font-mono text-2xl font-extrabold text-gray-900">
                  {ft ? `${Number(ft).toLocaleString('hu-HU')} Ft` : 'Add meg'}
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              Beír
            </span>
          </button>
        </div>

        {/* Mentés gomb */}
        <button
          type="button"
          disabled={!isComplete || saving}
          onClick={handleSave}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-600 py-4 text-base font-extrabold text-white shadow-md transition hover:bg-amber-700 active:scale-98 disabled:bg-gray-300 disabled:text-gray-500 disabled:shadow-none"
        >
          <Save size={20} />
          <span>{saving ? 'Mentés folyamatban...' : 'Tankolás rögzítése'}</span>
        </button>
      </div>

      {/* FELUGRÓ NUMPAD MODÁL */}
            {/* FELUGRÓ NUMPAD MODÁL */}
      {activePad && (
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
              title={
                activePad === 'km'
                  ? 'Óraállás tankoláskor'
                  : activePad === 'liter'
                    ? 'Tankolt mennyiség'
                    : 'Fizetett összeg'
              }
              subtitle={`${selectedPlate} • ${selectedDate}`}
              unit={activePad === 'km' ? 'km' : activePad === 'liter' ? 'liter' : 'Ft'}
              allowDecimal={activePad === 'liter'}
              maxLength={activePad === 'liter' ? 6 : 7}
              initialValue={activePad === 'km' ? km : activePad === 'liter' ? liter : ft}
              onSubmit={handlePadSubmit}
              onCancel={() => setActivePad(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

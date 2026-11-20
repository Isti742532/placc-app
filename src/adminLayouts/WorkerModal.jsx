import React, { useState, useEffect } from 'react';
import { X, Save, KeyRound, Shuffle } from 'lucide-react';

const ROLE_OPTIONS = [
  'Pék:Simkó',
  'Pék:Mikó',
  'Raktáros',
  'Futár',
  'Iroda',
];

export default function WorkerModal({ isOpen, onClose, onSave, worker, saving }) {
  const [name, setName] = useState('');
  const [role, setRole] = useState(ROLE_OPTIONS[0]);
  const [pin, setPin] = useState('');

  useEffect(() => {
    if (worker) {
      setName(worker.nev || '');
      // A szám nélküli beosztást keressük ki, ha egyezik a listával
      const cleanRole = worker.displayRole || worker.beosztas || '';
      setRole(ROLE_OPTIONS.includes(cleanRole) ? cleanRole : ROLE_OPTIONS[0]);
      setPin(worker.pin_kod || '');
    } else {
      setName('');
      setRole(ROLE_OPTIONS[0]);
      setPin('');
    }
  }, [worker, isOpen]);

  if (!isOpen) return null;

  // 4 számjegyű véletlen PIN generálása egy kattintással
  const generateRandomPin = () => {
    const randomPin = Math.floor(1000 + Math.random() * 9000).toString();
    setPin(randomPin);
  };

  const handlePinChange = (e) => {
    // Csak számokat engedünk beírni, maximum 4 karakter hosszan
    const onlyDigits = e.target.value.replace(/\D/g, '').slice(0, 4);
    setPin(onlyDigits);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || pin.length !== 4) return;
    onSave({
      name: name.trim(),
      role,
      pin,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-xl">
        {/* Fejléc */}
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-800">
            {worker ? 'Dolgozó szerkesztése' : 'Új dolgozó felvétele'}
          </h3>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Teljes név */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Teljes név</label>
            <input
              type="text"
              required
              placeholder="Pl. Kovács János"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Fix Beosztás Dropdown */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Beosztás / Csapat</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {ROLE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          {/* 4 számjegyű PIN kód mező */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Belépő PIN kód (4 számjegy)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  minLength={4}
                  maxLength={4}
                  placeholder="Pl. 4821"
                  value={pin}
                  onChange={handlePinChange}
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-3.5 font-mono text-base font-bold tracking-widest text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <button
                type="button"
                onClick={generateRandomPin}
                title="Véletlen PIN generálása"
                className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-gray-700 transition hover:bg-slate-100"
              >
                <Shuffle size={15} />
                <span>Generál</span>
              </button>
            </div>
          </div>

          {/* Gombok */}
          <div className="mt-6 flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              Mégse
            </button>
            <button
              type="submit"
              disabled={saving || pin.length !== 4}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-500/20 transition hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={16} />
              <span>{saving ? 'Mentés...' : 'Mentés'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

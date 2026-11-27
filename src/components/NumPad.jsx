// src/components/NumPad.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Check, Delete } from 'lucide-react';

export default function NumPad({
  onSubmit,               // Kötelező: visszahívja a szülőt a kész számmal -> onSubmit(number)
  onCancel,               // Opcionális: ha van Mégse gomb
  initialValue = '',      // Opcionális: kezdőérték (pl. előző km állás)
  title = 'Érték megadása',
  subtitle = '',
  unit = '',              // Mértékegység a kijelzőn (pl. 'km', 'liter', 'Ft', 'db')
  allowDecimal = false,   // Engedélyezze-e a tizedesvesszőt (pl. literhez true, km-hez false)
  maxLength = 7,          // Maximális karakterszám
  isLoading = false,
  error = false,
  errorMessage = 'Érvénytelen érték!',
}) {
  const [value, setValue] = useState(
    initialValue !== '' && initialValue !== null ? String(initialValue) : ''
  );

  // Ha a szülő komponens kívülről módosítja a kezdőértéket (pl. lépés váltáskor)
  useEffect(() => {
    setValue(initialValue !== '' && initialValue !== null ? String(initialValue) : '');
  }, [initialValue]);

  // Karakter hozzáadása
  const handleKeyPress = useCallback(
    (char) => {
      if (isLoading) return;

      setValue((prev) => {
        if (prev.length >= maxLength) return prev;

        // Tizedesjel kezelése (belsőleg ponttal tároljuk, kijelzőn vesszővel mutatjuk)
        if (char === '.') {
          if (!allowDecimal || prev.includes('.')) return prev;
          return prev === '' ? '0.' : prev + '.';
        }

        // Ha már van tizedespont, max 2 tizedesjegyet engedünk
        if (prev.includes('.')) {
          const [, decimals] = prev.split('.');
          if (decimals && decimals.length >= 2) return prev;
        }

        // Kezdő nulla kezelése (ne legyen "0123", csak "0" vagy "0,...")
        if (prev === '0' && char === '0') return prev;
        if (prev === '0' && char !== '.') return char;

        return prev + char;
      });
    },
    [isLoading, maxLength, allowDecimal]
  );

  // Utolsó karakter törlése
  const handleBackspace = useCallback(() => {
    if (isLoading) return;
    setValue((prev) => prev.slice(0, -1));
  }, [isLoading]);

  // Érték átadása a meghívó komponensnek
  const handleConfirm = useCallback(() => {
    if (isLoading || value === '' || value === '.') return;
    const numericValue = Number(value);
    if (!Number.isNaN(numericValue) && onSubmit) {
      onSubmit(numericValue);
    }
  }, [isLoading, value, onSubmit]);

  // Fizikai billentyűzet támogatása
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        handleKeyPress(e.key);
      } else if ((e.key === ',' || e.key === '.') && allowDecimal) {
        handleKeyPress('.');
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleConfirm();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [allowDecimal, handleKeyPress, handleBackspace, handleConfirm]);

  const numericButtons = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  // Kijelző formázása (ezres tagolás + magyar tizedesvessző)
  const formatDisplayValue = (val) => {
    if (!val) return '0';
    if (val.includes('.')) {
      const [intPart, decPart] = val.split('.');
      return `${Number(intPart).toLocaleString('hu-HU')},${decPart}`;
    }
    return Number(val).toLocaleString('hu-HU');
  };

  return (
    <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-slate-700 bg-slate-800 p-6 text-center shadow-xl select-none">
      {/* Felülső loading csík */}
      {isLoading && (
        <div className="absolute top-0 right-0 left-0 h-1 animate-pulse bg-emerald-500" />
      )}

      {title && <h2 className="mb-1 text-xl font-bold text-white">{title}</h2>}
      {subtitle && <p className="mb-4 text-sm text-slate-400">{subtitle}</p>}

      {/* Kijelző mező */}
      <div
        className={`mb-5 flex h-16 items-center justify-between rounded-xl border-2 px-4 transition-all duration-200 ${
          error
            ? 'animate-bounce border-red-500 bg-red-500/20 text-red-400'
            : value
              ? 'border-emerald-400 bg-slate-900 text-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.15)]'
              : 'border-slate-600 bg-slate-900/60 text-slate-500'
        }`}
      >
        {/* Bal oldalon egy gyors törlés gomb, ha a tizedesvessző foglalja el a lenti helyet */}
        <div className="w-8 text-left">
          {allowDecimal && value.length > 0 && (
            <button
              type="button"
              onClick={handleBackspace}
              disabled={isLoading}
              title="Törlés"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <Delete size={20} />
            </button>
          )}
        </div>

        {/* Szám és mértékegység */}
        <div className="flex items-baseline justify-end overflow-hidden">
          <span className="truncate font-mono text-3xl font-bold tracking-wider">
            {formatDisplayValue(value)}
          </span>
          {unit && (
            <span className="ml-2 shrink-0 text-base font-semibold text-slate-400">
              {unit}
            </span>
          )}
        </div>
      </div>

      {/* Hiba / Státusz sáv */}
      {(error || isLoading) && (
        <div className="mb-3 flex h-5 items-center justify-center">
          {error && <p className="text-sm font-semibold text-red-400">{errorMessage}</p>}
          {isLoading && <p className="animate-pulse text-sm text-emerald-400">Feldolgozás...</p>}
        </div>
      )}

      {/* Numerikus gombsor */}
      <div
        className={`mx-auto grid max-w-70 grid-cols-3 gap-3.5 transition-opacity duration-200 ${
          isLoading ? 'opacity-40' : 'opacity-100'
        }`}
      >
        {numericButtons.map((num) => (
          <button
            key={num}
            type="button"
            disabled={isLoading}
            onClick={() => handleKeyPress(num.toString())}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-700 text-xl font-bold text-white transition-colors hover:bg-slate-600 active:bg-slate-500 disabled:bg-slate-800"
          >
            {num}
          </button>
        ))}

        {/* Bal alsó gomb: Tizedesvessző (ha engedélyezett) VAGY Törlés */}
        {allowDecimal ? (
          <button
            type="button"
            disabled={isLoading || value.includes('.')}
            onClick={() => handleKeyPress('.')}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-700/70 text-2xl font-bold text-emerald-400 transition-colors hover:bg-slate-600 disabled:opacity-30"
          >
            ,
          </button>
        ) : (
          <button
            type="button"
            disabled={isLoading || !value}
            onClick={handleBackspace}
            title="Utolsó számjegy törlése"
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-700/50 hover:text-white disabled:opacity-30"
          >
            <Delete size={22} />
          </button>
        )}

        {/* Nulla gomb */}
        <button
          type="button"
          disabled={isLoading}
          onClick={() => handleKeyPress('0')}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-700 text-xl font-bold text-white transition-colors hover:bg-slate-600 active:bg-slate-500 disabled:bg-slate-800"
        >
          0
        </button>

        {/* Jobb alsó gomb: OK / Beküldés */}
        <button
          type="button"
          disabled={isLoading || value === '' || value === '.'}
          onClick={handleConfirm}
          title="Rögzítés"
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-500 active:scale-95 disabled:bg-slate-700 disabled:text-slate-500 disabled:shadow-none"
        >
          <Check size={26} strokeWidth={2.5} />
        </button>
      </div>

      {/* Opcionális Mégse gomb */}
      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="mt-5 text-sm font-medium text-slate-400 transition-colors hover:text-white"
        >
          Mégse
        </button>
      )}
    </div>
  );
}

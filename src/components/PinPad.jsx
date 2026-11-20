// src/components/PinPad.jsx
import React, { useState, useEffect } from 'react';

export default function PinPad({ onPinComplete, isLoading, error, errorMessage }) {
  const [pin, setPin] = useState('');

  // Ha a szülő komponenstől hiba érkezik vissza, töröljük a beírt kódot
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setPin(''), 1000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleKeyPress = (value) => {
    if (pin.length < 4 && !isLoading && !error) {
      const newPin = pin + value;
      setPin(newPin);
      
      // Ha megvan a 4 számjegy, azonnal küldjük vissza a szülőnek
      if (newPin.length === 4) {
        onPinComplete(newPin);
      }
    }
  };

  const handleBackspace = () => {
    if (!isLoading && !error) {
      setPin(pin.slice(0, -1));
    }
  };

  // Tömb a gombok generálásához 1-től 9-ig
  const numericButtons = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <div className="w-full max-w-sm bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-700 text-center relative overflow-hidden select-none">
      {/* Felülső loading csík */}
      {isLoading && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500 animate-pulse" />
      )}

      <h2 className="text-2xl font-bold mb-2">Belépés</h2>
      <p className="text-slate-400 text-sm mb-6">Kérjük, adja meg a 4 számjegyű PIN kódját</p>

      {/* LÁTHATÓ PIN számjegyek a pöttyök helyett */}
      <div className={`flex justify-center gap-4 mb-8 ${error ? 'animate-bounce' : ''}`}>
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center text-2xl font-bold transition-all duration-200 ${
              error
                ? 'bg-red-500/20 border-red-500 text-red-400'
                : isLoading
                  ? 'bg-slate-700/50 border-slate-600 text-slate-500 animate-pulse'
                  : pin[i]
                    ? 'border-emerald-400 bg-emerald-500/10 text-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.2)]'
                    : 'border-slate-600 bg-slate-700/30 text-transparent'
            }`}
          >
            {pin[i] || ''}
          </div>
        ))}
      </div>

      {/* Állapotjelző és hibaüzenet sáv */}
      <div className="h-6 mb-4 flex items-center justify-center">
        {error && <p className="text-red-400 text-sm font-semibold">{errorMessage}</p>}
        {isLoading && <p className="text-emerald-400 text-sm animate-pulse">Azonosítás...</p>}
      </div>

      {/* Numerikus gombok */}
      <div className={`grid grid-cols-3 gap-4 max-w-70 mx-auto transition-opacity duration-200 ${isLoading ? 'opacity-40' : 'opacity-100'}`}>
        {numericButtons.map((num) => (
          <button
            key={num}
            type="button"
            disabled={isLoading || error}
            onClick={() => handleKeyPress(num.toString())}
            className="w-16 h-16 rounded-full bg-slate-700 hover:bg-slate-600 active:bg-slate-500 disabled:bg-slate-800 text-xl font-bold flex items-center justify-center mx-auto transition-colors"
          >
            {num}
          </button>
        ))}
        
        {/* Törlés gomb */}
        <button
          type="button"
          disabled={isLoading || error}
          onClick={handleBackspace}
          className="w-16 h-16 rounded-full text-slate-400 hover:text-white disabled:text-slate-600 flex items-center justify-center mx-auto text-sm font-medium transition-colors"
        >
          Töröl
        </button>
        
        {/* Nulla gomb */}
        <button
          type="button"
          disabled={isLoading || error}
          onClick={() => handleKeyPress('0')}
          className="w-16 h-16 rounded-full bg-slate-700 hover:bg-slate-600 active:bg-slate-500 disabled:bg-slate-800 text-xl font-bold flex items-center justify-center mx-auto transition-colors"
        >
          0
        </button>
        
        {/* Üres hely kitöltő */}
        <div className="w-16 h-16" />
      </div>
    </div>
  );
}

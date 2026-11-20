// src/components/UserCard.jsx
import React from 'react';

export default function UserCard({ user, onLogout }) {
  return (
    <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg text-center border border-slate-200 select-none">
      {/* Sikeres ikon animált pulzálással */}
      <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold mb-4 shadow-inner">
        ✓
      </div>
      
      <h1 className="text-2xl font-bold text-slate-800 mb-1">
        Sikeres belépés!
      </h1>
      <p className="text-slate-500 text-sm mb-6">Üdvözöljük a rendszerben</p>
      
      {/* Vizuális kártya adatokkal */}
      <div className="bg-slate-50 p-5 rounded-xl text-left border border-slate-100 mb-6 shadow-sm">
        <div className="mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-0.5">
            Név
          </span>
          <p className="text-slate-800 font-bold text-lg">{user.nev}</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4 border-t border-slate-200/60 pt-3">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-0.5">
              Beosztás
            </span>
            <p className="text-slate-700 text-sm font-medium">{user.beosztas}</p>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-0.5">
              Azonosító (ID)
            </span>
            <p className="text-slate-700 text-sm font-mono bg-slate-200/50 px-2 py-0.5 rounded inline-block">
              #{user.id}
            </p>
          </div>
        </div>
      </div>

      {/* Kijelentkezés gomb */}
      <button
        onClick={onLogout}
        className="w-full py-3 bg-rose-500 text-white font-semibold rounded-xl hover:bg-rose-600 active:bg-rose-700 transition-colors shadow-md shadow-rose-100 active:scale-[0.99] transform"
      >
        Kijelentkezés
      </button>
    </div>
  );
}

// src/components/Munkaido.jsx
import React, { useState } from 'react';
import { useMunkarend } from '../hooks/useMunkarend'; // Beemeljük a különálló adatkezelőt

export default function Munkaido({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('munkarend');
  const [weekOffset, setWeekOffset] = useState(0);

  // Meghívjuk a kiszervezett adatbázis-kezelő fájlunkat
  const { kategoriaAdatok, isLoading, error } = useMunkarend(weekOffset);

  const menuItems = [
    { id: 'munkarend', label: '📅 Munkarend' },
    { id: 'szabadsag', label: '🏖️ Szabadság' },
    { id: 'jelenleti', label: '📝 Jelenléti' }
  ];

  // --- AUTOMATIKUS DÁTUMGENERÁLÁS (Hétfőtől Vasárnapig) ---
  const JelenlegiHetNapjai = () => {
    const napok = [];
    const most = new Date();
    most.setDate(most.getDate() + (weekOffset * 7));
    const maiNapIndex = most.getDay();
    const hetfoiEltolas = most.getDate() - maiNapIndex + (maiNapIndex === 0 ? -6 : 1);
    const hetfo = new Date(most.setDate(hetfoiEltolas));
    const napNevek = ['Hétfő', 'Kedd', 'Szerda', 'Csütörtök', 'Péntek', 'Szombat', 'Vasárnap'];

    for (let i = 0; i < 7; i++) {
      const aktualisNap = new Date(hetfo);
      aktualisNap.setDate(hetfo.getDate() + i);
      const ev = aktualisNap.getFullYear();
      const honap = String(aktualisNap.getMonth() + 1).padStart(2, '0');
      const nap = String(aktualisNap.getDate()).padStart(2, '0');
      
      napok.push({
        datum: `${ev}.${honap}.${nap}.`,
        napNeve: napNevek[i]
      });
    }
    return napok;
  };

  const napokFejlec = JelenlegiHetNapjai();

  return (
    <div className="min-h-screen bg-slate-100 w-full flex flex-col font-sans select-none">
      
      {/* FEJLÉC */}
      <header className="bg-slate-900 text-white px-6 py-6 text-center border-b border-slate-800 shadow-md">
        <h1 className="text-2xl font-bold tracking-wide text-emerald-400">{user.nev}</h1>
        <p className="text-slate-400 text-sm font-medium mt-1 uppercase tracking-widest">{user.beosztas}</p>
      </header>

      {/* NAVIGÁCIÓS SOR */}
      <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10 overflow-x-auto">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-4 min-w-[360px]">
          <div className="flex space-x-1 py-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                  activeTab === item.id ? 'bg-slate-900 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button onClick={onLogout} className="px-4 py-2.5 my-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm transition-colors">
            🚪 Kilépés
          </button>
        </div>
      </nav>

      {/* TARTALOM TERÜLET */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
        
        {activeTab === 'munkarend' && (
          <div className="space-y-4">
            
            {/* HETEK KÖZÖTTI NAVIGÁCIÓS PANEL */}
            <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
              <button 
                onClick={() => setWeekOffset(weekOffset - 1)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition-colors"
              >
                ◀ Előző hét
              </button>
              
              <div className="text-center">
                <span className="text-xs md:text-sm font-bold text-slate-800 bg-slate-100 px-4 py-2 rounded-full font-mono">
                  {napokFejlec[0]?.datum} – {napokFejlec[6]?.datum}
                </span>
                {weekOffset !== 0 && (
                  <button 
                    onClick={() => setWeekOffset(0)}
                    className="block text-xs text-emerald-500 hover:text-emerald-600 font-semibold mx-auto mt-2 underline"
                  >
                    Vissza az aktuális hétre
                  </button>
                )}
              </div>

              <button 
                onClick={() => setWeekOffset(weekOffset + 1)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition-colors"
              >
                Következő hét ▶
              </button>
            </div>

            {/* ADATBÁZIS ÁLLAPOTOK JELZÉSE (Loading & Error) */}
            {isLoading && (
              <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-slate-500 text-sm font-medium animate-pulse">Adatok szinkronizálása az adatbázissal...</p>
              </div>
            )}

            {error && (
              <div className="p-6 text-center bg-red-50 border border-red-200 rounded-2xl text-red-800">
                ⚠️ Hiba történt az adatbázis kapcsolatban: <span className="font-semibold">{error}</span>
              </div>
            )}

            {/* ASZTALI MÁTRIX TÁBLÁZAT (Csak ha van kész adat és nem tölt épp) */}
            {!isLoading && !error && kategoriaAdatok.length > 0 && (
              <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-slate-900 text-slate-300 border-b border-slate-700 text-xs font-mono">
                        <th className="px-6 py-4 border-r border-slate-700 min-w-[200px]">Kategória / Dolgozók</th>
                        {napokFejlec.map((nap, i) => (
                          <th key={i} className="px-2 py-4 text-center border-r border-slate-700 last:border-r-0">
                            {nap.datum}
                          </th>
                        ))}
                      </tr>
                      <tr className="bg-slate-50 text-slate-400 border-b border-slate-200 text-xs uppercase tracking-wider font-bold">
                        <th className="px-6 py-3 border-r border-slate-200">—</th>
                        {napokFejlec.map((nap, i) => (
                          <th key={i} className="px-2 py-3 text-center border-r border-slate-200 last:border-r-0 text-slate-700">
                            {nap.napNeve}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    
                    <tbody>
                      {kategoriaAdatok.map((kat, katIdx) => (
                        <React.Fragment key={katIdx}>
                          <tr className={`${kat.bgColor || 'bg-slate-100 text-slate-800'} font-bold border-y text-xs uppercase tracking-wider`}>
                            <td colSpan={1 + napokFejlec.length} className="px-6 py-3">
                              📁 {kat.kategoriaNev}
                            </td>
                          </tr>
                          
                          {kat.dolgozok?.map((dolgozo, dolgozoIdx) => (
                            <tr key={dolgozoIdx} className="hover:bg-slate-50/50 transition-colors border-b border-slate-100 last:border-b-0">
                              <td className="px-6 py-4 font-bold text-slate-800 border-r border-slate-100">
                                {dolgozo.nev}
                              </td>
                              {dolgozo.beosztasok?.map((idopont, idoSorIdx) => (
                                <td key={idoSorIdx} className="px-2 py-3 text-center border-r border-slate-100 last:border-r-0">
                                  <span className={`inline-block font-mono text-xs font-bold px-2 py-1.5 rounded-lg w-full max-w-[110px] ${
                                    idopont === 'Szabad' 
                                      ? 'bg-slate-100 text-slate-400 font-normal border border-slate-200/40' 
                                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm'
                                  }`}>
                                    {idopont}
                                  </span>
                                </td>
                              ))}
                            </tr>
                          ))}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Üres adatbázis esetére biztonsági figyelmeztetés */}
            {!isLoading && !error && kategoriaAdatok.length === 0 && (
              <div className="p-8 text-center bg-white border border-slate-200 rounded-2xl text-slate-400 italic">
                Nincsenek rögzített munkarend adatok erre a hétre az adatbázisban.
              </div>
            )}

            {/* Mobil jelzés */}
            <div className="block md:hidden bg-amber-50 border border-amber-200 p-6 rounded-2xl text-center text-amber-800">
              📱 Mobil nézet érzékelve. Itt a <span className="font-mono font-bold">Pocket_munkarend.jsx</span> fog futni.
            </div>

          </div>
        )}

        {/* Egyéb fülek alap felületei */}
        {activeTab === 'szabadsag' && <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">Szabadság...</div>}
        {activeTab === 'jelenleti' && <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">Jelenléti...</div>}
      </main>
    </div>
  );
}
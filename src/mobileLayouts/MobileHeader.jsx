import React, { useState, useEffect } from 'react';
import { LogOut } from 'lucide-react';
import PushBellButton from '../components/PushBellButton';
import { parseWorkerRole } from '../utils/workerUtils';

export default function MobileHeader({ session, onLogout }) {
  const user = session?.user || {};

  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    const updateDate = () => {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const dayName = now.toLocaleDateString('hu-HU', { weekday: 'long' });
      setCurrentDate(`${year}.${month}.${day}, ${dayName}`);
    };

    updateDate();
    const timer = setInterval(updateDate, 60000);
    return () => clearInterval(timer);
  }, []);

  const { displayRole: cleanRole } = parseWorkerRole(user);

  return (
    <header className="grid shrink-0 grid-cols-[1fr_auto_auto] items-center gap-2 border-b border-gray-200 bg-white px-3 py-2.5 shadow-xs">
      <div className="min-w-0">
        <h1 className="truncate text-sm font-bold leading-tight text-gray-800">
          {user.nev}
        </h1>
        <p className="truncate text-[11px] font-medium text-gray-500">
          {cleanRole}
        </p>
      </div>

      <div className="text-center">
        <span className="inline-block whitespace-nowrap rounded-lg border border-slate-200/80 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700">
          {currentDate}
        </span>
      </div>

      {/* Jobb oldal: Feliratkozás csengő + Kilépés */}
      <div className="flex items-center gap-0.5 justify-self-end">
        <PushBellButton session={session} compact={true} />
        <button
          onClick={onLogout}
          title="Kijelentkezés"
          className="rounded-lg p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}

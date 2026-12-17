import React, { useState, useEffect } from 'react';
import { LogOut, Calendar } from 'lucide-react';
import PushBellButton from '../components/PushBellButton';

export default function AdminHeader({ session, onNavigate, onLogout }) {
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

  return (
    <header className="grid grid-cols-3 items-center border-b border-gray-200 bg-white px-6 py-3.5 shadow-sm print:hidden">
      <div className="justify-self-start">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-bold text-gray-800">{user.nev}</h1>
          <span className="rounded-md border border-blue-100 bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-600">
            Admin
          </span>
        </div>
        <p className="text-xs capitalize text-gray-500">{user.beosztas}</p>
      </div>

      <div className="justify-self-center text-center">
        <span className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-1.5 text-sm font-semibold text-slate-700">
          {currentDate}
        </span>
      </div>

      <div className="flex items-center gap-1.5 justify-self-end">
        <PushBellButton session={session} />
        <button
          onClick={() => onNavigate('schedule')}
          title="Beosztás"
          className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        >
          <Calendar size={20} />
        </button>
        <div className="mx-1 h-5 w-px bg-gray-200" />
        <button
          onClick={onLogout}
          title="Kijelentkezés"
          className="rounded-xl p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
}

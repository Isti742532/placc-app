import React from 'react';
import { LogOut } from 'lucide-react';

export default function ChatHeader({ user, onLogout }) {
  return (
    <header className="flex items-center justify-between border-b bg-white px-6 py-4 shadow-sm">
      <div>
        <h1 className="text-lg font-bold text-gray-800">{user.nev}</h1>
        <p className="text-xs text-gray-500 capitalize">{user.beosztas}</p>
      </div>
      <button onClick={onLogout} className="rounded-xl p-2 text-gray-400 hover:bg-gray-100 hover:text-red-600 transition">
        <LogOut size={20} />
      </button>
    </header>
  );
}

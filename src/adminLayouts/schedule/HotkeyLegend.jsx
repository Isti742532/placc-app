import React from 'react';
import { Keyboard } from 'lucide-react';
import { MUSZAKOK } from '../../constants/muszakok';

export default function HotkeyLegend() {
  return (
    <div className="mb-3 flex shrink-0 flex-wrap items-center gap-1.5 rounded-xl border border-gray-200/80 bg-white px-3 py-2 text-[11px] text-gray-600">
      <span className="mr-1 flex items-center gap-1 font-bold text-gray-700">
        <Keyboard size={14} className="text-blue-600" />
        Gyorsbillentyűk (egér a cella fölött):
      </span>
      {MUSZAKOK.map((m) => (
        <span
          key={m.id}
          className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-medium ${m.szinKod}`}
        >
          <kbd className="rounded bg-white/80 px-1 font-mono text-[10px] font-bold uppercase text-gray-800 shadow-2xs">
            {m.hotkey}
          </kbd>
          <span>{m.megnevezes}</span>
        </span>
      ))}
    </div>
  );
}

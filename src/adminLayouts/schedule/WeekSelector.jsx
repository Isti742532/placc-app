// src/adminLayouts/schedule/WeekSelector.jsx
import React from 'react';
import { Calendar } from 'lucide-react';

export default function WeekSelector({ weeks, selectedWeek, onSelectWeek }) {
  return (
    <div className="mb-3 flex shrink-0 gap-2 overflow-x-auto pb-1">
      {weeks.map((week) => {
        const isSelected = selectedWeek?.het === week.het;
        return (
          <button
            key={week.het}
            onClick={() => onSelectWeek(week)}
            className={`flex flex-col items-start rounded-xl border px-3.5 py-2 text-left transition ${
              isSelected
                ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                : 'border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50/40'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <Calendar size={13} />
              <span>{week.het}. hét</span>
              {week.isCurrentWeek && (
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  Aktuális
                </span>
              )}
            </div>
            <span className={`mt-0.5 text-[11px] ${isSelected ? 'text-blue-100' : 'text-gray-400'}`}>
              Hétfő: {week.mondayFormatted}
            </span>
          </button>
        );
      })}
    </div>
  );
}

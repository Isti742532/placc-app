import React from 'react';
import { ChevronLeft, ChevronRight, Save, Wand2 } from 'lucide-react';

export default function ScheduleToolbar({
  monthLabel,
  onPrevMonth,
  onNextMonth,
  onResetMonth,
  onAutoGenerate,
  onSave,
  saving,
  hasChanges,
  disabled,
}) {
  return (
    <div className="mb-3 flex shrink-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
      {/* Hónap léptető */}
      <div className="flex items-center gap-2">
        <div className="flex items-center rounded-xl border border-gray-200 bg-white p-1 shadow-xs">
          <button
            onClick={onPrevMonth}
            title="Előző hónap"
            className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="min-w-36 px-3 text-center text-sm font-bold capitalize text-gray-800">
            {monthLabel}
          </span>
          <button
            onClick={onNextMonth}
            title="Következő hónap"
            className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <button
          onClick={onResetMonth}
          className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100"
        >
          Ma
        </button>
      </div>

      {/* Műveleti gombok */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onAutoGenerate}
          disabled={disabled}
          className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
        >
          <Wand2 size={15} />
          <span>Automata generálás</span>
        </button>

        <button
          onClick={onSave}
          disabled={saving || !hasChanges}
          className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm transition ${
            hasChanges
              ? 'bg-blue-600 shadow-blue-500/20 hover:bg-blue-700'
              : 'cursor-not-allowed bg-gray-300 text-gray-500 shadow-none'
          }`}
        >
          <Save size={16} />
          <span>{saving ? 'Mentés...' : 'Beosztás mentése'}</span>
        </button>
      </div>
    </div>
  );
}

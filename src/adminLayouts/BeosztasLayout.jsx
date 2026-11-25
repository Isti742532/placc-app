// src/adminLayouts/BeosztasLayout.jsx
import React, { useState, useEffect } from 'react';
import { useDatum } from '../hooks/useCurrentWeek';
import { useWorkers } from '../hooks/useWorkers';
import { useSchedule } from '../hooks/useSchedule';
import { MUSZAKOK } from '../constants/muszakok';
import { CheckCircle2, AlertCircle } from 'lucide-react';

// A 4 alkomponens importálása (ellenőrizd a pontos elérési utakat!)
import ScheduleToolbar from './schedule/ScheduleToolbar';
import WeekSelector from './schedule/WeekSelector';
import HotkeyLegend from './schedule/HotkeyLegend';
import ScheduleTable from './schedule/ScheduleTable';

export default function BeosztasLayout({ session }) {
  const { monthLabel, weeks, currentWeekNumber, nextMonth, prevMonth, resetMonth } = useDatum();
  const { workers, loading: workersLoading } = useWorkers(session);
  const [selectedWeek, setSelectedWeek] = useState(null);

  // Eltároljuk, melyik cella felett áll az egér: { workerId, dayIndex }
  const [hoveredCell, setHoveredCell] = useState(null);

  useEffect(() => {
    if (weeks.length > 0) {
      const foundCurrent = weeks.find((w) => w.het === currentWeekNumber);
      setSelectedWeek(foundCurrent || weeks[0]);
    }
  }, [weeks, currentWeekNumber]);

  const {
  scheduleMap,
  monthlySchedules,
  monthlyHoursMap, // <-- ÚJ
  loading: scheduleLoading,
  saving,
  hasChanges,
  statusMessage,
  toggleDayShift,
  setDayShift,
  saveSchedule,
  runAutoGenerate,
} = useSchedule(session, selectedWeek, workers, weeks); // <-- weeks átadása!


  const isLoading = workersLoading || scheduleLoading;

  // Billentyűzetfigyelő az egér alatti cella szerkesztéséhez
  useEffect(() => {
  const handleKeyDown = (e) => {
    if (!hoveredCell || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    // Backspace vagy Delete lenyomására azonnal '00' (Pihenő) lesz
    if ((e.key === 'Backspace' || e.key === 'Delete') && setDayShift) {
      e.preventDefault();
      setDayShift(hoveredCell.workerId, hoveredCell.dayIndex, '00');
      return;
    }

    const pressedKey = e.key.toLowerCase();
    const matchedShift = MUSZAKOK.find(
      (m) => m.hotkey && m.hotkey.toLowerCase() === pressedKey
    );

    if (matchedShift && setDayShift) {
      e.preventDefault();
      setDayShift(hoveredCell.workerId, hoveredCell.dayIndex, matchedShift.id);
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, [hoveredCell, setDayShift]);


  return (
    <div className="flex min-h-0 flex-1 flex-col bg-slate-50 p-4 sm:p-6">
      <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col">
        {/* 1. Felső vezérlősáv */}
        <ScheduleToolbar
          monthLabel={monthLabel}
          onPrevMonth={prevMonth}
          onNextMonth={nextMonth}
          onResetMonth={resetMonth}
          onAutoGenerate={runAutoGenerate}
          onSave={saveSchedule}
          saving={saving}
          hasChanges={hasChanges}
          disabled={isLoading || saving}
        />

        {/* 2. Hétválasztó fülek */}
        <WeekSelector
          weeks={weeks}
          selectedWeek={selectedWeek}
          onSelectWeek={setSelectedWeek}
        />

        {/* 3. Gyorsbillentyű jelmagyarázat */}
        <HotkeyLegend />

        {/* Állapotüzenet */}
        {statusMessage.text && (
          <div
            className={`mb-3 flex shrink-0 items-center gap-2 rounded-xl border p-3 text-sm font-medium ${
              statusMessage.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-600'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {statusMessage.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* 4. Görgethető Beosztás Táblázat */}
        <ScheduleTable
          loading={isLoading}
          workers={workers}
          selectedWeek={selectedWeek}
          scheduleMap={scheduleMap}
          monthlyHoursMap={monthlyHoursMap}
          hoveredCell={hoveredCell}
          onHoverCell={setHoveredCell}
          onToggleShift={toggleDayShift}
        />
      </div>
    </div>
  );
}

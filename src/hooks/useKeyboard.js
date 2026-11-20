// src/hooks/useKeyboard.js
import { useEffect } from 'react';
import { MUSZAKOK } from '../constants/muszakok';

export function useKeyboard(hoveredCell, onSelectShift) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ha nincs cella fölött az egér, vagy éppen egy input/select mezőbe írunk, ne fusson le
      if (!hoveredCell) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const pressedKey = e.key.toLowerCase();
      const matchedShift = MUSZAKOK.find((m) => m.hotkey === pressedKey);

      if (matchedShift) {
        e.preventDefault();
        onSelectShift(hoveredCell.workerId, hoveredCell.dayIndex, matchedShift.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hoveredCell, onSelectShift]);
}

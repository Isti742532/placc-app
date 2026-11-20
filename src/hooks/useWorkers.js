import { useState, useEffect, useMemo } from 'react';
import { apiRequest } from '../api/client';

// Jól látható háttérszínek a számozott csapatoknak
const GROUP_THEMES = [
  { row: 'bg-blue-100/75 hover:bg-blue-100 border-l-4 border-l-blue-500', avatar: 'bg-blue-200 text-blue-800' },
  { row: 'bg-emerald-100/75 hover:bg-emerald-100 border-l-4 border-l-emerald-500', avatar: 'bg-emerald-200 text-emerald-800' },
  { row: 'bg-purple-100/75 hover:bg-purple-100 border-l-4 border-l-purple-500', avatar: 'bg-purple-200 text-purple-800' },
  { row: 'bg-cyan-100/75 hover:bg-cyan-100 border-l-4 border-l-cyan-500', avatar: 'bg-cyan-200 text-cyan-800' },
  { row: 'bg-amber-100/75 hover:bg-amber-100 border-l-4 border-l-amber-500', avatar: 'bg-amber-200 text-amber-800' },
];

// Kiemelt színek a raktárosoknak és futároknak
const ROLE_THEMES = {
  raktar: { row: 'bg-red-100/75 hover:bg-red-100 border-l-4 border-l-red-500', avatar: 'bg-red-200 text-red-800' },
  futar: { row: 'bg-orange-100/75 hover:bg-orange-100 border-l-4 border-l-orange-500', avatar: 'bg-orange-200 text-orange-800' },
};

const DEFAULT_THEME = {
  row: 'bg-white hover:bg-slate-50 border-l-4 border-l-slate-200',
  avatar: 'bg-slate-200 text-slate-700',
};

export const useWorkers = (session) => {
  const [rawWorkers, setRawWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Szűrők
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');

  // Modális ablak állapotai
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);

  const fetchWorkers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('dolgozok.php', null, session?.pin, 'GET');
      setRawWorkers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Nem sikerült betölteni a dolgozókat.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  const processedWorkers = useMemo(() => {
    const seenGroups = new Map();
    let colorIndex = 0;

    return rawWorkers.map((worker) => {
      const rawRole = (worker.beosztas || '').trim();
      const match = rawRole.match(/^(\d+)\s*,\s*(.+)$/);

      let groupCode = null;
      let displayRole = rawRole;
      let isDagasztó = false;
      let theme = DEFAULT_THEME;

      if (match) {
        groupCode = match[1];
        displayRole = match[2].trim();

        if (!seenGroups.has(groupCode)) {
          seenGroups.set(groupCode, colorIndex % GROUP_THEMES.length);
          colorIndex++;
          isDagasztó = true;
        }
      }

      // Szín kiválasztása beosztás név vagy csoportszám alapján
      const lowerRole = displayRole.toLowerCase();
      if (lowerRole.includes('raktár') || lowerRole.includes('raktar')) {
        theme = ROLE_THEMES.raktar;
      } else if (lowerRole.includes('futár') || lowerRole.includes('futar') || lowerRole.includes('sofőr')) {
        theme = ROLE_THEMES.futar;
      } else if (groupCode !== null) {
        theme = GROUP_THEMES[seenGroups.get(groupCode)];
      }

      return {
        ...worker,
        groupCode,
        displayRole,
        isDagasztó,
        theme,
      };
    });
  }, [rawWorkers]);

  const roles = useMemo(() => {
    const unique = new Set(processedWorkers.map((w) => w.displayRole).filter(Boolean));
    return Array.from(unique);
  }, [processedWorkers]);

  const filteredWorkers = useMemo(() => {
    return processedWorkers.filter((w) => {
      const matchesName = w.nev.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = selectedRole === 'all' || w.displayRole === selectedRole;
      return matchesName && matchesRole;
    });
  }, [processedWorkers, searchQuery, selectedRole]);

  const openModal = (worker = null) => {
    setEditingWorker(worker);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingWorker(null);
    setIsModalOpen(false);
  };

  const saveWorker = async (formData) => {
    setSaving(true);
    setError('');
    try {
      // Ha szerkesztésnél volt előtte csoportszám (pl. "11"), megtartjuk a mentéskor
      const finalRole = editingWorker?.groupCode 
        ? `${editingWorker.groupCode}, ${formData.role}` 
        : formData.role;

      if (editingWorker) {
        await apiRequest(
          'dolgozok.php',
          { id: editingWorker.id, name: formData.name, role: finalRole, pin: formData.pin },
          session?.pin,
          'PUT'
        );
      } else {
        await apiRequest(
          'dolgozok.php',
          { name: formData.name, role: finalRole, pin: formData.pin },
          session?.pin,
          'POST'
        );
      }
      await fetchWorkers();
      closeModal();
    } catch (err) {
      setError(err.message || 'Hiba a mentés során.');
    } finally {
      setSaving(false);
    }
  };


  const deleteWorker = async (id, name) => {
    if (!window.confirm(`Biztosan törölni szeretnéd ${name} dolgozót?`)) return;
    setError('');
    try {
      await apiRequest('dolgozok.php', { id }, session?.pin, 'DELETE');
      setRawWorkers((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      setError(err.message || 'Hiba a törlés során.');
    }
  };

  return {
    workers: filteredWorkers,
    totalCount: rawWorkers.length,
    roles,
    loading,
    saving,
    error,
    searchQuery,
    setSearchQuery,
    selectedRole,
    setSelectedRole,
    isModalOpen,
    editingWorker,
    openModal,
    closeModal,
    saveWorker,
    deleteWorker,
    refreshWorkers: fetchWorkers,
  };
};

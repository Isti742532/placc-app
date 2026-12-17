// src/components/TargetSelector.jsx
import React from 'react';
import { Users, User, Shield } from 'lucide-react';

export default function TargetSelector({ targets, selected, onChange }) {
  const handleSelectChange = (e) => {
    const val = e.target.value;
    if (val === 'all') {
      onChange({ mode: 'all', values: [], label: 'Mindenkinek' });
    } else if (val === 'admin') {
      onChange({ mode: 'admin', values: [], label: 'Adminoknak' });
    } else if (val.startsWith('group:')) {
      const key = val.replace('group:', '');
      const found = targets.groups?.find((g) => g.key === key);
      const cleanLabel = found ? found.label.replace(/^[^\w\sÁÉÍÓÖŐÚÜŰáéíóöőúüű]+\s*/, '') : key;
      onChange({ mode: 'group', values: [key], label: cleanLabel });
    } else if (val.startsWith('id:')) {
      const id = Number(val.replace('id:', ''));
      const worker = targets.dolgozok?.find((d) => Number(d.id) === id);
      onChange({ mode: 'ids', values: [id], label: worker ? worker.nev : 'Egyéni' });
    }
  };

  const currentValue =
    selected.mode === 'all'
      ? 'all'
      : selected.mode === 'admin'
        ? 'admin'
        : selected.mode === 'group'
          ? `group:${selected.values[0]}`
          : `id:${selected.values[0]}`;

  return (
    <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-100 px-4 py-2.5 text-sm">
      <span className="flex items-center gap-1 font-medium text-slate-600">
        {selected.mode === 'ids' ? (
          <User size={16} />
        ) : selected.mode === 'admin' ? (
          <Shield size={16} />
        ) : (
          <Users size={16} />
        )}
        Címzett:
      </span>
      <select
        value={currentValue}
        onChange={handleSelectChange}
        className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
      >
        <option value="all">📢 Mindenkinek (Közös)</option>
        <option value="admin">🛡️ Csak Adminoknak</option>

        {targets.groups?.length > 0 && (
          <optgroup label="Csoportok">
            {targets.groups.map((g) => (
              <option key={g.key} value={`group:${g.key}`}>
                {g.label}
              </option>
            ))}
          </optgroup>
        )}

        {targets.dolgozok?.length > 0 && (
          <optgroup label="Egyéni üzenet dolgozónak">
            {targets.dolgozok.map((d) => (
              <option key={d.id} value={`id:${d.id}`}>
                👤 {d.nev} ({d.beosztas})
              </option>
            ))}
          </optgroup>
        )}
      </select>
    </div>
  );
}

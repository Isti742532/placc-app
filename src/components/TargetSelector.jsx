import React from 'react';
import { Users, User, Shield } from 'lucide-react';

export default function TargetSelector({ targets, selected, onChange }) {
  const handleSelectChange = (e) => {
    const val = e.target.value;
    if (val === 'all') {
      onChange({ mode: 'all', values: [], label: 'Mindenkinek' });
    } else if (val === 'admin') {
      onChange({ mode: 'admin', values: [], label: 'Adminoknak' });
    } else if (val.startsWith('role:')) {
      const role = val.replace('role:', '');
      onChange({ mode: 'beosztas', values: [role], label: `Csoport: ${role}` });
    } else if (val.startsWith('id:')) {
      const id = Number(val.replace('id:', ''));
      const worker = targets.dolgozok.find((d) => Number(d.id) === id);
      onChange({ mode: 'ids', values: [id], label: worker ? worker.nev : 'Egyéni' });
    }
  };

  // Aktualis ertek visszafejtese a select mezohoz
  const currentValue = 
    selected.mode === 'all' ? 'all' :
    selected.mode === 'admin' ? 'admin' :
    selected.mode === 'beosztas' ? `role:${selected.values[0]}` :
    `id:${selected.values[0]}`;

  return (
    <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center gap-2 text-sm">
      <span className="text-slate-500 font-medium flex items-center gap-1">
        {selected.mode === 'ids' ? <User size={16} /> : selected.mode === 'admin' ? <Shield size={16} /> : <Users size={16} />}
        Címzett:
      </span>
      <select
        value={currentValue}
        onChange={handleSelectChange}
        className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-1.5 font-medium text-slate-700 focus:outline-none focus:border-blue-500"
      >
        <option value="all">📢 Mindenkinek (Közös)</option>
        <option value="admin">🛡️ Csak Adminoknak</option>
        
        {targets.beosztasok.length > 0 && (
          <optgroup label="Csoportok (Beosztás szerint)">
            {targets.beosztasok.map((b) => (
              <option key={b} value={`role:${b}`}>👥 {b}</option>
            ))}
          </optgroup>
        )}

        {targets.dolgozok.length > 0 && (
          <optgroup label="Egyéni üzenet dolgozónak">
            {targets.dolgozok.map((d) => (
              <option key={d.id} value={`id:${d.id}`}>👤 {d.nev} ({d.beosztas})</option>
            ))}
          </optgroup>
        )}
      </select>
    </div>
  );
}

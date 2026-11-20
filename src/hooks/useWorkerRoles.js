// src/hooks/useWorkerRoles.js
import { useMemo } from 'react';

function parseAssignment(worker) {
  const raw = String(worker.beosztas || '').trim().toLowerCase();
  const [teamPart, rolePart] = raw.split(',').map((s) => s.trim());

  return {
    team: teamPart || '',
    role: rolePart || (worker.isDagasztó ? 'dagasztó' : ''),
  };
}

export const useWorkerRoles = (workers = []) => {
  const roleGroups = useMemo(() => {
    const groups = [
      { roleId: 'muszakvezeto', label: 'Műszakvezető', department: 'pek', match: ['műszakvezető', 'muszakvezeto'], tagok: [] },
      { roleId: 'dagaszto', label: 'Dagasztó', department: 'pek', match: ['dagasztó', 'dagaszto'], tagok: [] },
      { roleId: 'kemences', label: 'Kemencés', department: 'pek', match: ['kemencés', 'kemences'], tagok: [] },
      { roleId: 'tablas', label: 'Táblás', department: 'pek', match: ['táblás', 'tablas'], tagok: [] },
      { roleId: 'raktaros', label: 'Raktáros', department: 'raktar', match: [], tagok: [] },
      { roleId: 'futar', label: 'Futár', department: 'futar', match: [], tagok: [] },
      { roleId: 'iroda', label: 'Iroda', department: 'iroda', match: [], tagok: [] },
      { roleId: 'egyeb', label: 'Egyéb', department: 'egyeb', match: [], tagok: [] },
    ];

    workers.forEach((worker) => {
      const { team, role } = parseAssignment(worker);
      const enrichedWorker = { ...worker, team, role };

      if (team === '11' || team === '12') {
        const bakerGroup =
          groups.find((g) => g.department === 'pek' && g.match.includes(role)) ||
          groups.find((g) => g.roleId === 'tablas');
        bakerGroup.tagok.push(enrichedWorker);
      } else if (team === '3') {
        groups.find((g) => g.roleId === 'raktaros').tagok.push(enrichedWorker);
      } else if (team === '4') {
        groups.find((g) => g.roleId === 'futar').tagok.push(enrichedWorker);
      } else if (team === '6') {
        groups.find((g) => g.roleId === 'iroda').tagok.push(enrichedWorker);
      } else {
        groups.find((g) => g.roleId === 'egyeb').tagok.push(enrichedWorker);
      }
    });

    groups.forEach((group) => {
      group.tagok.sort((a, b) => Number(a.id) - Number(b.id));
    });

    return groups;
  }, [workers]);

  return { roleGroups };
};

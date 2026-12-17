// src/utils/workerUtils.js

/**
 * Egységesen feldolgozza a dolgozó nyers beosztás mezőjét (pl. "11, Pék:Simkó" vagy "admin")
 */
export function parseWorkerRole(workerOrRole) {
  const raw = typeof workerOrRole === 'string'
    ? workerOrRole.trim()
    : String(workerOrRole?.beosztas || '').trim();

  const match = raw.match(/^(\d+)\s*,\s*(.+)$/);

  const teamCode = match ? match[1].trim() : '';
  const displayRole = match ? match[2].trim() : raw;
  const lowerRole = displayRole.toLowerCase();

  const isAdmin = lowerRole === 'admin';
  const isBaker = teamCode === '11' || teamCode === '12' || lowerRole.includes('pék') || lowerRole.includes('pek');
  const isRaktaros = teamCode === '3' || lowerRole.includes('raktár') || lowerRole.includes('raktar');
  const isFutar = teamCode === '4' || teamCode === '04' || lowerRole.includes('futár') || lowerRole.includes('futar') || lowerRole.includes('sofőr');
  const isIroda = teamCode === '6' || teamCode === '06' || lowerRole.includes('iroda');
  const isShiftLeader = lowerRole.includes('műszakvezető') || lowerRole.includes('muszakvezeto');

  return {
    raw,
    teamCode,
    displayRole,
    lowerRole,
    isAdmin,
    isBaker,
    isRaktaros,
    isFutar,
    isIroda,
    isShiftLeader,
  };
}

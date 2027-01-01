import api from '../../../api/axios';

// ─── Helpers ──────────────────────────────────────────────────────────────────
export 
function calcContainerDisplay(units, containerType, unitsPerContainer) {
  if (!containerType || !unitsPerContainer || !units) return null;
  const count = parseFloat(units) / unitsPerContainer;
  if (count <= 0) return null;
  const label = containerType.charAt(0).toUpperCase() + containerType.slice(1);
  return `${Number.isInteger(count) ? count : count.toFixed(2)} ${label}${count !== 1 ? 's' : ''}`;
}

export function unitLabel(p) {
  if (p.unitType === 'ml')    return `${p.unitSize ?? '?'}ml`;
  if (p.unitType === 'gram')  return `${p.unitSize ?? '?'}g`;
  return 'piece';
}

export function calcLitres(units, unitType, unitSize) {
  if (unitType !== 'ml' || !unitSize || !units) return null;
  const L = (parseFloat(units) * unitSize) / 1000;
  return L > 0 ? L : null;
}

export function formatLitres(L) {
  if (!L) return null;
  return `${parseFloat(L.toFixed(2))} L`;
}

export function calcKg(units, unitType, unitSize) {
  if (unitType !== 'gram' || !unitSize || !units) return null;
  const kg = (parseFloat(units) * unitSize) / 1000;
  return kg > 0 ? kg : null;
}

export function formatKg(kg) {
  if (!kg) return null;
  return `${parseFloat(kg.toFixed(2))} kg`;
}

// ─── Main component ───────────────────────────────────────────────────────────
export 
async function fetchBalance(salespersonId, date) {
  const r = await api.get(`/salesperson-balance/${salespersonId}?date=${date}`);
  const b = r.data.data;
  return {
    opening:    Number(b?.openingBalance ?? 0),
    stockGiven: Number(b?.stockGiven ?? 0),
    paid:       Number(b?.amountPaid ?? 0),
    closing:    Number(b?.closingBalance ?? 0),
  };
}

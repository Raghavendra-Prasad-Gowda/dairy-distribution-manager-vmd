// ─── Item-level crates/litres, computed once when the statement loads ─────────
// Crates: quantity ÷ unitsPerContainer, kept at full precision here (not
// floored/rounded) so summing across items/days never drifts — matches the
// same "keep precision, only round at render" convention Stock Entry uses.
// Litres: only 'ml' products count (quantity × ml ÷ 1000); gram-measured
// items (ghee, butter etc.) don't contribute litres.
export function withComputedFields(items) {
  return (items ?? []).map((item) => {
    const crates = item.unitsPerContainer > 0 ? item.quantity / item.unitsPerContainer : 0;
    const litres = item.unitType === 'ml' && item.unitSize > 0 ? (item.quantity * item.unitSize) / 1000 : 0;
    return { ...item, crates, litres };
  });
}

export function formatLitres(litres) {
  return `${litres.toLocaleString('en-IN', { maximumFractionDigits: 1 })} L`;
}

// Whole crate counts render plain; a partial crate shows to 2 decimal places
// — the salesman-facing precision level, same as Stock Entry's own display.
export function formatCrates(crates) {
  return Number.isInteger(crates) ? String(crates) : crates.toFixed(2);
}

// Whole crate counts render plain; a partial crate shows to 2 decimal
// places — the same precision level as every other crate figure in the app.
export function formatCrates(crates) {
  return Number.isInteger(crates) ? String(crates) : crates.toFixed(2);
}

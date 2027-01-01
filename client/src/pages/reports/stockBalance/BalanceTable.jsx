import BalanceFooter from './BalanceFooter';
import BalanceHead from './BalanceHead';
import BalanceRows from './BalanceRows';

export default function BalanceTable({
  visibleProducts,
  categoryGroups,
  spRows,
  visibleColTotals,
  grandTotals,
  remBg,
  remColor,
  crateData,
}) {
  return (
    <table
      className="text-sm border-separate border-spacing-0"
      style={{ minWidth: `${160 + visibleProducts.length * 68 + 64 + 64}px` }}
    >
      {/* Two-row header: category row + product name row */}
      <BalanceHead categoryGroups={categoryGroups} visibleProducts={visibleProducts} />

      {/* Salesperson data rows */}
      <BalanceRows spRows={spRows} visibleProducts={visibleProducts} />

      {/* Summary footer rows: Dispatched → Shortage → Supply → Crates */}
      <BalanceFooter
        visibleColTotals={visibleColTotals}
        grandTotals={grandTotals}
        remBg={remBg}
        remColor={remColor}
        crateData={crateData}
      />
    </table>
  );
}



export default function BalanceHead({
  categoryGroups,
  visibleProducts,
}) {
  return (
    <thead>
      {/* Row 1 — category labels */}
      <tr>
        <th
          rowSpan={2}
          className="sticky left-0 z-20 bg-emerald-700 px-3 py-2.5 text-left text-xs font-bold text-white uppercase tracking-wider border-r border-emerald-600 align-middle"
          style={{ minWidth: 160 }}
        >
          Salesperson
        </th>
        {categoryGroups.map((g, i) => (
          <th
            key={i}
            colSpan={g.count}
            className={`bg-emerald-800 px-2 py-1.5 text-center text-[10px] font-bold text-emerald-300 uppercase tracking-widest border-r border-emerald-700 border-b border-emerald-600 ${!g.category ? 'opacity-0' : ''}`}
          >
            <span className="sticky left-[11rem] inline-block">{g.category ?? ''}</span>
          </th>
        ))}
        <th
          rowSpan={2}
          className="bg-emerald-600 px-2 py-2.5 text-center text-xs font-bold text-white uppercase align-middle"
          style={{ minWidth: 60 }}
        >
          Total
        </th>
        <th
          rowSpan={2}
          className="bg-violet-700 px-2 py-2.5 text-center text-xs font-bold text-white uppercase align-middle"
          style={{ minWidth: 60 }}
        >
          Crates
        </th>
      </tr>
      {/* Row 2 — product names */}
      <tr>
        {visibleProducts.map(p => (
          <th
            key={p.productId}
            className="bg-emerald-700 px-2 py-2 text-center text-[10px] font-bold text-white leading-tight border-r border-emerald-600"
            style={{ minWidth: 60 }}
          >
            {p.productName}
          </th>
        ))}
      </tr>
    </thead>
  );
}

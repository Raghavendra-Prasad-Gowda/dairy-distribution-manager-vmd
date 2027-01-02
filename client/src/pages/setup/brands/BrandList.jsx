import BrandRow from './BrandRow';

export default function BrandList({ brands, ...rowProps }) {
  return (
    <ul className="divide-y divide-slate-100">
      {brands.map((b, index) => <BrandRow key={b.id} b={b} index={index} {...rowProps} />)}

      {brands.length === 0 && (
        <li className="px-5 py-6 text-center text-sm text-slate-400 italic">
          No brands yet — add one above
        </li>
      )}
    </ul>
  );
}

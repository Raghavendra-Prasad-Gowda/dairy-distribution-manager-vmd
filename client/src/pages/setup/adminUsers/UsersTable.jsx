import UserRow from './UserRow';

export default function UsersTable({ filtered, ...rowProps }) {
  return (
    <table className="min-w-full text-sm">
      <thead className="bg-emerald-700 sticky top-0 z-10">
        <tr>
          <th className="px-4 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider">Username</th>
          <th className="px-4 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider">Role</th>
          <th className="px-4 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider">Status</th>
          <th className="px-4 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider">MFA</th>
          <th className="px-4 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider">Actions</th>
        </tr>
      </thead>
      <tbody>
        {filtered.map((u, idx) => <UserRow key={u.id} u={u} idx={idx} {...rowProps} />)}
      </tbody>
    </table>
  );
}

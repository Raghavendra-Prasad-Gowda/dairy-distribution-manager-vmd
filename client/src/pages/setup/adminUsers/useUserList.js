import { useApiResource } from '../../../hooks/useApiResource';
import { useState, useMemo } from 'react';

export default function useUserList() {
  const { data: users, loading, refetch: load } = useApiResource('/admin-users', { initialData: [] });
  const [search, setSearch]             = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(u =>
      u.username.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  }, [users, search]);

  return { loading, load, search, setSearch, filtered };
}

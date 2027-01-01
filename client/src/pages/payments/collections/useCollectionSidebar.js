import { useState, useEffect } from 'react';
import api from '../../../api/axios';

export default function useCollectionSidebar({ today, notify }) {
  const [salespeople, setSalespeople] = useState([]);
  const [allBalances, setAllBalances] = useState({});
  const [selectedSpId, setSelectedSp] = useState(null);

  // Phones show the list or one salesperson, never both side by side.
  const [mobileDetail, setMobileDetail] = useState(false);
  const [spLoading, setSpLoading]     = useState(true);
  const [search, setSearch]           = useState('');
  const [filter, setFilter]           = useState('all');

  // The date the page was opened: a midnight rollover must not refetch under the user.
  const [openedOn] = useState(today);

  useEffect(() => {
    Promise.all([
      api.get('/salespeople'),
      api.get(`/salesperson-balance?date=${openedOn}`),
    ])
      .then(([spRes, balRes]) => {
        const sps = spRes.data.data;
        setSalespeople(sps);
        const map = {};
        (balRes.data.data ?? []).forEach(b => { map[b.salespersonId] = b; });
        setAllBalances(map);
        if (sps.length) setSelectedSp(sps[0].id);
      })
      .catch(() => notify('Failed to load salespeople', 'error'))
      .finally(() => setSpLoading(false));
  }, [openedOn, notify]);

  async function refreshAllBalances() {
    const res = await api.get(`/salesperson-balance?date=${today}`);
    const map = {};
    (res.data.data ?? []).forEach(b => { map[b.salespersonId] = b; });
    setAllBalances(map);
  }
  const selectedSp = salespeople.find(sp => sp.id === selectedSpId);
  const pendingCount = Object.values(allBalances).filter(b => (b.closingBalance ?? 0) > 0).length;

  const filteredSps = salespeople.filter(sp => {
    const nameMatch = sp.name.toLowerCase().includes(search.toLowerCase()) ||
      (sp.route ?? '').toLowerCase().includes(search.toLowerCase());
    if (!nameMatch) return false;
    const bal   = allBalances[sp.id];
    const owing = (bal?.closingBalance ?? 0) > 0;
    if (filter === 'pending') return owing;
    if (filter === 'cleared') return !owing;
    return true;
  });

  return {
    salespeople,
    allBalances,
    selectedSpId,
    setSelectedSp,
    mobileDetail,
    setMobileDetail,
    spLoading,
    search,
    setSearch,
    filter,
    setFilter,
    openedOn,
    refreshAllBalances,
    selectedSp,
    pendingCount,
    filteredSps,
  };
}

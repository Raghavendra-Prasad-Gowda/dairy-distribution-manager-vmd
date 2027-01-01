import { useState, useEffect } from 'react';
import api from '../../../api/axios';
import { useApiResources } from '../../../hooks/useApiResources';

export default function useProductCatalogue({ notify }) {
  const [brands, setBrands]         = useState([]);
  const [activeBrandId, setActive]  = useState(null);
  const [brandsLoading, setBrandsLoading] = useState(true);

  useEffect(() => {
    api.get('/brands')
      .then(r => { const b = r.data.data; setBrands(b); if (b.length) setActive(b[0].id); })
      .catch(() => notify('Failed to load brands', 'error'))
      .finally(() => setBrandsLoading(false));
  }, [notify]);

  const { data, loading, refetch: fetchAll, setData } = useApiResources(
    activeBrandId ? [`/products?brandId=${activeBrandId}`, `/categories?brandId=${activeBrandId}`] : null,
    { initialData: [[], []] }
  );
  const [products, categories] = data;

  // Drop-in replacement for the old `setProducts` useState setter — updates
  // just the products slot, leaving categories untouched. Used by
  // toggleShowInReceipt's optimistic update (no full refetch needed there).
  const setProducts = (updater) => {
    setData(([prods, cats]) => [typeof updater === 'function' ? updater(prods) : updater, cats]);
  };
  const activeBrand = brands.find(b => b.id === activeBrandId);

  return {
    brands,
    activeBrandId,
    setActive,
    brandsLoading,
    loading,
    fetchAll,
    products,
    categories,
    setProducts,
    activeBrand,
  };
}

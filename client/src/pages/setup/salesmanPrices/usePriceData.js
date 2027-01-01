import { useState, useRef, useCallback } from 'react';
import api from '../../../api/axios';

export default function usePriceData({ selectedSpId, notify, salespeople, activeBrandId }) {
  // Per-person state
  const [prices, setPrices]                 = useState([]);
  const [dirtyToggles, setDirtyToggles]     = useState({});

  // Product-centric view state
  const [productView, setProductView]       = useState([]);

  // Global state
  const [globalProducts, setGlobalProducts] = useState([]);
  const [dirtyGlobal, setDirtyGlobal]       = useState({});
  const [dirtyGlobalPrices, setDirtyGlobalPrices] = useState({});
  const [loading, setLoading]               = useState(false);
  const pricesRequest = useRef(0);

  const fetchPrices = useCallback(async () => {
    const request = ++pricesRequest.current;
    setLoading(true);
    try {
      const r = await api.get(`/salespeople/${selectedSpId}/prices`);
      // A slower answer for a previously selected salesperson must not replace this one's rows.
      if (request !== pricesRequest.current) return;
      setPrices(r.data.data);
      setDirtyToggles({});
    } catch (e) {
      if (request === pricesRequest.current) notify(e.response?.data?.error ?? 'Failed to load products', 'error');
    } finally {
      if (request === pricesRequest.current) setLoading(false);
    }
  }, [selectedSpId, notify]);

  const fetchGlobal = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get('/products/salesperson-global');
      setGlobalProducts(r.data.data);
      setDirtyGlobal({});
      setDirtyGlobalPrices({});
    } catch (e) {
      notify(e.response?.data?.error ?? 'Failed to load global products', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  const fetchProductView = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch all prices for all salespeople for this brand
      const promises = salespeople.map(sp =>
        api.get(`/salespeople/${sp.id}/prices`).then(r => ({ spId: sp.id, spName: sp.name, data: r.data.data }))
      );
      const results = await Promise.all(promises);

      // Reorganize by product
      const productMap = {};
      results.forEach(({ spId, spName, data }) => {
        data.forEach(p => {
          if (p.brandId !== activeBrandId) return;
          if (!productMap[p.productId]) {
            productMap[p.productId] = {
              productId: p.productId,
              productName: p.productName,
              brandId: p.brandId,
              category: p.category,
              categoryDisplayOrder: p.categoryDisplayOrder ?? 999,
              displayOrder: p.displayOrder ?? 999,
              dairyCostPrice: p.dairyCostPrice,
              dairySellingPrice: p.dairySellingPrice,
              salespersonPrices: {},
            };
          }
          productMap[p.productId].salespersonPrices[spId] = {
            spId,
            spName,
            sellingPrice: p.sellingPrice,
            isEnabled: p.isEnabled,
          };
        });
      });

      setProductView(Object.values(productMap).sort((a, b) =>
        a.categoryDisplayOrder - b.categoryDisplayOrder ||
        a.displayOrder - b.displayOrder ||
        a.productName.localeCompare(b.productName)
      ));
    } catch (e) {
      notify(e.response?.data?.error ?? 'Failed to load product view', 'error');
    } finally {
      setLoading(false);
    }
  }, [salespeople, activeBrandId, notify]);

  return {
    prices,
    setPrices,
    dirtyToggles,
    setDirtyToggles,
    productView,
    globalProducts,
    setGlobalProducts,
    dirtyGlobal,
    setDirtyGlobal,
    dirtyGlobalPrices,
    setDirtyGlobalPrices,
    loading,
    fetchPrices,
    fetchGlobal,
    fetchProductView,
  };
}

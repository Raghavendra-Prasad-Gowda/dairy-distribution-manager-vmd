import React from 'react';
import Pagination from '../../../components/Pagination';
import SalespersonTable from './priceTable/SalespersonTable';
import GlobalTable from './priceTable/GlobalTable';

/**
 * The product list itself — pagination header plus one of two tables,
 * depending on mode:
 *  - Global: default price + global enable/disable + clear-custom-prices
 *  - Per-person: selling price, effective/upcoming price, per-row edit,
 *    and the enable/disable exception toggle
 */
export default function PriceTable({ productSearch, priceData, productPaging, priceSaving, isGlobal, colSpan, openPriceEdit, handleClearCustomPrices, clearingProductId, fmt }) {
  const { currentPage, setCurrentPage, search } = productSearch;
  const { loading, dirtyGlobal, dirtyGlobalPrices, dirtyToggles } = priceData;
  const { pageGroups, totalPages, startIdx, endIdx, totalFiltered } = productPaging;
  const { handleGlobalPriceChange, handleGlobalToggle, handleToggle } = priceSaving;
  return (
    <>
      <Pagination
        currentPage={currentPage} totalPages={totalPages}
        startIndex={startIdx} endIndex={endIdx} total={totalFiltered}
        onPageChange={setCurrentPage}
      />

      {/* Salesman-centric view table */}
      <SalespersonTable
        isGlobal={isGlobal}
        loading={loading}
        colSpan={colSpan}
        pageGroups={pageGroups}
        search={search}
        dirtyToggles={dirtyToggles}
        fmt={fmt}
        openPriceEdit={openPriceEdit}
        handleToggle={handleToggle}
      />

      {/* Global settings table */}
      <GlobalTable
        isGlobal={isGlobal}
        loading={loading}
        pageGroups={pageGroups}
        search={search}
        dirtyGlobal={dirtyGlobal}
        dirtyGlobalPrices={dirtyGlobalPrices}
        fmt={fmt}
        handleGlobalPriceChange={handleGlobalPriceChange}
        handleGlobalToggle={handleGlobalToggle}
        handleClearCustomPrices={handleClearCustomPrices}
        clearingProductId={clearingProductId}
      />
    </>
  );
}

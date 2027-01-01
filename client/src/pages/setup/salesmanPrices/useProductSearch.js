import { useState } from 'react';

/**
 * The product search box and page number. Changing brand clears both; changing the search goes back to page 1.
 * Adjusted during render rather than in an effect, as this is state derived from other state:
 * https://react.dev/learn/you-might-not-need-an-effect
 */
export default function useProductSearch(activeBrandId) {
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [prevActiveBrandId, setPrevActiveBrandId] = useState(activeBrandId);
  if (activeBrandId !== prevActiveBrandId) {
    setPrevActiveBrandId(activeBrandId);
    setSearch('');
    setCurrentPage(1);
  }
  const [prevSearch, setPrevSearch] = useState(search);
  if (search !== prevSearch) {
    setPrevSearch(search);
    setCurrentPage(1);
  }
  return { search, setSearch, currentPage, setCurrentPage };
}

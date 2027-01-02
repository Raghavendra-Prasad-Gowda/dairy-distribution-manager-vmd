import { useEffect } from 'react';

/** Opens the print dialog shortly after a printed report's data arrives. */
export function useAutoPrint(data) {
  useEffect(() => {
    if (!data) return undefined;
    // Cleared on unmount so leaving the page (or a torn-down test window) never opens a stray print dialog.
    const timer = setTimeout(() => window.print(), 400);
    return () => clearTimeout(timer);
  }, [data]);
}

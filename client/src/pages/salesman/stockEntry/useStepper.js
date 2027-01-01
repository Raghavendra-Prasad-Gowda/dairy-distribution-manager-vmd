

export default function useStepper({ setQty }) {
  // ─── Stepper ──────────────────────────────────────────────────────────────
  const handleDecrement = (productId) => {
    setQty(prev => {
      const cur = parseFloat(prev[productId]) || 0;
      if (cur <= 0) return prev;
      const next = cur - 1;
      return { ...prev, [productId]: next === 0 ? '' : String(next) };
    });
  };

  const handleIncrement = (productId) => {
    setQty(prev => {
      const cur = parseFloat(prev[productId]) || 0;
      return { ...prev, [productId]: String(cur + 1) };
    });
  };

  return { handleDecrement, handleIncrement };
}

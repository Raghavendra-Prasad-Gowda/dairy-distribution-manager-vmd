// iOS/iPadOS Safari draws the on-screen keyboard over the page without resizing it, so a dialog
// centred on the screen ends up behind the keyboard. Publish the area that is still visible as CSS
// variables; `.modal-overlay` (index.css) sizes every dialog to it.
export function trackVisibleViewport() {
  const viewport = window.visualViewport;
  if (!viewport) return () => {};
  const root = document.documentElement.style;

  function update() {
    // While pinch-zoomed the visible area is a magnified slice, not the space left by a keyboard.
    if (viewport.scale > 1.01) {
      root.removeProperty('--vvh');
      root.removeProperty('--vv-top');
      return;
    }
    root.setProperty('--vvh', `${viewport.height}px`);
    root.setProperty('--vv-top', `${viewport.offsetTop}px`);
  }

  function handleResize() {
    update();
    const field = document.activeElement;
    if (field?.closest('.modal-overlay')) field.scrollIntoView?.({ block: 'nearest' });
  }

  update();
  viewport.addEventListener('resize', handleResize);
  viewport.addEventListener('scroll', update);
  return () => {
    viewport.removeEventListener('resize', handleResize);
    viewport.removeEventListener('scroll', update);
  };
}

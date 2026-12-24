import { describe, it, expect, vi, afterEach } from 'vitest';
import { trackVisibleViewport } from './visibleViewport';

const read = name => document.documentElement.style.getPropertyValue(name);

function fakeViewport() {
  const viewport = Object.assign(new EventTarget(), { height: 900, offsetTop: 0, scale: 1 });
  vi.stubGlobal('visualViewport', viewport);
  return viewport;
}

describe('trackVisibleViewport', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.removeAttribute('style');
    document.body.innerHTML = '';
  });

  it('follows the space left above the keyboard and keeps the focused field in view', () => {
    const viewport = fakeViewport();
    const stop = trackVisibleViewport();
    expect(read('--vvh')).toBe('900px');

    document.body.innerHTML = '<div class="modal-overlay"><input /></div>';
    const input = document.querySelector('input');
    input.scrollIntoView = vi.fn();
    input.focus();
    Object.assign(viewport, { height: 420, offsetTop: 60 });
    viewport.dispatchEvent(new Event('resize'));

    expect(read('--vvh')).toBe('420px');
    expect(read('--vv-top')).toBe('60px');
    expect(input.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });

    stop();
    viewport.height = 900;
    viewport.dispatchEvent(new Event('resize'));
    expect(read('--vvh')).toBe('420px');
  });

  it('ignores pinch zoom', () => {
    const viewport = fakeViewport();
    trackVisibleViewport();
    viewport.scale = 2;
    viewport.dispatchEvent(new Event('scroll'));
    expect(read('--vvh')).toBe('');
  });

  it('does nothing where the browser has no visual viewport', () => {
    vi.stubGlobal('visualViewport', undefined);
    expect(() => trackVisibleViewport()()).not.toThrow();
  });
});

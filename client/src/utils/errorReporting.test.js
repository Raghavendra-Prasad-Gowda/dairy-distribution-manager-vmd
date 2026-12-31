import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import api from '../api/axios';
import { startErrorReporting } from './errorReporting';

vi.mock('../api/axios', () => ({ default: { post: vi.fn() } }));

describe('startErrorReporting', () => {
  let target;
  let stop;

  const emit = (type, props) => target.dispatchEvent(Object.assign(new Event(type), props));

  beforeEach(() => {
    vi.mocked(api.post).mockReset().mockResolvedValue({});
    target = new EventTarget();
    stop = startErrorReporting(target);
  });

  afterEach(() => stop());

  it('reports an error thrown outside rendering', () => {
    emit('error', { error: new TypeError('boom') });

    expect(api.post).toHaveBeenCalledWith('/errors/client', expect.objectContaining({
      message: 'Uncaught error: boom',
      stack: expect.stringContaining('boom'),
      page: window.location.pathname,
      version: expect.any(String),
    }));
  });

  it('reports an unhandled promise rejection, including a plain string', () => {
    emit('unhandledrejection', { reason: 'save failed' });

    expect(api.post).toHaveBeenCalledWith('/errors/client', expect.objectContaining({
      message: 'Background error: save failed',
    }));
  });

  it('ignores failed API calls, cancelled work and events without an error', () => {
    emit('unhandledrejection', { reason: Object.assign(new Error('401'), { isAxiosError: true }) });
    emit('unhandledrejection', { reason: Object.assign(new Error('x'), { name: 'CanceledError' }) });
    emit('unhandledrejection', { reason: Object.assign(new Error('x'), { name: 'AbortError' }) });
    emit('unhandledrejection', {});
    emit('error', { message: 'Script error.' });

    expect(api.post).not.toHaveBeenCalled();
  });

  it('sends the same error once and at most 10 reports', () => {
    emit('error', { error: new Error('again') });
    emit('error', { error: new Error('again') });
    expect(api.post).toHaveBeenCalledTimes(1);

    for (let i = 0; i < 20; i += 1) emit('error', { error: new Error(`e${i}`) });
    expect(api.post).toHaveBeenCalledTimes(10);
  });

  it('cuts long text to what the server accepts', () => {
    emit('error', { error: Object.assign(new Error('m'.repeat(3000)), { stack: 's'.repeat(6000) }) });

    const [, body] = vi.mocked(api.post).mock.calls[0];
    expect(body.message).toHaveLength(2000);
    expect(body.stack).toHaveLength(5000);
  });

  it('swallows a failed report and stops listening when asked', () => {
    vi.mocked(api.post).mockRejectedValueOnce(new Error('offline'));
    emit('error', { error: new Error('one') });
    stop();
    emit('error', { error: new Error('two') });

    expect(api.post).toHaveBeenCalledTimes(1);
  });
});

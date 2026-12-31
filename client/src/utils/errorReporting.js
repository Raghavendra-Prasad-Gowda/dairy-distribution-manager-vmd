/**
 * Reports errors the ErrorBoundary cannot see (click handlers, timers, unawaited promises) to the same
 * `POST /errors/client` beacon. Failed API calls are left out: the server already logs those requests.
 */
import api from '../api/axios';
import { describeDevice } from './device';
import { reportVersion } from './appVersion';

// Per page load, so a repeating error cannot use up the server's limit of 30 reports an hour.
const MAX_REPORTS = 10;

export function startErrorReporting(target = window) {
  const seen = new Set();

  const report = (kind, error) => {
    if (error?.isAxiosError || error?.name === 'CanceledError' || error?.name === 'AbortError') return;
    const message = `${kind}: ${error?.message ?? String(error)}`.slice(0, 2000);
    const page = window.location.pathname;
    const key = `${page} ${message}`;
    if (seen.has(key) || seen.size >= MAX_REPORTS) return;
    seen.add(key);
    api.post('/errors/client', {
      message,
      stack: String(error?.stack ?? '').slice(0, 5000),
      page: page.slice(0, 300),
      version: reportVersion(),
      device: describeDevice(),
    }).catch(() => {}); // nothing useful to do, and it must not raise another report
  };

  // No `error` object: a resource that failed to load, a cross-origin "Script error." or a ResizeObserver notice.
  const onError = (event) => { if (event.error) report('Uncaught error', event.error); };
  const onRejection = (event) => { if (event.reason) report('Background error', event.reason); };

  target.addEventListener('error', onError);
  target.addEventListener('unhandledrejection', onRejection);
  return () => {
    target.removeEventListener('error', onError);
    target.removeEventListener('unhandledrejection', onRejection);
  };
}

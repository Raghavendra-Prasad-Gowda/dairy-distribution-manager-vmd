import BrandedLoader from '../ui/BrandedLoader';
import { getIndiaDateTimeStr } from '../../utils/dateUtils';
import { PRINT_BASE_CSS } from './printCss';

/** Page shell of a printed report: styles, print button, header, loading/error state and footer. */
export default function PrintFrame({ css = '', header, error, loading, children }) {
  return (
    <>
      <style>{PRINT_BASE_CSS + css}</style>

      <button className="no-print print-btn" onClick={() => window.print()}>Print / Save PDF</button>

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '28px 24px' }}>
        <div className="header">{header}</div>
        <hr />

        {error && <p style={{ color: 'red', padding: 12 }}>{error}</p>}
        {loading && !error && <BrandedLoader size="sm" hideBrand />}

        {children}

        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#9ca3af' }}>
          <span>{window.location.hostname}</span>
          <span>Printed: {getIndiaDateTimeStr()}</span>
        </div>
      </div>
    </>
  );
}

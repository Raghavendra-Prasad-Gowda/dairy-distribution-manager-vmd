// deploy: 2026-04-30
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { trackVisibleViewport } from './utils/visibleViewport';
import { startErrorReporting } from './utils/errorReporting';

trackVisibleViewport();
startErrorReporting();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

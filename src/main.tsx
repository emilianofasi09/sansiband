import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/base.css';
import './styles/components.css';
import './styles/modules.css';
import './styles/theme.css';

const container = document.getElementById('root');
if (!container) throw new Error('Elemento #root non trovato');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

const supportsServiceWorker =
  'serviceWorker' in navigator && window.location.protocol.startsWith('http');

if (supportsServiceWorker && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((error) => {
      console.warn('Service worker non registrato:', error);
    });
  });
}

import { BrowserRouter } from 'react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

async function enableMocking() {
  const { worker } = await import('./mocks/browser');
  return worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: {
      url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
    },
  });
}

const root = createRoot(document.getElementById('root'));

// eslint-disable-next-line react-refresh/only-export-components
function Router({ children }) {
  return <BrowserRouter basename={import.meta.env.BASE_URL}>{children}</BrowserRouter>;
}

enableMocking()
  .then(() => {
    root.render(
      <StrictMode>
        <App RouterComponent={Router} />
      </StrictMode>
    );
  })
  .catch((err) => {
    root.render(
      <div role="alert" className="p-6 text-red-800">
        No se pudo iniciar el entorno simulado: {err.message}
      </div>
    );
  });
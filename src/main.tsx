import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Preferencia de movimiento guardada (toggle «Efectos»): se aplica antes
// del primer render para que el CSS y Lenis nazcan con el modo correcto.
try {
  const pref = localStorage.getItem('amasee-motion-pref');
  if (pref === 'full' || pref === 'reduced') {
    document.documentElement.dataset.motion = pref;
  }
} catch {
  /* almacenamiento no disponible */
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

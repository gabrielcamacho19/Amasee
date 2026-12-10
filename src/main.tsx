import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Efectos siempre activos (decisión del proyecto): se fija antes del
// primer render para que el CSS no los apague por prefers-reduced-motion.
document.documentElement.dataset.motion = 'full';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

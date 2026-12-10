import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Base relativa: funciona en localhost, en /Amasee/ (GitHub Pages) y en dominio raíz propio.
  base: './',
  plugins: [react()],
});

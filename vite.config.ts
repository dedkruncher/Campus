import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative paths work both on GitHub Pages and inside the Android WebView.
  base: './',
});

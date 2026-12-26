import electronPreview from './electron-preview-plugin.mjs';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  base: './',
  plugins: [electronPreview(), vue()],
  server: {
    host: '127.0.0.1',
    port: 5187,
    strictPort: true
  }
});

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'node:path';

const __dirname = import.meta.dirname;

const basePath = path.resolve(__dirname, '../../');

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  resolve: {
    alias: {
      '@panjoh/react-inversify-view-models': path.resolve(basePath, 'libs/view-models/src/index.ts'),
    },
  },
});

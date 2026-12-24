import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { accounts } from './server/accounts.ts';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
  optimizeDeps: { include: ['three', 'three/addons/controls/MapControls.js'] },
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.game-data/**'] } },
  plugins: [tailwindcss(), accounts()],
});

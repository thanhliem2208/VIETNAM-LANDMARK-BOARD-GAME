import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { accounts } from './server/accounts.ts';
import { multiplayer } from './server/rooms.ts';

export default defineConfig({
  base: './',
  optimizeDeps: { include: ['three', 'three/addons/controls/MapControls.js'] },
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.game-data/**'] } },
  plugins: [tailwindcss(), accounts(), multiplayer()],
});

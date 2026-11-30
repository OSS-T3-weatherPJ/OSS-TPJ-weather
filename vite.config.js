import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
// Vercel은 도메인 루트(/)에서 서비스하므로 base를 따로 정하지 않는다.
export default defineConfig({
  plugins: [react()],
});

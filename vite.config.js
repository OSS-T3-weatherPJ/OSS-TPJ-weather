import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages 주소(https://oss-t3-weatherpj.github.io/OSS-TPJ-weather/)의 경로
  base: '/OSS-TPJ-weather/',
});

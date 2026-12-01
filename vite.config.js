import { defineConfig } from 'vite';

export default defineConfig({
  base: '/Active-Media-Ghana/',
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        newsroomDesk: 'newsroom-desk.html'
      }
    }
  }
});

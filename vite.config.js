import { resolve } from 'path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        thanks: resolve(__dirname, 'thanks.html'),
      },
    },
  },
  // если деплоишь в подпапку, раскомментируй:
  // base: '/подпапка/'
})
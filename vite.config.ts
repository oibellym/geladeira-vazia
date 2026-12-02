import { defineConfig } from 'vite';

export default defineConfig({
  root: './src',
  envDir: '..',          // o .env fica na raiz, fora de src
  build: {
    outDir: '../dist',
    minify: false,
    emptyOutDir: true,
  },
});

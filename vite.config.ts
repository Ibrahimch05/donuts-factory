// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        landing: 'landing.html',
        products: 'products.html',
        product: 'product.html',
      },
    },
  },
}); 
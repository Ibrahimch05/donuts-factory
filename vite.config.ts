export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        landing: 'landing.html',
        products: 'products.html',
        product: 'product.html',
      },
      output: {
        manualChunks: {
          three: ['three'],   // Three.js dans un chunk séparé
        },
      },
    },
  },
});
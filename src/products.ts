// src/products.ts
import { DONUTS } from './donuts';
import { findProductInfo } from './donuts/product-info';
import { cart, formatMAD } from './core/cart';
import { initCart } from './ui/cart-init';
import './styles/products.css';

const root = document.getElementById('products-root');

if (!root) {
  console.error('[products.ts] #products-root introuvable');
} else {
  initCart();
  render(root);
}

function render(root: HTMLElement): void {
  document.documentElement.classList.add('products-page');
  document.body.classList.add('products-page');

  root.innerHTML = DONUTS.map((donut) => {
    const info = findProductInfo(donut.id);
    const image = info?.heroImage ?? '/products/placeholder.jpg';
    return `
      <a class="product-card" href="/product.html?id=${encodeURIComponent(donut.id)}" style="--accent:${donut.accent}">
        <div class="product-card__image">
          <img src="${image}" alt="${donut.name}" loading="lazy" />
        </div>
        <div class="product-card__info">
          <h2 class="product-card__name">${donut.name}</h2>
          <p class="product-card__subtitle">${donut.subtitle}</p>
          <p class="product-card__price">${formatMAD(donut.price)}</p>
        </div>
      </a>
    `;
  }).join('');

  const updateCount = (): void => {
    const el = document.getElementById('products-cart-count');
    if (el) el.textContent = String(cart.getCount());
  };
  updateCount();
  cart.subscribe(updateCount);
}
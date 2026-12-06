// src/product.ts
import { findDonut, DONUTS } from './donuts';
import { findProductInfo } from './donuts/product-info';
import { cart, formatMAD } from './core/cart';
import { initCart } from './ui/cart-init';
import './styles/product.css';

const root = document.getElementById('product-root');

if (!root) {
  console.error('[product.ts] #product-root introuvable');
} else {
  initCart();
  renderProduct(root);
}

function getQueryId(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get('id') ?? '';
}

function renderNotFound(root: HTMLElement): void {
  root.innerHTML = `
    <div class="product-notfound">
      <h1>Produit introuvable</h1>
      <p>Ce donut n'existe pas (ou plus).</p>
      <a class="product-btn" href="/products.html">← Voir tous les produits</a>
    </div>
  `;
}

function renderProduct(root: HTMLElement): void {
  const id = getQueryId();
  const donut = findDonut(id);
  const info = findProductInfo(id);

  if (!donut || !info) {
    renderNotFound(root);
    return;
  }

  document.documentElement.classList.add('product-page');
  document.body.classList.add('product-page');

  document.title = `Fondant — ${donut.name}`;
  document.documentElement.style.setProperty('--accent', donut.accent);

  const related = DONUTS.filter((d) => d.id !== donut.id).slice(0, 3);

  root.innerHTML = `
    <header class="product-topbar">
      <a class="product-back" href="/">← Galerie</a>
      <a class="product-cart-link" href="/#cart" id="product-open-cart">
        🛒 <span id="product-cart-count">0</span>
      </a>
    </header>

    <main class="product-main">
      <section class="product-hero">
        <div class="product-hero__image">
          <img src="${info.heroImage}" alt="${donut.name}" />
        </div>
        <div class="product-hero__info">
          <span class="product-hero__eyebrow">${donut.shortName}</span>
          <h1 class="product-hero__title">${donut.name}</h1>
          <p class="product-hero__price">${formatMAD(donut.price)}</p>
          <p class="product-hero__desc">${info.description}</p>
          <button class="product-btn product-btn--primary" id="product-add">
            Ajouter au panier — ${formatMAD(donut.price)}
          </button>
        </div>
      </section>

      ${
        info.gallery.length > 0
          ? `
        <section class="product-gallery">
          <h2 class="product-section-title">Galerie</h2>
          <div class="product-gallery__grid">
            ${info.gallery
              .map(
                (src: string) => `
              <a class="product-gallery__item" href="${src}" target="_blank" rel="noopener">
                <img src="${src}" alt="${donut.name} — photo" loading="lazy" />
              </a>`
              )
              .join('')}
          </div>
        </section>`
          : ''
      }

      <section class="product-ingredients">
        <h2 class="product-section-title">Ingredients</h2>
        <div class="product-ingredients__grid">
          ${info.ingredients
            .map(
              (cat: { title: string; items: string[] }) => `
            <div class="product-ingredients__col">
              <h3 class="product-ingredients__cat">${cat.title}</h3>
              <ul>${cat.items.map((it: string) => `<li>${it}</li>`).join('')}</ul>
            </div>`
            )
            .join('')}
        </div>
      </section>

      <section class="product-specs">
        <h2 class="product-section-title">Caractéristiques</h2>
        <dl class="product-specs__list">
          ${info.specs
            .map(
              (s: { label: string; value: string }) => `
            <div class="product-specs__row">
              <dt>${s.label}</dt>
              <dd>${s.value}</dd>
            </div>`
            )
            .join('')}
        </dl>
      </section>

      <section class="product-related">
        <h2 class="product-section-title">Vous aimerez aussi</h2>
        <div class="product-related__grid">
          ${related
            .map((d) => {
              const relInfo = findProductInfo(d.id);
              const relImage = relInfo?.heroImage ?? '';
              return `
                <a class="product-related__card" href="/product.html?id=${encodeURIComponent(d.id)}" style="--accent:${d.accent}">
                  <div class="product-related__image">
                    <img src="${relImage}" alt="${d.name}" loading="lazy" />
                  </div>
                  <div class="product-related__info">
                    <h3>${d.name}</h3>
                    <p>${formatMAD(d.price)}</p>
                  </div>
                </a>
              `;
            })
            .join('')}
        </div>
      </section>
    </main>

    <footer class="product-footer">
      <a class="product-btn" href="/">← Retour à la galerie</a>
    </footer>
  `;

  const addBtn = document.getElementById('product-add');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      cart.add(donut);
      addBtn.classList.add('is-added');
      addBtn.textContent = '✓ Ajouté au panier';
      setTimeout(() => {
        addBtn.classList.remove('is-added');
        addBtn.textContent = `Ajouter au panier — ${formatMAD(donut.price)}`;
      }, 1200);
    });
  }

  const updateCount = (): void => {
    const el = document.getElementById('product-cart-count');
    if (el) el.textContent = String(cart.getCount());
  };
  updateCount();
  cart.subscribe(updateCount);

  const openCart = document.getElementById('product-open-cart');
  if (openCart) {
    openCart.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = '/#cart';
    });
  }
}
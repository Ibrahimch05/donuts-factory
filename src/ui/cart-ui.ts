// src/ui/cart-ui.ts
import { cart, formatMAD, sendOrderToWhatsApp } from '../core/cart';

let mounted = false;

export function mountCartUI(): void {
  if (mounted) return;
  if (document.getElementById('cart')) {
    mounted = true;
    return;
  }
  mounted = true;

  // ----- Bouton flottant -----
  const toggle = document.createElement('button');
  toggle.className = 'cart-toggle';
  toggle.id = 'cart-toggle';
  toggle.setAttribute('aria-label', 'Ouvrir le panier');
  toggle.innerHTML = `🛒 <span class="cart-toggle__count" id="cart-count">0</span>`;
  document.body.appendChild(toggle);

  // ----- Overlay -----
  const overlay = document.createElement('div');
  overlay.className = 'cart-overlay';
  overlay.id = 'cart-overlay';
  document.body.appendChild(overlay);

  // ----- Drawer -----
  const drawer = document.createElement('aside');
  drawer.className = 'cart';
  drawer.id = 'cart';
  drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML = `
    <header class="cart__header">
      <h2>Panier</h2>
      <button class="cart__close" id="cart-close" aria-label="Fermer">✕</button>
    </header>
    <ul class="cart__list" id="cart-list"></ul>
    <footer class="cart__footer">
      <div class="cart__total">
        <span>Total</span>
        <strong id="cart-total">0 MAD</strong>
      </div>
      <button class="cart__checkout" id="cart-checkout">Commander via WhatsApp</button>
    </footer>
  `;
  document.body.appendChild(drawer);

  const $ = <T extends HTMLElement>(id: string): T =>
    document.getElementById(id) as T;

  const listEl = $('cart-list');
  const countEl = $('cart-count');
  const totalEl = $('cart-total');

  const open = (): void => {
    drawer.classList.add('is-open');
    overlay.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
  };
  const close = (): void => {
    drawer.classList.remove('is-open');
    overlay.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    // Blur focus pour éviter le warning aria-hidden
    if (
      document.activeElement instanceof HTMLElement &&
      drawer.contains(document.activeElement)
    ) {
      (document.activeElement as HTMLElement).blur();
    }
  };

  toggle.addEventListener('click', open);
  $('cart-close').addEventListener('click', close);
  overlay.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  // ----- Rendu réactif -----
  cart.subscribe((items) => {
    countEl.textContent = String(cart.getCount());
    countEl.style.display = cart.getCount() === 0 ? 'none' : 'inline-block';
    totalEl.textContent = formatMAD(cart.getTotal());

    if (items.length === 0) {
      listEl.innerHTML = `<li class="cart__empty">Votre panier est vide.</li>`;
      return;
    }

    listEl.innerHTML = items
      .map(
        (i) => `
        <li class="cart__item" data-id="${i.id}">
          <span class="cart__dot" style="background:${i.accent}"></span>
          <div class="cart__info">
            <div class="cart__name">${i.name}</div>
            <div class="cart__price">${formatMAD(i.price)} × ${i.qty} = ${formatMAD(i.price * i.qty)}</div>
          </div>
          <div class="cart__qty">
            <button class="cart__btn cart__minus" data-id="${i.id}" aria-label="Moins">−</button>
            <span>${i.qty}</span>
            <button class="cart__btn cart__plus" data-id="${i.id}" aria-label="Plus">+</button>
          </div>
          <button class="cart__remove" data-id="${i.id}" aria-label="Retirer">🗑</button>
        </li>`
      )
      .join('');

    listEl.querySelectorAll<HTMLButtonElement>('.cart__plus').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.dataset.id!;
        const item = cart.getItems().find((i) => i.id === id);
        if (item) cart.setQty(id, item.qty + 1);
      })
    );
    listEl.querySelectorAll<HTMLButtonElement>('.cart__minus').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.dataset.id!;
        const item = cart.getItems().find((i) => i.id === id);
        if (!item) return;
        if (item.qty <= 1) cart.remove(id);
        else cart.setQty(id, item.qty - 1);
      })
    );
    listEl.querySelectorAll<HTMLButtonElement>('.cart__remove').forEach((b) =>
      b.addEventListener('click', () => cart.remove(b.dataset.id!))
    );
  });

  // ----- Checkout via WhatsApp -----
  $('cart-checkout').addEventListener('click', () => {
    if (cart.getCount() === 0) return;
    sendOrderToWhatsApp();
    setTimeout(() => {
      cart.clear();
      close();
    }, 500);
  });
}
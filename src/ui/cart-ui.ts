// src/ui/cart-ui.ts
import { cart, formatMAD, sendOrderToWhatsApp } from '../core/cart';

let mounted = false;

// ✅ Éléments à masquer sur TOUS les écrans (ils passent par-dessus le drawer)
const HIDE_SELECTORS_ALWAYS = [
  '#label-root',
  '#nav-root',
  '#hint-root',
  '#view-reel-btn',
  '#products-btn',
  '.mini-donut',
  '[data-cart-hide]',
];

// ✅ Éléments à masquer UNIQUEMENT sur mobile (le drawer couvre tout l'écran)
// Sur desktop, on les garde visibles pour que le fond reste joli.
const HIDE_SELECTORS_MOBILE_ONLY = [
  '#stage',
];

// ✅ Ids qui NE DOIVENT JAMAIS être masqués (le panier lui-même)
const KEEP_IDS = new Set(['cart', 'cart-overlay', 'cart-toggle']);

const isMobile = (): boolean =>
  window.matchMedia('(max-width: 720px)').matches;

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
    <div class="cart__body">
      <ul class="cart__list" id="cart-list"></ul>
    </div>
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

  // ============================================================
  // ✅ MASQUAGE INFAILLIBLE (setProperty + important)
  // ============================================================
  const hideElement = (el: HTMLElement): void => {
    if (el.dataset.cartHidden) return;
    el.dataset.cartHidden = '1';

    el.dataset.prevDisplay = el.style.getPropertyValue('display');
    el.dataset.prevDisplayPrio = el.style.getPropertyPriority('display');
    el.dataset.prevVisibility = el.style.getPropertyValue('visibility');
    el.dataset.prevVisibilityPrio = el.style.getPropertyPriority('visibility');
    el.dataset.prevOpacity = el.style.getPropertyValue('opacity');
    el.dataset.prevOpacityPrio = el.style.getPropertyPriority('opacity');
    el.dataset.prevPointerEvents = el.style.getPropertyValue('pointer-events');
    el.dataset.prevPointerEventsPrio = el.style.getPropertyPriority('pointer-events');

    el.style.setProperty('display', 'none', 'important');
    el.style.setProperty('visibility', 'hidden', 'important');
    el.style.setProperty('opacity', '0', 'important');
    el.style.setProperty('pointer-events', 'none', 'important');
  };

  const restoreElement = (el: HTMLElement): void => {
    if (!el.dataset.cartHidden) return;

    const restore = (prop: string, valKey: string, prioKey: string): void => {
      const val = el.dataset[valKey] ?? '';
      const prio = el.dataset[prioKey] ?? '';
      if (val) {
        el.style.setProperty(prop, val, prio);
      } else {
        el.style.removeProperty(prop);
      }
    };

    restore('display', 'prevDisplay', 'prevDisplayPrio');
    restore('visibility', 'prevVisibility', 'prevVisibilityPrio');
    restore('opacity', 'prevOpacity', 'prevOpacityPrio');
    restore('pointer-events', 'prevPointerEvents', 'prevPointerEventsPrio');

    delete el.dataset.cartHidden;
    delete el.dataset.prevDisplay;
    delete el.dataset.prevDisplayPrio;
    delete el.dataset.prevVisibility;
    delete el.dataset.prevVisibilityPrio;
    delete el.dataset.prevOpacity;
    delete el.dataset.prevOpacityPrio;
    delete el.dataset.prevPointerEvents;
    delete el.dataset.prevPointerEventsPrio;
  };

  const hideBackgroundUI = (hide: boolean): void => {
    // 1️⃣ Toujours masquer les overlays UI qui passeraient par-dessus le drawer
    HIDE_SELECTORS_ALWAYS.forEach((sel) => {
      document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
        if (hide) hideElement(el);
        else restoreElement(el);
      });
    });

    // 2️⃣ Sur MOBILE uniquement : masquer aussi le canvas 3D
    //    (sur desktop on veut voir la scène en arrière-plan)
    if (isMobile()) {
      HIDE_SELECTORS_MOBILE_ONLY.forEach((sel) => {
        document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
          if (hide) hideElement(el);
          else restoreElement(el);
        });
      });
    }

    // 3️⃣ Filet de sécurité : masquer TOUS les enfants directs du body
    //    sauf cart, cart-overlay, cart-toggle — MAIS uniquement sur mobile.
    //    Sur desktop, le drawer ne fait que 400px, on garde le fond visible.
    if (isMobile()) {
      Array.from(document.body.children).forEach((child) => {
        const el = child as HTMLElement;
        if (KEEP_IDS.has(el.id)) return;
        if (hide) hideElement(el);
        else restoreElement(el);
      });
    }
  };

  const open = (): void => {
    drawer.classList.add('is-open');
    overlay.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    document.body.classList.add('cart-open');
    hideBackgroundUI(true);
  };

  const close = (): void => {
    drawer.classList.remove('is-open');
    overlay.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    document.body.classList.remove('cart-open');
    hideBackgroundUI(false);

    if (
      document.activeElement instanceof HTMLElement &&
      drawer.contains(document.activeElement)
    ) {
      (document.activeElement as HTMLElement).blur();
    }
  };

  // ✅ Si l'utilisateur redimensionne (mobile → desktop) avec le panier ouvert,
  //    on rafraîchit l'état pour éviter un canvas masqué ou des boutons visibles.
  let lastIsMobile = isMobile();
  window.addEventListener('resize', () => {
    const nowMobile = isMobile();
    if (nowMobile !== lastIsMobile) {
      lastIsMobile = nowMobile;
      if (drawer.classList.contains('is-open')) {
        hideBackgroundUI(false);
        hideBackgroundUI(true);
      }
    }
  });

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
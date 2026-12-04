// src/ui/add-to-cart.ts
import { findDonut, type DonutDef } from '../donuts';
import { cart, formatMAD } from '../core/cart';

let currentBtn: HTMLButtonElement | null = null;
let currentViewBtn: HTMLAnchorElement | null = null;
let currentProductsBtn: HTMLAnchorElement | null = null;

export function renderAddToCart(donut: DonutDef): void {
  const labelRoot = document.getElementById('label-root');
  if (!labelRoot) return;

  // --- Bouton "Ajouter au panier" ---
  if (!currentBtn) {
    currentBtn = document.createElement('button');
    currentBtn.className = 'label__add';
    currentBtn.type = 'button';
    labelRoot.appendChild(currentBtn);

    currentBtn.addEventListener('click', () => {
      const id = currentBtn?.dataset.donutId;
      if (!id) return;
      const d = findDonut(id);
      if (!d) return;
      cart.add(d);
      currentBtn!.classList.add('is-added');
      setTimeout(() => currentBtn?.classList.remove('is-added'), 600);
    });
  }

  // --- Lien "Voir en réel" ---
  if (!currentViewBtn) {
    currentViewBtn = document.createElement('a');
    currentViewBtn.className = 'label__view';
    labelRoot.appendChild(currentViewBtn);
  }

  // --- Lien "Products" ---
  if (!currentProductsBtn) {
    currentProductsBtn = document.createElement('a');
    currentProductsBtn.className = 'label__products';
    currentProductsBtn.textContent = 'Products →';
    labelRoot.appendChild(currentProductsBtn);
  }

  currentBtn.dataset.donutId = donut.id;
  currentBtn.innerHTML = `Ajouter au panier — <strong>${formatMAD(donut.price)}</strong>`;

  currentViewBtn.href = `/product.html?id=${encodeURIComponent(donut.id)}`;
  currentViewBtn.textContent = 'Voir en réel →';

  // Lien "Products" → page listing de tous les produits
  currentProductsBtn.href = `/products.html`;
}
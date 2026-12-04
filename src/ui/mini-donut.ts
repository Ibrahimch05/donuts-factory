// src/ui/mini-donut.ts
import { findDonut } from '../donuts';
import { cart, formatMAD } from '../core/cart';

let miniEl: HTMLButtonElement | null = null;

export function renderMiniDonut(id: string): void {
  // Supprime l'ancienne vignette si elle existe
  if (miniEl) {
    miniEl.remove();
    miniEl = null;
  }

  const donut = findDonut(id);
  if (!donut) return;

  // Crée le bouton-vignette
  miniEl = document.createElement('button');
  miniEl.className = 'mini-donut';
  miniEl.type = 'button';
  miniEl.setAttribute('aria-label', `Ajouter ${donut.name} au panier`);
  miniEl.innerHTML = `
    <span class="mini-donut__visual" style="--donut-accent:${donut.accent}">
      <span class="mini-donut__hole"></span>
    </span>
    <span class="mini-donut__label">
      <span class="mini-donut__name">${donut.name}</span>
      <span class="mini-donut__cta">Add to cart — ${formatMAD(donut.price)}</span>
    </span>
  `;

  // Clic → ajoute au panier
  miniEl.addEventListener('click', () => {
    cart.add(donut);
    miniEl!.classList.add('is-added');
    setTimeout(() => miniEl?.classList.remove('is-added'), 600);
  });

  document.body.appendChild(miniEl);
}

export function clearMiniDonut(): void {
  if (miniEl) {
    miniEl.remove();
    miniEl = null;
  }
}
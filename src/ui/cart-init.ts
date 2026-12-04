// src/ui/cart-init.ts
import './../styles/cart.css';
import { mountCartUI } from './cart-ui';

/**
 * À appeler au tout début de chaque page :
 * - main.ts (galerie)
 * - landing.html (via un <script type="module">)
 * - products.ts
 * - product.ts
 */
export function initCart(): void {
  // Attendre que le DOM soit prêt
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => mountCartUI());
  } else {
    mountCartUI();
  }
}
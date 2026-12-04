// src/ui/products-button.ts
import { findDonut } from '../donuts';

let container: HTMLDivElement | null = null;
let viewBtn: HTMLAnchorElement | null = null;
let productsBtn: HTMLAnchorElement | null = null;

function applyResponsivePosition(): void {
  if (!container) return;
  const isMobile = window.matchMedia('(max-width: 720px)').matches;
  if (isMobile) {
    container.style.top = '80px';
  } else {
    container.style.top = '40px';   // ← desktop encore plus haut
  }
}

export function renderProductButtons(donutId: string): void {
  const donut = findDonut(donutId);
  if (!donut) return;

  if (!container) {
    container = document.createElement('div');
    container.id = 'product-buttons-container';
    container.style.cssText = `
      position: fixed !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      top: 40px !important;
      z-index: 99999 !important;
      display: flex !important;
      gap: 10px !important;
      pointer-events: auto !important;
      visibility: visible !important;
      opacity: 1 !important;
    `;
    document.body.appendChild(container);

    applyResponsivePosition();
    window.addEventListener('resize', applyResponsivePosition);
  }

  if (!viewBtn) {
    viewBtn = document.createElement('a');
    viewBtn.id = 'view-reel-btn';
    viewBtn.textContent = 'Voir en réel →';
    viewBtn.style.cssText = `
      display: inline-block !important;
      padding: 8px 14px !important;
      background: rgba(255, 255, 255, 0.1) !important;
      border: 1px solid rgba(255, 255, 255, 0.3) !important;
      border-radius: 8px !important;
      color: #ffffff !important;
      font-family: 'Geist', sans-serif !important;
      font-size: 12px !important;
      text-decoration: none !important;
      cursor: pointer !important;
      pointer-events: auto !important;
      visibility: visible !important;
      opacity: 1 !important;
      white-space: nowrap !important;
    `;
    viewBtn.addEventListener('mouseenter', () => {
      if (viewBtn) viewBtn.style.background = 'rgba(255, 255, 255, 0.2)';
    });
    viewBtn.addEventListener('mouseleave', () => {
      if (viewBtn) viewBtn.style.background = 'rgba(255, 255, 255, 0.1)';
    });
    container.appendChild(viewBtn);
  }

  if (!productsBtn) {
    productsBtn = document.createElement('a');
    productsBtn.id = 'products-btn';
    productsBtn.textContent = 'Products →';
    productsBtn.style.cssText = `
      display: inline-block !important;
      padding: 8px 14px !important;
      background: rgba(255, 95, 168, 0.2) !important;
      border: 1px solid rgba(255, 95, 168, 0.5) !important;
      border-radius: 8px !important;
      color: #ff5fa8 !important;
      font-family: 'Geist', sans-serif !important;
      font-size: 12px !important;
      text-decoration: none !important;
      cursor: pointer !important;
      pointer-events: auto !important;
      visibility: visible !important;
      opacity: 1 !important;
      white-space: nowrap !important;
    `;
    productsBtn.addEventListener('mouseenter', () => {
      if (productsBtn) {
        productsBtn.style.background = '#ff5fa8';
        productsBtn.style.color = '#ffffff';
      }
    });
    productsBtn.addEventListener('mouseleave', () => {
      if (productsBtn) {
        productsBtn.style.background = 'rgba(255, 95, 168, 0.2)';
        productsBtn.style.color = '#ff5fa8';
      }
    });
    container.appendChild(productsBtn);
  }

  viewBtn.href = `/product.html?id=${encodeURIComponent(donut.id)}`;
  productsBtn.href = `/products.html`;

  console.log('[products-button] Boutons affichés pour', donut.id);
}
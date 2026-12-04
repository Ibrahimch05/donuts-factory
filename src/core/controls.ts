import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { beginDrag, endDrag } from './state';

export interface ControlsOptions {
  minDistance?: number;
  maxDistance?: number;
}

export function createControls(
  camera: THREE.PerspectiveCamera,
  domElement: HTMLElement,
  opts: ControlsOptions = {}
): OrbitControls {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = opts.minDistance ?? 3;
  controls.maxDistance = opts.maxDistance ?? 10;
  controls.minPolarAngle = 0.05;
  controls.maxPolarAngle = Math.PI - 0.05;
  controls.target.set(0, 0, 0);

  controls.addEventListener('start', beginDrag);
  controls.addEventListener('end', endDrag);

  // ---------------------------------------------------------------
  // FIX : empêche OrbitControls de capter les clics sur les éléments
  // HTML de l'interface (boutons, panier, ingrédients, etc.).
  // Sans ça, un clic sur un bouton déclenche aussi OrbitControls,
  // qui tente de lire des coordonnées inexistantes → erreur "reading 'x'".
  // ---------------------------------------------------------------
  const uiSelector = [
    '.label__add',
    '.label__view',
    '.label__products',
    '.label',
    '.cart',
    '.cart-toggle',
    '.cart-overlay',
    '.cart__btn',
    '.cart__remove',
    '.cart__checkout',
    '.ingredients',
    '.ingredients-toggle',
    '.mini-donut',
    '.nav',
    '.nav__item-btn',
    '.nav__emblem',
    'a',
    'button',
  ].join(',');

  const blockEvent = (e: Event): void => {
    const target = e.target;
    if (target instanceof Element && target.closest(uiSelector)) {
      e.stopImmediatePropagation();
    }
  };

  // Capture phase = avant OrbitControls (qui utilise bubble)
  domElement.addEventListener('pointerdown', blockEvent, { capture: true });
  domElement.addEventListener('mousedown', blockEvent, { capture: true });
  domElement.addEventListener('touchstart', blockEvent, { capture: true });

  return controls;
}
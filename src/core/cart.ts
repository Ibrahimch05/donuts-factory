// src/core/cart.ts
import type { DonutDef } from '../donuts';

export interface CartItem {
  id: string;
  name: string;
  price: number; // MAD
  qty: number;
  accent: string;
}

type Listener = (items: CartItem[]) => void;

const STORAGE_KEY = 'dough.cart.v1';

// Numéro WhatsApp du vendeur (format international, sans le 0 initial)
const WHATSAPP_NUMBER = '212672993742';

class CartStore {
  private items: CartItem[] = [];
  private listeners = new Set<Listener>();

  constructor() {
    this.load();
  }

  private load(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) this.items = JSON.parse(raw) as CartItem[];
    } catch {
      this.items = [];
    }
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    } catch {
      /* ignore quota errors */
    }
  }

  getItems(): CartItem[] {
    return this.items;
  }

  getTotal(): number {
    return this.items.reduce((s, i) => s + i.price * i.qty, 0);
  }

  getCount(): number {
    return this.items.reduce((s, i) => s + i.qty, 0);
  }

  add(donut: DonutDef): void {
    const existing = this.items.find((i) => i.id === donut.id);
    if (existing) {
      existing.qty += 1;
    } else {
      this.items.push({
        id: donut.id,
        name: donut.name,
        price: donut.price,
        qty: 1,
        accent: donut.accent,
      });
    }
    this.emit();
  }

  remove(id: string): void {
    this.items = this.items.filter((i) => i.id !== id);
    this.emit();
  }

  setQty(id: string, qty: number): void {
    const item = this.items.find((i) => i.id === id);
    if (!item) return;
    item.qty = Math.max(1, Math.floor(qty));
    this.emit();
  }

  clear(): void {
    this.items = [];
    this.emit();
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn([...this.items]);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(): void {
    this.save();
    const snapshot = [...this.items];
    this.listeners.forEach((fn) => fn(snapshot));
  }
}

export const cart = new CartStore();

/** Formate un prix en dirham marocain. */
export function formatMAD(n: number): string {
  return `${n.toFixed(0)} MAD`;
}

/**
 * Génère le texte du message de commande pour WhatsApp.
 */
export function generateWhatsAppOrderMessage(): string {
  const items = cart.getItems();
  if (items.length === 0) return '';

  let message = '🍩 *Nouvelle commande Dough* 🍩\n\n';

  items.forEach((item) => {
    const lineTotal = item.price * item.qty;
    message += `• ${item.qty} x ${item.name} — ${formatMAD(item.price)} = ${formatMAD(lineTotal)}\n`;
  });

  message += `\n*Total : ${formatMAD(cart.getTotal())}*`;
  message += '\n\n_Merci pour votre commande !_';

  return message;
}

/**
 * Ouvre WhatsApp avec le message pré-rempli vers le numéro du vendeur.
 */
export function sendOrderToWhatsApp(): void {
  const message = generateWhatsAppOrderMessage();
  if (!message) {
    alert('Votre panier est vide.');
    return;
  }

  const encodedMessage = encodeURIComponent(message);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

  window.open(url, '_blank');
}
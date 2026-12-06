// src/ui/label.ts
import type { DonutDef } from '../donuts';

export function createLabel(): { update: (donut: DonutDef) => void } {
  const el = document.createElement('div');
  el.className = 'label';

  const title = document.createElement('div');
  title.className = 'label__title';

  el.appendChild(title);
  document.body.appendChild(el);

  return {
    update(donut: DonutDef): void {
      title.textContent = donut.name;
      document.documentElement.style.setProperty('--accent', donut.accent);
    },
  };
}
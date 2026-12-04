// src/ui/ingredients.ts
import { findDonut } from '../donuts';

interface IngredientCategory {
  title: string;
  items: string[];
}

const INGREDIENTS: Record<string, IngredientCategory[]> = {
  glitter: [
    {
      title: 'Donuts',
      items: [
        '3 1/2 cups all-purpose flour',
        '1 3/8 cups superfine sugar',
        '1 tablespoon baking powder',
        '1/2 teaspoon fine salt',
        '9 1/2 tablespoons unsalted butter, softened',
        '2 large eggs',
        '1 5/8 cups whole milk',
        '8 1/2 tablespoons vegetable oil',
        '2 tablespoons Greek yogurt',
        '1 teaspoon vanilla extract',
        '2 drops green food gel',
      ],
    },
    {
      title: 'Ganache',
      items: [
        '7 ounces white chocolate',
        '7 tablespoons heavy cream',
        '2 drops pink food gel',
        'Edible glitter of your choice',
      ],
    },
  ],

  strawberry: [
    {
      title: 'Donuts',
      items: [
        '3 cups all-purpose flour',
        '2 teaspoons baking powder',
        '1/4 teaspoon ground nutmeg',
        '1/4 teaspoon salt',
        '2/3 cup sugar',
        '1/2 cup Land O Lakes® Half & Half',
        '1 Half Stick (1/4 cup) Land O Lakes® Butter, melted',
        '2 large Land O Lakes® Eggs',
        '1 teaspoon vanilla extract',
      ],
    },
    {
      title: 'Strawberry Sugar',
      items: [
        '2/3 cup freeze-dried strawberry slices',
        '1 cup sugar',
      ],
    },
  ],

  brulee: [
    {
      title: 'Donuts',
      items: [
        '3 cups all-purpose flour',
        '2 teaspoons baking powder',
        '1/2 teaspoon salt',
        '2/3 cup granulated sugar',
        '1/2 cup whole milk',
        '1/4 cup unsalted butter, melted',
        '2 large eggs',
        '1 teaspoon vanilla extract',
      ],
    },
    {
      title: 'Crème Brûlée Topping',
      items: [
        '1 cup heavy cream',
        '4 large egg yolks',
        '1/3 cup granulated sugar',
        '1 teaspoon vanilla bean paste',
        '2 tablespoons turbinado sugar (for torching)',
      ],
    },
  ],

  painters: [
    {
      title: 'Donuts',
      items: [
        '3 cups all-purpose flour',
        '2 teaspoons baking powder',
        '1/2 teaspoon salt',
        '2/3 cup sugar',
        '1/2 cup whole milk',
        '1/4 cup unsalted butter, melted',
        '2 large eggs',
        '1 teaspoon vanilla extract',
      ],
    },
    {
      title: 'Edible Paint Palette',
      items: [
        '1 cup powdered sugar',
        '2 tablespoons milk',
        '4 assorted food gel colors (red, blue, yellow, green)',
        'Edible paintbrushes',
      ],
    },
  ],

  kpop: [
    {
      title: 'Donuts',
      items: [
        '3 cups all-purpose flour',
        '2 teaspoons baking powder',
        '1/2 teaspoon salt',
        '2/3 cup sugar',
        '1/2 cup whole milk',
        '1/4 cup unsalted butter, melted',
        '2 large eggs',
        '1 teaspoon vanilla extract',
      ],
    },
    {
      title: 'Neon Glaze',
      items: [
        '2 cups powdered sugar',
        '3 tablespoons milk',
        '3 drops pink food gel',
        '2 drops blue food gel',
        'Edible glitter stars',
      ],
    },
  ],

  football: [
    {
      title: 'Donuts',
      items: [
        '3 cups all-purpose flour',
        '2 teaspoons baking powder',
        '1/2 teaspoon salt',
        '2/3 cup sugar',
        '1/2 cup whole milk',
        '1/4 cup unsalted butter, melted',
        '2 large eggs',
        '1 teaspoon vanilla extract',
      ],
    },
    {
      title: 'Football Decoration',
      items: [
        '1 cup white fondant',
        '1/4 cup black fondant',
        '1 tablespoon edible glue',
        '1 teaspoon powdered sugar (for dusting)',
      ],
    },
  ],

  fluff: [
    {
      title: 'Donuts',
      items: [
        '3 cups all-purpose flour',
        '2 teaspoons baking powder',
        '1/2 teaspoon salt',
        '2/3 cup sugar',
        '1/2 cup whole milk',
        '1/4 cup unsalted butter, melted',
        '2 large eggs',
        '1 teaspoon vanilla extract',
      ],
    },
    {
      title: 'Cotton Candy Fluff',
      items: [
        '2 cups cotton candy (pink and blue)',
        '1 cup marshmallow fluff',
        '1 teaspoon vanilla extract',
        'Pastel sprinkles',
      ],
    },
  ],

  earth: [
    {
      title: 'Donuts',
      items: [
        '3 cups all-purpose flour',
        '2 teaspoons baking powder',
        '1/2 teaspoon salt',
        '2/3 cup sugar',
        '1/2 cup whole milk',
        '1/4 cup unsalted butter, melted',
        '2 large eggs',
        '1 teaspoon vanilla extract',
      ],
    },
    {
      title: 'Earth Glaze',
      items: [
        '2 cups powdered sugar',
        '3 tablespoons milk',
        '2 drops blue food gel',
        '2 drops green food gel',
        '1 teaspoon edible gold dust',
      ],
    },
  ],

  space: [
    {
      title: 'Donuts',
      items: [
        '3 cups all-purpose flour',
        '2 teaspoons baking powder',
        '1/2 teaspoon salt',
        '2/3 cup sugar',
        '1/2 cup whole milk',
        '1/4 cup unsalted butter, melted',
        '2 large eggs',
        '1 teaspoon vanilla extract',
      ],
    },
    {
      title: 'Galaxy Glaze',
      items: [
        '2 cups powdered sugar',
        '3 tablespoons milk',
        '2 drops purple food gel',
        '2 drops black food gel',
        'Edible silver stars',
        'Edible glitter dust',
      ],
    },
  ],

  ice: [
    {
      title: 'Donuts',
      items: [
        '3 cups all-purpose flour',
        '2 teaspoons baking powder',
        '1/2 teaspoon salt',
        '2/3 cup sugar',
        '1/2 cup whole milk',
        '1/4 cup unsalted butter, melted',
        '2 large eggs',
        '1 teaspoon vanilla extract',
      ],
    },
    {
      title: 'Ice Glaze',
      items: [
        '2 cups powdered sugar',
        '3 tablespoons milk',
        '3 drops blue food gel',
        '1 teaspoon peppermint extract',
        'Crushed ice candy',
        'Edible snowflakes',
      ],
    },
  ],

  relic: [
    {
      title: 'Donuts',
      items: [
        '3 cups all-purpose flour',
        '2 teaspoons baking powder',
        '1/2 teaspoon salt',
        '2/3 cup sugar',
        '1/2 cup whole milk',
        '1/4 cup unsalted butter, melted',
        '2 large eggs',
        '1 teaspoon vanilla extract',
      ],
    },
    {
      title: 'Ancient Glaze',
      items: [
        '2 cups powdered sugar',
        '3 tablespoons milk',
        '2 drops brown food gel',
        '1 teaspoon edible gold dust',
        '1 teaspoon edible copper dust',
        'Crushed graham crackers',
      ],
    },
  ],

  rotten: [
    {
      title: 'Donuts',
      items: [
        '3 cups all-purpose flour',
        '2 teaspoons baking powder',
        '1/2 teaspoon salt',
        '2/3 cup sugar',
        '1/2 cup whole milk',
        '1/4 cup unsalted butter, melted',
        '2 large eggs',
        '1 teaspoon vanilla extract',
      ],
    },
    {
      title: 'Swamp Glaze',
      items: [
        '2 cups powdered sugar',
        '3 tablespoons milk',
        '2 drops green food gel',
        '2 drops yellow food gel',
        '1 teaspoon edible moss (matcha powder)',
        'Gummy worms',
      ],
    },
  ],

  donttouch: [
    {
      title: 'Donuts',
      items: [
        '3 cups all-purpose flour',
        '2 teaspoons baking powder',
        '1/2 teaspoon salt',
        '2/3 cup sugar',
        '1/2 cup whole milk',
        '1/4 cup unsalted butter, melted',
        '2 large eggs',
        '1 teaspoon vanilla extract',
      ],
    },
    {
      title: 'Chrome Glaze',
      items: [
        '2 cups powdered sugar',
        '3 tablespoons milk',
        '1 teaspoon edible silver dust',
        '1 teaspoon edible chrome powder',
        '1 tablespoon edible glitter',
      ],
    },
  ],

  cluster: [
    {
      title: 'Donuts',
      items: [
        '6 cups all-purpose flour',
        '4 teaspoons baking powder',
        '1 teaspoon salt',
        '1 1/3 cups sugar',
        '1 cup whole milk',
        '1/2 cup unsalted butter, melted',
        '4 large eggs',
        '2 teaspoons vanilla extract',
      ],
    },
    {
      title: 'Assorted Glazes',
      items: [
        '4 cups powdered sugar',
        '6 tablespoons milk',
        'Pink, blue, green, yellow food gels',
        'Assorted sprinkles',
        'Edible gold leaf (for the golden donut)',
      ],
    },
  ],
};

let panelEl: HTMLDivElement | null = null;
let toggleEl: HTMLButtonElement | null = null;

export function renderIngredients(id: string): void {
  // Supprime l'ancien panneau et bouton si présents
  if (panelEl) {
    panelEl.remove();
    panelEl = null;
  }
  if (toggleEl) {
    toggleEl.remove();
    toggleEl = null;
  }

  const categories = INGREDIENTS[id];
  if (!categories) return;

  const donut = findDonut(id);
  if (!donut) return;

  // ----- Bouton toggle (visible uniquement sur mobile) -----
  toggleEl = document.createElement('button');
  toggleEl.className = 'ingredients-toggle';
  toggleEl.type = 'button';
  toggleEl.setAttribute('aria-label', 'Afficher les ingrédients');
  toggleEl.innerHTML = `📋 Ingredients`;
  toggleEl.addEventListener('click', () => {
    const isOpen = panelEl?.classList.toggle('is-open');
    toggleEl?.classList.toggle('is-active', !!isOpen);
  });
  document.body.appendChild(toggleEl);

  // ----- Panneau d'ingrédients -----
  panelEl = document.createElement('div');
  panelEl.className = 'ingredients';
  panelEl.innerHTML = `
    <header class="ingredients__header">
      <h3 class="ingredients__title">Ingredients</h3>
      <span class="ingredients__subtitle">${donut.name}</span>
      <button class="ingredients__close" type="button" aria-label="Fermer">✕</button>
    </header>
    <div class="ingredients__body">
      ${categories
        .map(
          (cat) => `
        <section class="ingredients__section">
          <h4 class="ingredients__section-title" style="color:${donut.accent}">
            ${cat.title}
          </h4>
          <ul class="ingredients__list">
            ${cat.items.map((item) => `<li class="ingredients__item">${item}</li>`).join('')}
          </ul>
        </section>`
        )
        .join('')}
    </div>
  `;

  // Bouton "fermer" dans le header
  const closeBtn = panelEl.querySelector<HTMLButtonElement>('.ingredients__close');
  closeBtn?.addEventListener('click', () => {
    panelEl?.classList.remove('is-open');
    toggleEl?.classList.remove('is-active');
  });

  document.body.appendChild(panelEl);
}

export function clearIngredients(): void {
  if (panelEl) {
    panelEl.remove();
    panelEl = null;
  }
  if (toggleEl) {
    toggleEl.remove();
    toggleEl = null;
  }
}
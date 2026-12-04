// src/donuts/product-info.ts

export interface ProductInfo {
  heroImage: string;
  gallery: string[];
  description: string;
  ingredients: { title: string; items: string[] }[];
  specs: { label: string; value: string }[];
}

export const PRODUCT_INFO: Record<string, ProductInfo> = {
  glitter: {
    heroImage: '/products/gliter.jpg',
    gallery: ['/products/gliter.jpg'],
    description:
      "Un donut moelleux enrobé d'un glaçage rose éclatant, saupoudré de paillettes comestibles et parsemé de perles sucrées. Le contraste entre le fondant du glaçage et le croquant des paillettes en fait une gourmandise aussi belle que délicieuse. Idéal pour les anniversaires, les mariages ou simplement pour se faire plaisir.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~120 g' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait, soja' },
      { label: 'Conservation', value: '2 jours à température ambiante' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },

  strawberry: {
    heroImage: '/products/stra.jpg',
    gallery: ['/products/stra.jpg'],
    description:
      "Un donut au sucre de fraise, préparé avec de vraies fraises lyophilisées mixées avec du sucre. L'arôme naturel de la fraise est intense, sans arôme artificiel. La pâte est légèrement parfumée à la muscade pour un équilibre parfait.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~110 g' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait' },
      { label: 'Conservation', value: '2 jours à température ambiante' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },

  brulee: {
    heroImage: '/products/don.jpg',
    gallery: ['/products/don.jpg'],
    description:
      "Inspiré de la crème brûlée, ce donut cache une crème onctueuse à la vanille sous une croûte de caramel craquant, torchée à la minute. Un dessert à deux textures, à déguster immédiatement.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~130 g' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait' },
      { label: 'Conservation', value: 'À consommer le jour même' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },

  painters: {
    heroImage: '/products/painters.jpg',
    gallery: ['/products/painters.jpg', '/products/orange.jpg'],
    description:
      "Un donut recouvert d'une palette de glaçages colorés, comme une toile comestible. Chaque pièce est unique : les couleurs sont appliquées à la main au pinceau, dans un esprit artistique et ludique.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~125 g' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait' },
      { label: 'Conservation', value: '2 jours à température ambiante' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },

  kpop: {
    heroImage: '/products/kpop.jpg',
    gallery: ['/products/kpop.jpg'],
    description:
      "Un donut inspiré de la K-pop : glaçage néon, éclats de sucre colorés et paillettes en forme d'étoiles. Pétillant, vibrant et résolument pop.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~115 g' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait' },
      { label: 'Conservation', value: '2 jours à température ambiante' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },

  football: {
    heroImage: '/products/foot.jpg',
    gallery: ['/products/foot.jpg'],
    description:
      "Un donut spécialement conçu pour les fans de football : fondant noir et blanc façon ballon, fondant blanc avec pentagones noirs. Parfait pour les anniversaires sportifs et les soirées match.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~120 g' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait' },
      { label: 'Conservation', value: '2 jours à température ambiante' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },

  fluff: {
    heroImage: '/products/fluff.jpg',
    gallery: ['/products/fluff.jpg'],
    description:
      "Un donut tout en douceur, recouvert d'une barbe à papa rose et bleue fondante. Le fluff apporte une texture nuageuse irrésistible qui fond en bouche.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~105 g' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait' },
      { label: 'Conservation', value: '2 jours à température ambiante' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },

  earth: {
    heroImage: '/products/rainbow.jpg',
    gallery: ['/products/rainbow.jpg'],
    description:
      "Un donut qui représente la Terre vue de l'espace : glaçage bleu océan, taches vertes pour les continents, et une fine poussière dorée pour l'atmosphère. Un voyage autour du monde en une bouchée.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~120 g' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait' },
      { label: 'Conservation', value: '2 jours à température ambiante' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },

  space: {
    heroImage: '/products/space.jpg',
    gallery: ['/products/space.jpg'],
    description:
      "Un donut-galaxie recouvert d'un glaçage noir et violet constellé d'étoiles argentées. Une gourmandise cosmique qui donne l'impression de croquer dans la Voie lactée.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~120 g' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait' },
      { label: 'Conservation', value: '2 jours à température ambiante' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },

  ice: {
    heroImage: '/products/ice.jpg',
    gallery: ['/products/ice.jpg'],
    description:
      "Un donut glacé comme une banquise, avec un glaçage translucide bleuté et des éclats de sucre qui imitent la glace pilée. Frais et mentholé, il donne un effet 'brain freeze' garanti.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~115 g' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait' },
      { label: 'Conservation', value: '2 jours à température ambiante' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },

  relic: {
    heroImage: '/products/relic.jpg',
    gallery: ['/products/relic.jpg'],
    description:
      "Un donut qui semble sorti d'une fouille archéologique : glaçage cuivré, poudre dorée et éclats de biscuit qui évoquent les vestiges anciens. Un goût profond et caramélisé.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~130 g' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait' },
      { label: 'Conservation', value: '3 jours à température ambiante' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },

  rotten: {
    heroImage: '/products/Rotten.jpg',
    gallery: ['/products/Rotten.jpg'],
    description:
      "Un donut au glaçage vert marécageux, saupoudré de miettes de biscuit et décoré de vers en guimauve. Un clin d'œil ludique pour Halloween ou pour les amateurs de sensations fortes.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~125 g' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait' },
      { label: 'Conservation', value: '2 jours à température ambiante' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },

  donttouch: {
    heroImage: '/products/rulser.jpg',
    gallery: ['/products/rulser.jpg'],
    description:
      "Un donut au glaçage argenté miroir, presque chrome, avec une finition réfléchissante saisissante. Un dessert spectaculaire, aussi beau qu'intimidant.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~130 g' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait' },
      { label: 'Conservation', value: '2 jours à température ambiante' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },

  cluster: {
    heroImage: '/products/orange.jpg',
    gallery: ['/products/orange.jpg', '/products/rainbow.jpg'],
    description:
      "Un assortiment de mini-donuts colorés à partager : glaçages orange, rose, vert et bleu, tous préparés à la main. Idéal pour les grandes occasions et les buffets.",
    ingredients: [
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
    specs: [
      { label: 'Poids', value: '~600 g (assortiment)' },
      { label: 'Allergènes', value: 'Gluten, œufs, lait' },
      { label: 'Conservation', value: '2 jours à température ambiante' },
      { label: 'Origine', value: 'Fabriqué à la main au Maroc' },
    ],
  },
};

export function findProductInfo(id: string): ProductInfo | undefined {
  return PRODUCT_INFO[id];
}
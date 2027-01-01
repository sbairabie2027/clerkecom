// value = smiya li f la base de données, label = smiya li kat-ban
export const CATEGORY_TREE = [
  {
    value: 'toutes les catégories',
    label: 'Toutes les catégories',
    children: [
      { value: 'Gainers', children: [{ value: 'Gainers' }, { value: 'lean gainers', label: 'Lean gainers' }] },
      {
        value: 'protéines',
        label: 'Protéines',
        children: [
          {
            value: 'whey',
            label: 'Whey',
            children: [
              { value: 'whey concentrée', label: 'Whey concentrée' },
              { value: 'Whey Isolate' },
              { value: 'whey hydrolysée', label: 'Whey hydrolysée' },
            ],
          },
          { value: 'caseine', label: 'Caséine' },
        ],
      },
      {
        value: 'acides aminés',
        label: 'Acides aminés & EAA',
        children: [
          { value: 'Bcaa', label: 'BCAA' },
          { value: 'eaa', label: 'EAA' },
          { value: 'l-glutamine', label: 'L-Glutamine' },
          { value: 'arginine', label: 'Arginine' },
          { value: 'l-citruline', label: 'L-Citrulline' },
        ],
      },
      { value: 'pre workout', label: 'Pre workout' },
      { value: 'creatine', label: 'Créatine' },
      { value: 'bruleurs de graisse', label: 'Brûleurs de graisse' },
      { value: 'boosters hormonaux naturels', label: 'Boosters hormonaux naturels' },
    ],
  },
  {
    value: 'vitamine & bien etres',
    label: 'Vitamines & Bien-être',
    children: [
      { value: 'bar protein', label: 'Barres protéinées' },
      { value: 'energy drinks', label: 'Energy drinks' },
      { value: 'vitamine & minéraux', label: 'Vitamines & Minéraux' },
      { value: 'Multi vitamine', label: 'Multivitamines' },
      { value: 'Omega-3' },
      { value: 'Zinc' },
      { value: 'magnesium', label: 'Magnésium' },
    ],
  },
  {
    value: 'vêtements & accessoires',
    label: 'Vêtements & Accessoires',
    children: [
      { value: 'accessoire', label: 'Accessoires' },
      { value: 'shaker', label: 'Shaker' },
      { value: 'vêtements', label: 'Vêtements' },
    ],
  },
]

export const categoryToSlug = (category) =>
  category
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const flatten = (nodes) =>
  nodes.flatMap((node) => [node, ...flatten(node.children ?? [])])

const ALL_NODES = flatten(CATEGORY_TREE)

const findNode = (slug) =>
  ALL_NODES.find((node) => categoryToSlug(node.value) === categoryToSlug(decodeURIComponent(slug)))

const leaves = (node) => (node.children ? node.children.flatMap(leaves) : [node.value])

export const CATEGORIES = [...new Set(CATEGORY_TREE.flatMap(leaves))]
export const DEFAULT_CATEGORY = CATEGORIES[0]

export const categoryFromSlug = (slug = '') => findNode(slug)?.value ?? slug

export const categoryLabel = (slug = '') => {
  const node = findNode(slug)
  return node?.label ?? node?.value ?? slug
}

// "whey" => les 3 types dyal whey, bach tfiltrer les produits
export const categoriesForSlug = (slug = '') => {
  const node = findNode(slug)
  return node ? leaves(node) : []
}
export const CATEGORIES = [
  'Whey Protein',
  'Whey Isolate',
  'Gainers',
  'Bcaa & Eaa',
  'Fat burner',
  'Zinc',
  'Omega-3',
]

export const DEFAULT_CATEGORY = CATEGORIES[0]

export const categoryToSlug = (category) =>
  category.toLowerCase().trim().replace(/\s+/g, '-')

export const categoryFromSlug = (slug = '') =>
  CATEGORIES.find((category) => categoryToSlug(category) === slug.toLowerCase()) ?? slug

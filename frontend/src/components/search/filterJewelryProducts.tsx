import { JewelryProduct } from './types';

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function filterJewelryProducts(
  products: JewelryProduct[],
  rawQuery: string
): JewelryProduct[] {
  const query = normalize(rawQuery);
  if (!query) return [];

  const terms = query.split(/\s+/).filter(Boolean);

  return products
    .map((product) => {
      const title = normalize(product.name);
      const category = normalize(product.category ?? '');
      const material = normalize(product.material ?? '');
      const collection = normalize(product.collection ?? '');
      const description = normalize(product.description ?? '');
      const notes = normalize(product.notes ?? '');
      const haystack = `${title} ${category} ${material} ${collection} ${description} ${notes}`;

      const matchesAll = terms.every((term) => haystack.includes(term));
      if (!matchesAll) return null;

      let score = 0;
      if (title === query) score += 100;
      else if (title.startsWith(query)) score += 60;
      else if (terms.some((term) => title.includes(term))) score += 40;

      if (
        terms.some(
          (term) =>
            category.includes(term) ||
            material.includes(term) ||
            collection.includes(term)
        )
      ) {
        score += 20;
      }

      if (terms.some((term) => description.includes(term) || notes.includes(term))) {
        score += 10;
      }

      if (product.featured) {
        score += 5;
      }

      return { product, score };
    })
    .filter((item): item is { product: JewelryProduct; score: number } => item !== null)
    .sort((a, b) => b.score - a.score)
    .map(({ product }) => product);
}
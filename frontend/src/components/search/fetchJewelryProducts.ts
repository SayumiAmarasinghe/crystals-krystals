import { JewelryProduct } from './types';

const env = (import.meta as ImportMeta & {
  env: { DEV: boolean; VITE_STRAPI_URL?: string };
}).env;

const STRAPI_URL = env.DEV
  ? ''
  : (env.VITE_STRAPI_URL ?? 'https://crystals-krystals-strapi.onrender.com').replace(/\/$/, '');

// Media URLs from Strapi may be full URLs (e.g. Cloudinary) or relative paths (/uploads/...)
const MEDIA_BASE_URL = (
  env.VITE_STRAPI_URL || 'https://crystals-krystals-strapi.onrender.com'
).replace(/\/$/, '');

const COLLECTION_ENDPOINT = '/api/pieces?populate=*';

const categoryRouteMap: Record<string, string> = {
  earrings: '/shop/earrings',
  necklaces: '/shop/necklaces',
  rings: '/shop/rings',
  armcuffs: '/shop/armcuffs',
  'hair accessories': '/shop/HairAccessories',
  miscellaneous: '/shop/miscellaneous',
};

function buildPieceHref(id: string | number, category?: string): string {
  const basePath =
    (category && categoryRouteMap[category.trim().toLowerCase()]) || '/shop';
  return `${basePath}?piece=${encodeURIComponent(String(id))}`;
}

function resolveMediaUrl(rawUrl?: string): string | undefined {
  if (!rawUrl) return undefined;
  return rawUrl.startsWith('http') ? rawUrl : `${MEDIA_BASE_URL}${rawUrl}`;
}

/** Extracts plain text from Strapi Rich Text (Blocks) JSON */
function extractBlocksText(blocks: unknown): string {
  if (!Array.isArray(blocks)) return '';
  return blocks
    .map((block: any) =>
      Array.isArray(block?.children)
        ? block.children.map((child: any) => child?.text ?? '').join('')
        : ''
    )
    .join(' ')
    .trim();
}

export async function fetchJewelryProducts(): Promise<JewelryProduct[]> {
  const response = await fetch(`${STRAPI_URL}${COLLECTION_ENDPOINT}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch pieces from Strapi (${response.status})`);
  }

  const json = await response.json();

  return (json.data ?? []).map((entry: any): JewelryProduct => {
    // Supports Strapi v5 flat fields (and v4 attributes fallback)
    const attrs = entry.attributes ?? entry;

    // Photo is a multiple-image media field (`Media<'images', true>`)
    const rawPhotos: any[] = Array.isArray(attrs.Photo)
      ? attrs.Photo
      : Array.isArray(attrs.Photo?.data)
        ? attrs.Photo.data.map((item: any) => item.attributes ?? item)
        : attrs.Photo
          ? [attrs.Photo]
          : [];

    const imageUrls = rawPhotos
      .map((photo) => {
        const bestUrl: string | undefined =
          photo?.formats?.large?.url ??
          photo?.formats?.medium?.url ??
          photo?.url ??
          photo?.formats?.thumbnail?.url;
        return resolveMediaUrl(bestUrl);
      })
      .filter((url): url is string => Boolean(url));

    const firstPhoto = rawPhotos[0];
    const thumbUrl = resolveMediaUrl(
  firstPhoto?.formats?.small?.url ??
    firstPhoto?.formats?.medium?.url ??
    firstPhoto?.url
);

    // Relations: category (`api::category.category`) and material (`api::material.material`)
    const category: string =
      attrs.category?.Name ?? attrs.category?.data?.attributes?.Name ?? '';

    const material: string =
      attrs.material?.Name ?? attrs.material?.data?.attributes?.Name ?? '';

    const identifier = entry.documentId ?? entry.id;

    return {
      id: identifier,
      documentId: entry.documentId,
      name: attrs.Name ?? 'Untitled Piece',
      category: category || undefined,
      material: material || undefined,
      collection: attrs.Collection ?? '',
      description: extractBlocksText(attrs.Description),
      notes: extractBlocksText(attrs.Notes) || undefined,
      imageUrl: thumbUrl ?? imageUrls[0],
      imageUrls,
      href: buildPieceHref(identifier, category),
      featured: Boolean(attrs.featured),
    };
  });
}
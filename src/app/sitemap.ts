import { MetadataRoute } from 'next';
import { fetchCatalog } from '@/lib/store/queries';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://travio.co.uk';

  const routes = [
    '',
    '/about',
    '/app',
    '/blog',
    '/contact',
    '/get-quote',
    '/how-it-works',
    '/pricing',
    '/theft-risk-score',
    '/products/s5-protection',
    '/products/s7-protection',
    '/products/remote-immobilisation',
    '/vehicles/supercars',
    '/vehicles/luxury-suvs',
    '/vehicles/motorhomes-caravans',
    '/vehicles/motorcycles',
    '/store'
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  // Store catalogue. Only published when the catalogue came from the database —
  // the bundled seed catalogue is a rendering fallback, not live inventory, so
  // its URLs must never reach a search engine.
  const catalog = await fetchCatalog().catch(() => null);
  if (catalog?.source !== 'database') return routes;

  const categoryRoutes = catalog.categories.map((category) => ({
    url: `${baseUrl}/store/c/${category.slug}`,
    lastModified: category.updated_at ?? new Date().toISOString(),
    changeFrequency: 'weekly' as const,
    priority: category.parent_id ? 0.7 : 0.8,
  }));

  const productRoutes = catalog.products.map((product) => ({
    url: `${baseUrl}/store/p/${product.slug}`,
    lastModified: product.updated_at ?? new Date().toISOString(),
    changeFrequency: 'weekly' as const,
    priority: product.is_featured ? 0.8 : 0.6,
  }));

  return [...routes, ...categoryRoutes, ...productRoutes];
}

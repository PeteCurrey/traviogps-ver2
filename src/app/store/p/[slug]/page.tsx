import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/store/ProductView";
import { fetchProductBySlug, fetchProductReviews } from "@/lib/store/queries";
import { displayPrice, stockState } from "@/lib/store/format";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);
  if (!product) return { title: "Product not found" };

  const title = product.seo_title
    ? { absolute: product.seo_title }
    : product.name;
  const description =
    product.seo_description ??
    product.short_description ??
    product.subtitle ??
    `Buy the ${product.name} from Travio, with nationwide fitting and 24/7 UK monitoring.`;

  return {
    title,
    description,
    alternates: { canonical: `/store/p/${product.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      images: product.images?.[0]?.url ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

const AVAILABILITY: Record<string, string> = {
  in_stock: "https://schema.org/InStock",
  low_stock: "https://schema.org/LimitedAvailability",
  out_of_stock: "https://schema.org/OutOfStock",
  backorder: "https://schema.org/BackOrder",
  made_to_order: "https://schema.org/PreOrder",
};

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);
  if (!product) notFound();

  const reviews = await fetchProductReviews(product.id);
  const price = displayPrice(product);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description ?? product.subtitle ?? undefined,
    sku: product.sku ?? undefined,
    brand: { "@type": "Brand", name: product.brand ?? "Travio" },
    image: product.images?.map((i) => i.url),
    offers: {
      "@type": "Offer",
      url: `https://travio.co.uk/store/p/${product.slug}`,
      priceCurrency: "GBP",
      price: (price / 100).toFixed(2),
      availability: AVAILABILITY[stockState(product)] ?? "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(product.rating && product.review_count
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.review_count,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductView product={product} reviews={reviews} />
    </>
  );
}

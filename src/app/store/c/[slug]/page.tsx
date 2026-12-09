import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogView } from "@/components/store/CatalogView";
import { fetchCategoryBySlug } from "@/lib/store/queries";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await fetchCategoryBySlug(slug);
  if (!category) return { title: "Category not found" };

  const title = category.seo_title
    ? { absolute: category.seo_title }
    : category.name;
  const description =
    category.seo_description ??
    category.description ??
    category.headline ??
    `Shop ${category.name} at Travio. Thatcham-approved hardware with nationwide fitting and 24/7 UK monitoring.`;

  return {
    title,
    description,
    alternates: { canonical: `/store/c/${category.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      images: category.image_url ? [{ url: category.image_url }] : undefined,
    },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await fetchCategoryBySlug(slug);
  if (!category) notFound();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: category.name,
            description: category.description ?? category.headline ?? undefined,
            url: `https://travio.co.uk/store/c/${category.slug}`,
          }),
        }}
      />
      <CatalogView categorySlug={slug} />
    </>
  );
}

import type { MetadataRoute } from "next";
import { isIndexableProductSlug } from "@/features/catalog/data/product-lookup";
import { getProducts } from "@/features/catalog/server/product-repository";
import { publishedEditorialArticlePaths } from "@/features/content/data/editorial-sections";
import { sectionPagePath } from "@/features/site/data/main-page-paths";
import { getIndexableSiteOrigin } from "@/lib/site-url";

const publicPages = [
  "/",
  "/about-us",
  "/products",
  "/scales",
  "/scales/retail",
  "/scales/industrial",
  "/scales/household",
  "/scales/laboratory",
  "/platforms",
  "/platforms/indicators",
  "/platforms/structures",
  "/accessories",
  "/accessories/displays",
  "/pos",
  "/mes",
  "/solutions",
  "/solutions/erp",
  "/service",
  "/service/articles",
  "/service/technical-specification",
  "/software",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getIndexableSiteOrigin();
  if (!origin) return [];

  const products = await getProducts();
  const paths = new Set([
    ...publicPages,
    ...Array.from(publishedEditorialArticlePaths, sectionPagePath),
    ...products.flatMap(({ slug }) => (isIndexableProductSlug(slug) ? [`/products/${slug}`] : [])),
  ]);
  return [...paths].map((path) => ({ url: new URL(path, origin).href }));
}

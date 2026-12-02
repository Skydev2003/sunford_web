import type { MetadataRoute } from "next";
import { isIndexableProductSlug } from "@/features/catalog/data/product-lookup";
import {
  productSubcategoryPages,
  resolveListingSubcategory,
} from "@/features/catalog/data/product-subcategory-pages";
import { getProductCategories } from "@/features/catalog/server/product-categories";
import { getProducts } from "@/features/catalog/server/product-repository";
import { getScaleApplicationListings } from "@/features/catalog/server/scale-applications";
import { publishedEditorialArticlePaths } from "@/features/content/data/editorial-sections";
import { mesPaths } from "@/features/content/data/mes-paths";
import { softwareDownloadTopics } from "@/features/content/data/software-downloads";
import { softwareSupportPages } from "@/features/content/data/software-support";
import { solutionDetails } from "@/features/content/data/solution-details";
import { buyingGuideSlugs } from "@/features/content/data/buying-guides";
import {
  technicalManualIndex,
  technicalManualPath,
} from "@/features/content/data/technical-manuals";
import { technicalManuals } from "@/features/content/server/technical-manuals";
import { sectionPagePath } from "@/features/site/data/main-page-paths";
import { getSitemapOrigin } from "@/lib/site-url";

const publicPages = [
  "/",
  "/about-us",
  "/explore",
  "/privacy-policy-and-cookie-policy",
  "/products",
  "/scales",
  "/scales/custom-spec",
  "/platforms",
  "/platforms/custom-spec",
  "/platforms/indicators",
  "/platforms/structures",
  "/accessories",
  "/pos",
  "/solutions",
  "/service",
  "/service/articles",
  "/service/cancel-and-return/policy",
  "/service/quotation",
  "/service/technical-assistance",
  technicalManualIndex,
  "/service/warranty/policy",
  "/software",
  "/support/accessory",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSitemapOrigin();
  if (!origin) return [];

  const [products, { categories }, applications] = await Promise.all([
    getProducts(),
    getProductCategories(),
    getScaleApplicationListings(),
  ]);
  const publishedProductIds = new Set(products.map(({ id }) => id));
  const subcategoryPaths = productSubcategoryPages.flatMap((page) => {
    const category = categories.find(({ id }) => id === page.categoryId);
    const listing = category && resolveListingSubcategory(page, category, products);
    return listing?.productIds.some((id) => publishedProductIds.has(id)) ? [page.href] : [];
  });

  const paths = new Set([
    ...publicPages,
    ...Object.values(mesPaths),
    ...Object.keys(solutionDetails),
    ...subcategoryPaths,
    ...applications.map(({ slug }) => `/scales/applications/${slug}`),
    ...Object.keys(softwareDownloadTopics).map((group) => `/software/${group}`),
    ...softwareSupportPages.map(({ slug }) => `/software/download/${slug}`),
    ...Array.from(publishedEditorialArticlePaths, sectionPagePath),
    ...technicalManuals.map(({ slug }) => technicalManualPath(slug)),
    ...buyingGuideSlugs.map(technicalManualPath),
    ...products.flatMap(({ slug }) => (isIndexableProductSlug(slug) ? [`/products/${slug}`] : [])),
  ]);
  return [...paths].map((path) => ({
    url: path === "/" ? origin : new URL(path, origin).href,
  }));
}

import "server-only";
import sourceProducts from "../data/products.json";
import sourcePages from "../data/pages.json";
import type { SourcePage, SourceProduct } from "../types";
import { products as curated } from "@/features/catalog/data/products";
import { productSources } from "@/features/catalog/data/product-sources";
import { getDocuments } from "@/features/site/server/documents";
import { publicPath } from "../data/public-paths.mjs";
import { solutions, solutionsIndex } from "../data/solutions";
import { warehouseContentPage } from "../data/warehouse-content";
import {
  featuredEditorialArticles,
  getEditorialSection,
  legacyEditorialArticlesPath,
  publishedEditorialArticlePaths,
} from "../data/editorial-sections";
import { getProducts } from "@/features/catalog/server/product-repository";
import { legacySoftwareCatalogPath } from "@/features/home/data/brand";
import { contactPath, legacyContactPath } from "../data/contact-route";
import { technicalManualIndex, technicalManualTitle } from "../data/technical-manuals";
import { sectionPagePath } from "@/features/site/data/main-page-paths";

export { getSnapshotProducts } from "../data/catalog-snapshot";

export const importedProducts = sourceProducts as SourceProduct[];
export const importedPages = [...sourcePages, solutionsIndex, ...solutions] as SourcePage[];
const normalize = (value: string) => publicPath(value).replace(/\/$/, "").toLowerCase();

function mergePages(documents: Awaited<ReturnType<typeof getDocuments>>): SourcePage[] {
  const visible = documents.filter((row) => !row.deletedAt && row.data.published !== false);
  const originals = importedPages.filter(
    (page) =>
      !documents.some(
        (row) =>
          row.data.sourcePath && normalize(String(row.data.sourcePath)) === normalize(page.path),
      ),
  );
  const edited = visible.map((row): SourcePage => {
    const data = row.data;
    const original = importedPages.find((page) => page.path === data.sourcePath);
    const images = (data.images as { image: string }[]).map((image) => image.image);
    return {
      ...original,
      path: String(data.path),
      title: String(data.title),
      kind: data.kind as SourcePage["kind"],
      sourceUrl: original?.sourceUrl ?? String(data.path),
      html: String(data.html),
      text: String(data.html).replace(/<[^>]*>/g, " "),
      images,
      videos: data.videos as SourcePage["videos"],
      productIds: (data.productIds as { id: string }[]).map((product) => product.id),
      productHandles: [],
      collectionIds: original?.collectionIds ?? [],
      hasSourcePlaceholder: false,
      managed: true,
    };
  });
  return [
    ...edited.sort(
      (a, b) =>
        Number(visible.find((row) => row.data.path === a.path)?.data.order ?? 0) -
        Number(visible.find((row) => row.data.path === b.path)?.data.order ?? 0),
    ),
    ...originals,
  ];
}
export async function getContentPages(): Promise<SourcePage[]> {
  const products = await getProducts();
  return mergePages(await getDocuments("page")).flatMap((page) => {
    if (normalize(page.path) === legacySoftwareCatalogPath) return [];
    const editorial = getEditorialSection(page.path);
    if (editorial) {
      if (editorial.path !== page.path && page.path !== legacyEditorialArticlesPath) return [];
      return [{ ...page, path: editorial.path, title: editorial.title, kind: "page", images: [] }];
    }
    if (page.kind === "article")
      return publishedEditorialArticlePaths.has(normalize(page.path)) ? [page] : [];
    if (sectionPagePath(page.path) === technicalManualIndex) {
      return [
        {
          ...warehouseContentPage(page, products, false),
          path: technicalManualIndex,
          title: technicalManualTitle,
        },
      ];
    }
    return [warehouseContentPage(page, products, false)];
  });
}
export async function getContentPageIndex(): Promise<Record<string, SourcePage>> {
  const documents = await getDocuments("page");
  const pages = mergePages(documents);
  const index: Record<string, SourcePage> = {};
  for (const page of pages) {
    const key = normalize(page.path);
    if (!index[key]) index[key] = page;
  }
  for (const solution of solutions) {
    const sourcePath = decodeURIComponent(new URL(solution.sourceUrl).pathname);
    index[normalize(sourcePath)] = index[normalize(solution.path)];
  }
  for (const document of documents) {
    if (document.deletedAt || document.data.published === false) continue;
    const page = index[normalize(String(document.data.path))];
    if (!page) continue;
    for (const alias of [
      String(document.data.sourcePath ?? ""),
      ...((document.data.aliases as string[] | undefined) ?? []),
    ])
      if (alias) index[normalize(alias)] = page;
  }
  const aliases: Record<string, string> = {
    "/product/scales": "/Product/Digital-weighing",
    "/product/production-weighing-systems": "/Product/MES",
    "/product/pos-scale-integration": "/Product/POS",
  };
  for (const [alias, target] of Object.entries(aliases))
    if (index[normalize(target)]) index[normalize(alias)] = index[normalize(target)];
  return index;
}
export async function getContentPage(path: string) {
  const page = (await getContentPageIndex())[normalize(path)] as SourcePage | undefined;
  if (page?.kind === "article")
    return publishedEditorialArticlePaths.has(normalize(page.path)) ? page : undefined;
  // The built-in service page does not project Warehouse data.
  if (page?.path === "/service" && page.kind === "page" && !page.managed) return page;
  return page ? warehouseContentPage(page, await getProducts()) : undefined;
}

export async function getFeaturedEditorialArticles() {
  const pages = await getContentPageIndex();
  return featuredEditorialArticles.flatMap(({ path, cover, summary }) => {
    const page = pages[path];
    return page?.kind === "article"
      ? [{ ...page, path: sectionPagePath(page.path), cover, summary }]
      : [];
  });
}

export function getSourceProduct(slug: string) {
  const seed = curated.find((product) => product.slug === slug || product.id === slug);
  const sourceId = seed && productSources[seed.id]?.split("/").at(-1);
  return importedProducts.find(
    (product) => product.sourceId.toLowerCase() === (sourceId ?? slug).toLowerCase(),
  );
}

export async function getPageSearchIndex() {
  return (await getContentPages())
    .filter((page) => page.kind !== "product" && page.path !== "/")
    .map(({ path, title }) => ({
      path: normalize(path) === legacyContactPath ? contactPath : sectionPagePath(path),
      title,
    }));
}

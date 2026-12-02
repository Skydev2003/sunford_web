import type { ClientProduct } from "../types";
import { catalogModelLabel } from "./catalog-card-names";
import type { ProductCategory } from "./mock-categories";
import type { ProductListingFeature } from "./product-listing-features";

export type CatalogEntry = { model: string; product?: ClientProduct };
export const catalogListingPageSize = 24;

export function getCatalogEntries(
  products: ClientProduct[],
  cardNames: Record<string, string>,
  category?: ProductCategory,
  subcategory?: ProductCategory["subcategories"][number],
): CatalogEntry[] {
  if (subcategory?.entries) {
    const productsById = new Map(products.map((product) => [product.id, product]));
    return subcategory.entries.map(({ model, productId }) => ({
      model: catalogModelLabel(model),
      product: productsById.get(productId ?? ""),
    }));
  }
  const selected = category && new Set(subcategory?.productIds ?? category.productIds);
  const entries: CatalogEntry[] = products
    .filter(({ id }) => !selected || selected.has(id))
    .map((product) => ({ model: cardNames[product.id] ?? product.name, product }));
  if (
    !subcategory &&
    category &&
    ["scales", "platforms", "indicators", "accessories"].includes(category.id)
  ) {
    const missing = new Set(
      category.subcategories
        .flatMap(({ entries }) => entries ?? [])
        .filter(({ productId }) => !productId)
        .map(({ model }) => model),
    );
    entries.push(...Array.from(missing, (model) => ({ model })));
  }
  return entries.sort(
    (a, b) => Number(Boolean(b.product?.featured)) - Number(Boolean(a.product?.featured)),
  );
}

export function filterCatalogEntries(
  entries: CatalogEntry[],
  features: ProductListingFeature[],
  query = "",
) {
  return entries.filter(
    ({ model, product }) =>
      features.every(({ productIds }) => Boolean(product && productIds.includes(product.id))) &&
      `${model} ${product?.warehouseSku ?? ""} ${product?.name ?? ""} ${product?.warehouseName ?? ""} ${product?.subtitle ?? ""} ${product?.description ?? ""}`
        .toLowerCase()
        .includes(query),
  );
}

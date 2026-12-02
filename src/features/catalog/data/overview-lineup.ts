import type { ClientProduct, ProductCardData } from "../types";
import { selectComponentShowcase } from "./component-showcase";

const productPhotos: Record<string, string> = {
  "acs30-jc21": "/images/products/acs30-jc21-cutout.png",
  wps10ks: "/images/products/wps10ks.png",
  feh5ks: "/images/products/feh5ks.png",
};

export const catalogProductPhoto = (
  product: Pick<ProductCardData, "id" | "image" | "warehouseSku">,
) => (product.warehouseSku ? product.image : productPhotos[product.id] || product.image);

export function getOverviewLineup(
  products: ClientProduct[],
  categoryLineup: boolean,
  categoryId?: string,
) {
  const componentPhotos = new Map(
    (categoryId === "indicators" || categoryId === "platforms"
      ? selectComponentShowcase(products)
      : []
    ).map(({ product, photo }) => [product.id, photo]),
  );
  const hasPhoto = (product: ClientProduct) =>
    Boolean(
      categoryLineup
        ? catalogProductPhoto(product) || product.fallbackImage || componentPhotos.has(product.id)
        : product.image,
    );
  const pictured = products.filter(hasPhoto);
  const featuredFirst = [
    ...pictured.filter(({ featured }) => featured),
    ...pictured.filter(({ featured }) => !featured),
  ];
  const lineup = categoryLineup
    ? [...featuredFirst, ...products.filter((product) => !hasPhoto(product))]
    : featuredFirst.slice(0, 6);
  return { componentPhotos, featuredFirst, lineup };
}

export function filterOverviewLineup(
  lineup: ClientProduct[],
  ...filters: (readonly string[] | undefined)[]
) {
  const selected = filters.flatMap((ids) => (ids ? [new Set(ids)] : []));
  const shown = new Set<string>();
  return lineup.filter(({ id, slug }) => {
    if (shown.has(slug) || selected.some((ids) => !ids.has(id))) return false;
    shown.add(slug);
    return true;
  });
}

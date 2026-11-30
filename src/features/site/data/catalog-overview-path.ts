import { isProductCategoryPath } from "@/features/catalog/data/category-paths";
import {
  platformIndicatorsPath,
  platformStructuresPath,
} from "@/features/catalog/data/catalog-overview-features";

export function isCatalogOverviewPath(pathname: string) {
  return (
    pathname === "/products" ||
    pathname === platformIndicatorsPath ||
    pathname === platformStructuresPath ||
    isProductCategoryPath(pathname)
  );
}

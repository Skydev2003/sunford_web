import type { OverviewRequest } from "@/features/catalog/data/catalog-overview-features";
import {
  ProductCategoryOverview,
  productCategoryMetadata,
} from "@/features/catalog/components/product-category-overview";

import { getCategoryOverviewData } from "@/features/catalog/server/overview-feature";

export const instant = false;
export const metadata = productCategoryMetadata("accessories");

export default async function Page({ searchParams }: { searchParams: OverviewRequest }) {
  const data = await getCategoryOverviewData("accessories", searchParams);
  return <ProductCategoryOverview categoryId="accessories" {...data} />;
}

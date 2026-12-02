import type { OverviewRequest } from "@/features/catalog/data/catalog-overview-features";
import {
  ProductCategoryOverview,
  productCategoryMetadata,
} from "@/features/catalog/components/product-category-overview";

import { getCategoryOverviewData } from "@/features/catalog/server/overview-feature";

export const instant = false;
export const metadata = productCategoryMetadata("scales");

export default async function Page({ searchParams }: { searchParams: OverviewRequest }) {
  const data = await getCategoryOverviewData("scales", searchParams);
  return <ProductCategoryOverview categoryId="scales" {...data} />;
}

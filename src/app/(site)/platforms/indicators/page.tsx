import {
  ProductCategoryOverview,
  productCategoryMetadata,
} from "@/features/catalog/components/product-category-overview";
import {
  platformIndicatorsPath,
  type OverviewRequest,
} from "@/features/catalog/data/catalog-overview-features";

import { getCategoryOverviewData } from "@/features/catalog/server/overview-feature";

export const instant = false;

export function generateMetadata() {
  return productCategoryMetadata("indicators", platformIndicatorsPath);
}

export default async function Page({ searchParams }: { searchParams: OverviewRequest }) {
  const data = await getCategoryOverviewData("indicators", searchParams);
  return <ProductCategoryOverview categoryId="indicators" {...data} />;
}

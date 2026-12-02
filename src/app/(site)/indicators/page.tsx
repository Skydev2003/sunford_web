import {
  ProductCategoryOverview,
  productCategoryMetadata,
} from "@/features/catalog/components/product-category-overview";
import { getCategoryOverviewData } from "@/features/catalog/server/overview-feature";

export const ensureStatic = "navigation";
export const metadata = productCategoryMetadata("indicators");

export default async function Page() {
  const data = await getCategoryOverviewData("indicators");
  return <ProductCategoryOverview categoryId="indicators" {...data} />;
}

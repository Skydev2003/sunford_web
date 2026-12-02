import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { ProductsOverview } from "@/features/catalog/components/products-overview";
import { ProductsIndexContent } from "@/features/catalog/components/products-index-content";
import { getProductCategories } from "@/features/catalog/server/product-categories";
import { getPublishedScaleShelf } from "@/features/catalog/server/featured-scale-shelf";
import { getSettings } from "@/features/site/server/documents";
import {
  defaultNavigation,
  defaultNavigationExtras,
  resolveNavigationItems,
} from "@/features/site/data/navigation";
import { catalogPageTitles } from "@/features/site/data/site-menu-labels";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: catalogPageTitles["/products"],
  alternates: { canonical: getSiteUrl("/products") },
};

// ฝั่ง Server ดึงรายการสินค้า หมวดสินค้า และข้อมูลประกอบก่อนสร้างหน้า /products
export default async function ProductsPage() {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  const [catalog, navigation, publishedScales] = await Promise.all([
    getProductCategories(),
    getSettings("navigation", { items: defaultNavigation, ...defaultNavigationExtras }),
    getPublishedScaleShelf(),
  ]);
  const { products, categories, cardNames, readySubcategoryHrefs } = catalog;
  return (
    <ProductsOverview
      indexContent={
        // ส่งเนื้อหาที่ Server เรนเดอร์ให้ ProductsOverview ผ่าน prop ชื่อ indexContent
        <ProductsIndexContent
          products={products}
          categories={categories}
          publishedScales={publishedScales}
        />
      }
      products={products}
      categories={categories}
      cardNames={cardNames}
      navigation={resolveNavigationItems(navigation.items)}
      readySubcategoryHrefs={readySubcategoryHrefs}
    />
  );
}

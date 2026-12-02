import type { Metadata } from "next";
import { ScaleSpecBuilder } from "@/features/content/components/scale-spec-builder";
import styles from "@/features/content/components/indicator-platform-compatibility-page.module.css";
import { pricedProducts } from "@/features/catalog/data/quotation";
import { scaleSpecBuilderPath } from "@/features/catalog/data/scale-spec-builder-path";
import { getProducts } from "@/features/catalog/server/product-repository";
import { catalogPageTitles } from "@/features/site/data/site-menu-labels";
import { getSiteUrl } from "@/lib/site-url";

export function generateMetadata(): Metadata {
  const title = "จัดสเปคเครื่องชั่งและอุปกรณ์เสริม";
  const description = "เลือกรุ่นเครื่องชั่งและอุปกรณ์เสริม SUNFORD เพื่อเตรียมใบเสนอราคา";
  const canonical = getSiteUrl(scaleSpecBuilderPath);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical },
  };
}

export default async function ScaleSpecBuilderPage() {
  const products = pricedProducts(await getProducts()).filter(
    ({ categoryId }) => categoryId === "scales" || categoryId === "accessories",
  );

  return (
    <main id="main-content" className={styles.page}>
      <header className="content-heading">
        <h1>{catalogPageTitles[scaleSpecBuilderPath]}</h1>
      </header>
      {products.length > 0 ? (
        <ScaleSpecBuilder products={products} />
      ) : (
        <p>ยังไม่มีเครื่องชั่งหรืออุปกรณ์เสริมที่ออกใบเสนอราคาออนไลน์ได้</p>
      )}
    </main>
  );
}

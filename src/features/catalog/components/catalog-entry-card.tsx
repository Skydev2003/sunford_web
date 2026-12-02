import { Package } from "lucide-react";
import type { CatalogEntry } from "../data/catalog-entries";
import type { ProductReturnContext } from "../data/product-subcategory-pages";
import { CatalogProductCard } from "./catalog-product-card";
import cardStyles from "./product-browser.module.css";
import styles from "./product-category-mock.module.css";

export function CatalogEntryCard({
  entry: { product, model },
  directory,
  prioritizeImage,
  preloadImageMedia,
  imagePreviews,
  returnContext,
}: {
  entry: CatalogEntry;
  directory: boolean;
  prioritizeImage?: boolean;
  preloadImageMedia?: string;
  imagePreviews?: Record<string, string>;
  returnContext?: ProductReturnContext;
}) {
  if (!product) {
    return (
      <article className={`${cardStyles.card} ${styles.mockCard}`} data-mock-product="true">
        <div className={styles.mockArt}>
          <Package size={54} strokeWidth={1.2} aria-hidden="true" />
          <span className={styles.mockBadge}>Mock</span>
        </div>
        <h3>{model}</h3>
      </article>
    );
  }
  return (
    <CatalogProductCard
      categoryLift={directory}
      directory={directory}
      prioritizeImage={prioritizeImage}
      preloadImageMedia={preloadImageMedia}
      imageBlurDataURL={imagePreviews?.[product.image]}
      returnContext={returnContext}
      product={{ ...product, name: product.warehouseSku ? product.name : model }}
    />
  );
}

import Link from "next/link";
import { ProductImage } from "@/components/ui/product-image";
import type { ProductCardData } from "../types";
import { catalogProductPhoto } from "../data/overview-lineup";
import { CatalogCompareButton } from "./catalog-compare-button";
import { ProductCardCaption } from "./product-card-caption";
import styles from "./product-browser.module.css";

export function CatalogProductCard({
  product,
  headingLevel = 3,
  categoryLift = false,
  directory = false,
  prioritizeImage = false,
  preloadImageMedia,
  imageBlurDataURL,
  returnContext,
}: {
  product: ProductCardData;
  headingLevel?: 2 | 3;
  categoryLift?: boolean;
  directory?: boolean;
  prioritizeImage?: boolean;
  preloadImageMedia?: string;
  imageBlurDataURL?: string;
  returnContext?: import("../data/product-subcategory-pages").ProductReturnContext;
}) {
  const href = `/products/${product.slug}${returnContext ? `?from=${returnContext}` : ""}`;
  return (
    <article
      className={styles.card}
      data-model-only
      data-category-lift={categoryLift || undefined}
      data-directory-card={directory || undefined}
    >
      <Link href={href} className={styles.image} prefetch>
        <ProductImage
          placeholder="product"
          progressive={categoryLift}
          prioritize={prioritizeImage}
          preloadMedia={preloadImageMedia}
          blurDataURL={imageBlurDataURL}
          src={catalogProductPhoto(product)}
          fallbackSrc={product.fallbackImage}
          alt={`SUNFORD ${product.name}`}
          fill
          sizes={
            directory
              ? "(width < 24rem) 90vw, (width < 64rem) 46vw, 22vw"
              : "(width < 40rem) 45vw, (width < 80rem) 30vw, 22vw"
          }
        />
      </Link>
      <CatalogCompareButton id={product.id} name={product.name} />
      <ProductCardCaption
        className={styles.copy}
        headingLevel={headingLevel}
        href={href}
        name={product.name}
        highlight={product.highlight}
        price={product.price}
      />
    </article>
  );
}

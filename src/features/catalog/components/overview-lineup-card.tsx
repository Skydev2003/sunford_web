import Link from "next/link";
import { ProductImage } from "@/components/ui/product-image";
import type { ClientProduct } from "../types";
import { catalogProductPhoto } from "../data/overview-lineup";
import { ProductCardCaption } from "./product-card-caption";
import styles from "./products-overview.module.css";

export function OverviewLineupCard({
  product,
  name,
  index,
  categoryLineup,
  componentPhoto,
  initial,
}: {
  product: ClientProduct;
  name: string;
  index: number;
  categoryLineup: boolean;
  componentPhoto?: string;
  initial: boolean;
}) {
  const photo = catalogProductPhoto(product) || componentPhoto;
  const fallbackPhoto = componentPhoto || product.fallbackImage;
  return (
    <li
      className={styles.productTile}
      data-scroll-reveal={categoryLineup ? "shelf" : undefined}
      data-scroll-reveal-order={categoryLineup ? index % 4 : undefined}
    >
      <Link
        href={`/products/${product.slug}`}
        prefetch
        className={styles.lineupLink}
        aria-label={`ดูรายละเอียด ${name}`}
      >
        <div className={styles.lineupArt}>
          {categoryLineup && !photo && !fallbackPhoto ? (
            <span className={styles.lineupPlaceholder}>ยังไม่มีภาพสินค้า</span>
          ) : (
            <>
              <ProductImage
                placeholder="product"
                progressive
                eager={categoryLineup && initial && index < 4}
                prioritize={!categoryLineup && initial && index < 6}
                src={photo}
                fallbackSrc={fallbackPhoto}
                alt={`SUNFORD ${name}`}
                fill
                sizes={
                  categoryLineup
                    ? "(min-width: 67.5rem) calc((50vw + 27rem) / 3.75), (min-width: 64rem) max(16rem, calc((100vw - 6.75rem) / 3.75)), (min-width: 48rem) clamp(16rem, 34vw, 21rem), min(76vw, 18rem)"
                    : "(max-width: 736px) min(calc(100vw - 60px), 309px), 313px"
                }
              />
              {categoryLineup && (
                <span className={`${styles.lineupPlaceholder} ${styles.lineupError}`}>
                  ยังไม่มีภาพสินค้า
                </span>
              )}
            </>
          )}
        </div>
        <ProductCardCaption
          className={styles.lineupCopy}
          name={name}
          highlight={product.highlight}
          price={product.price}
        />
      </Link>
    </li>
  );
}

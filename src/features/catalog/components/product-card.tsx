import { ProductImage } from "@/components/ui/product-image";
import Link from "next/link";
import type { ProductCardData } from "../types";
import { CatalogCompareButton } from "./catalog-compare-button";
import { ProductCardCaption } from "./product-card-caption";

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <article className="product-card">
      <CatalogCompareButton id={product.id} name={product.name} withTooltip />
      <Link href={`/products/${product.slug}`} className="product-card-image">
        <ProductImage
          placeholder="product"
          src={product.image}
          fallbackSrc={product.fallbackImage}
          alt={`SUNFORD ${product.name}`}
          fill
          sizes="(width < 40rem) 90vw, (width < 64rem) 45vw, 30vw"
        />
      </Link>
      <ProductCardCaption
        className="product-card-copy"
        href={`/products/${product.slug}`}
        name={product.name}
        highlight={product.highlight}
        price={product.price}
      />
    </article>
  );
}

import "server-only";

import type { ComponentProps } from "react";
import { catalogListingPageSize } from "../data/catalog-entries";
import { ProductCard } from "./product-card";
import { ProductCatalog } from "./product-catalog";

export function ServerProductCatalog(
  props: Omit<ComponentProps<typeof ProductCatalog>, "initialCards">,
) {
  const { products, full } = props;
  const initialProducts = full
    ? products.slice(0, catalogListingPageSize)
    : products.filter((product) => product.featured).slice(0, 3);
  return (
    <ProductCatalog
      {...props}
      initialCards={initialProducts.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    />
  );
}

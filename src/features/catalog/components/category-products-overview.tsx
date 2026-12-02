import "server-only";
import type { ComponentProps } from "react";
import { filterOverviewLineup, getOverviewLineup } from "../data/overview-lineup";
import { OverviewLineupCard } from "./overview-lineup-card";
import { ProductsOverview } from "./products-overview";

export function CategoryProductsOverview(props: ComponentProps<typeof ProductsOverview>) {
  const { products, cardNames, categoryId, overviewFeature } = props;
  const { lineup, componentPhotos } = getOverviewLineup(products, true, categoryId);
  const initialLineup = filterOverviewLineup(lineup, overviewFeature?.productIds).map(
    (product, index) => (
      <OverviewLineupCard
        key={product.id}
        product={product}
        name={cardNames[product.id] ?? product.name}
        index={index}
        categoryLineup
        componentPhoto={componentPhotos.get(product.id)}
        initial
      />
    ),
  );
  return <ProductsOverview {...props} initialLineup={initialLineup} />;
}

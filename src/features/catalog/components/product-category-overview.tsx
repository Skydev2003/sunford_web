import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { catalogPageTitle } from "@/features/site/data/site-menu-labels";
import { productCategoryPath, type ProductCategorySlug } from "../data/category-paths";
import { productCategoryDefinitions } from "../data/mock-categories";
import { AccessoriesOverview } from "./accessories-overview";
import { IndicatorsOverview } from "./indicators-overview";
import { PlatformsOverview } from "./platforms-overview";
import { POSOverview } from "./pos-overview";
import { ScalesOverview } from "./scales-overview";
import type { OverviewRequest } from "../data/catalog-overview-features";
import { getOverviewFeature } from "../server/overview-feature";

const categoryOverviews = {
  scales: ScalesOverview,
  indicators: IndicatorsOverview,
  platforms: PlatformsOverview,
  pos: POSOverview,
  accessories: AccessoriesOverview,
};

export function productCategoryMetadata(
  categoryId: ProductCategorySlug,
  path = productCategoryPath(categoryId),
  titleOverride?: string,
  descriptionOverride?: string,
): Metadata {
  const title =
    titleOverride ??
    catalogPageTitle(
      productCategoryPath(categoryId),
      productCategoryDefinitions.find(({ id }) => id === categoryId)!.label,
    );
  const canonical = getSiteUrl(path);
  const description =
    descriptionOverride ??
    (categoryId === "indicators"
      ? "เลือกอินดิเคเตอร์แท่นชั่ง SUNFORD ตามงานชั่งในโรงงานหรือหน้าร้าน เทียบการกันน้ำและการเชื่อมต่อ พร้อมคู่มือตรวจความเข้ากันได้กับแท่นชั่ง"
      : undefined);
  return {
    title,
    ...(description ? { description } : {}),
    alternates: { canonical },
    openGraph: { title: `${title} | SUNFORD`, description, url: canonical },
  };
}

export function ProductCategoryOverview({
  categoryId,
  searchParams,
}: {
  categoryId: ProductCategorySlug;
  searchParams?: OverviewRequest;
}) {
  const Overview = categoryOverviews[categoryId];
  const overviewFeature = searchParams && readOverviewFeature(categoryId, searchParams);
  return <Overview overviewFeature={overviewFeature} />;
}

async function readOverviewFeature(categoryId: ProductCategorySlug, searchParams: OverviewRequest) {
  const { feature, type, group } = (await searchParams) ?? {};
  const selection = categoryId === "platforms" ? type : feature;
  if (typeof selection === "string" && selection)
    return getOverviewFeature(categoryId, selection, typeof group === "string" ? group : undefined);
}

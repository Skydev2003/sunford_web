import { PrimaryNavigation } from "@/components/layout/primary-navigation";
import { PrimaryNavigationLinks } from "@/components/layout/primary-navigation-links";
import { getNavbarListingFeatures } from "@/features/catalog/server/navbar-listing-features";
import { getSettings } from "../server/documents";
import {
  defaultNavigation,
  defaultNavigationExtras,
  resolveNavigationItems,
} from "../data/navigation";
import { defaultSite } from "../data/settings";
import {
  getDisabledNavigationDestinations,
  getHeaderNavigationItems,
} from "../data/primary-navigation";
import { getProductNavigationCategories } from "@/features/catalog/server/product-repository";

export async function SiteHeader() {
  const [navigation, site, productCategories] = await Promise.all([
    getSettings("navigation", { items: defaultNavigation, ...defaultNavigationExtras }),
    getSettings("site", defaultSite),
    getProductNavigationCategories().catch(() => ({})),
  ]);
  const items = resolveNavigationItems(navigation.items);
  const headerNavigation = getHeaderNavigationItems(items);
  const disabledHrefs = [...getDisabledNavigationDestinations(items)];
  return (
    <PrimaryNavigation
      headerNavigation={headerNavigation}
      desktopLinks={<PrimaryNavigationLinks items={headerNavigation} />}
      mobileLinks={<PrimaryNavigationLinks items={headerNavigation} mobile />}
      site={site}
      productCategories={productCategories}
      listingFeatures={getNavbarListingFeatures(disabledHrefs).catch(() => ({}))}
    />
  );
}

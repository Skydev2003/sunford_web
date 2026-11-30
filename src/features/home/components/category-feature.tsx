import { Suspense } from "react";
import { getBundledSettings } from "@/features/site/server/documents";
import { showcaseDefaults } from "@/features/site/data/settings";
import { defaultHomeImages, type HomeImages } from "../data/image-slots";
import { platformIndicatorsPath } from "@/features/catalog/data/catalog-overview-features";
import { CategoryFeatureBelt, CategoryFeaturePanels } from "./category-feature-panels";
import { getCatalogPage } from "@/features/catalog/server/catalog-page";
import { productFeatureEntries } from "../data/category-feature-items";
import { getBundledHomeImages } from "../server/home-images";
import { getHomeProducts } from "../server/home-products";

export const categoryFeatureShowcaseDefaults = {
  ...showcaseDefaults,
  digitalDescription:
    "เครื่องชั่งดิจิทัล แม่นยำ ทนทาน ครอบคลุมทุกการใช้งานจากโรงงานถึงบ้าน ใช้งานง่าย ตอบโจทย์ทุกความต้องการ",
  accessoriesDescription:
    "เพิ่มศักยภาพระบบด้วยอุปกรณ์เสริมคุณภาพ เชื่อมต่อเครื่องพิมพ์ จอแสดงผล และระบบ POS ได้อย่างลงตัว รองรับทุกการใช้งานทางธุรกิจ",
};

type ShowcaseCopy = typeof categoryFeatureShowcaseDefaults;

function buildCategoryCards(copy: ShowcaseCopy, resolvedImages: HomeImages) {
  const defaults = defaultHomeImages();
  return [
    {
      id: "scales",
      path: "/products",
      href: "/scales",
      title: "เครื่องชั่ง",
      description: copy.digitalDescription,
      image: resolvedImages.digital ?? defaults.digital ?? "",
    },
    {
      id: "accessories",
      path: "/product/scale-accessories",
      href: "/accessories",
      title: "อุปกรณ์เสริม",
      description: copy.accessoriesDescription,
      image: resolvedImages.accessories ?? defaults.accessories ?? "",
    },
    {
      id: "platforms",
      path: "/product/scale-platforms",
      href: "/platforms",
      title: "โครงสร้างแท่นชั่ง",
      description: "แท่นชั่งตั้งโต๊ะ แท่นชั่งตั้งพื้น แท่นชั่งขนาดใหญ่",
      image: "/images/pd/platform-spotlight.webp",
    },
    {
      id: "indicators",
      path: "/Indicator",
      href: platformIndicatorsPath,
      title: "อินดิเคเตอร์แท่นชั่ง",
      description: "ห้องปฏิบัติการ อุตสาหกรรม พาณิชยกรรมและบริการ",
      image: "/images/pd/indicator-spotlight.webp",
    },
  ] as const;
}

async function CategoryFeatureLiveBelt({ paths }: { paths: readonly string[] }) {
  const products = await getHomeProducts();
  const entriesByCategory = await Promise.all(
    paths.map(async (path) => {
      const catalog = await getCatalogPage(path, products);
      return productFeatureEntries(catalog?.products ?? []);
    }),
  );
  return <CategoryFeatureBelt entriesByCategory={entriesByCategory} />;
}

export function CategoryFeature() {
  const copy = getBundledSettings("showcase", categoryFeatureShowcaseDefaults);
  const resolvedImages = getBundledHomeImages();
  const cards = buildCategoryCards(copy, resolvedImages);
  const baseItems = cards.map((card) => ({
    ...card,
    companionImage:
      card.id === "accessories" && !resolvedImages.accessories
        ? "/images/pd/RYG-POLE.png"
        : undefined,
  }));

  return (
    <CategoryFeaturePanels
      key={baseItems.map((item) => `${item.image}|${item.companionImage ?? ""}`).join("|")}
      items={baseItems}
      belt={
        <Suspense fallback={null}>
          <CategoryFeatureLiveBelt paths={cards.map((card) => card.path)} />
        </Suspense>
      }
    />
  );
}

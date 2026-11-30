import type { Metadata } from "next";
import { Suspense } from "react";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { Hero } from "@/features/home/components/hero";
import { SectionTwoVideo } from "@/features/home/components/section-two-video";
import { HomeMotion } from "@/features/home/components/home-motion";
import { ProductSpotlight } from "@/features/home/components/product-spotlight";
import { SunfordStories, SunfordVideos } from "@/features/home/components/source-showcase";
import { ProductCatalog } from "@/features/catalog/components/product-catalog";
import { CategoryFeature } from "@/features/home/components/category-feature";
import { BrandStory } from "@/features/home/components/sections";
import { getHomeProducts } from "@/features/home/server/home-products";
import { getHomeImages, getHomeLinkTargets } from "@/features/home/server/home-images";
import { getBundledSettings, getSettings } from "@/features/site/server/documents";
import { defaultHero, defaultSite, catalogDefaults } from "@/features/site/data/settings";
import { heroSlideData } from "@/features/home/data/hero-slides";
import { companyIntro } from "@/features/home/data/brand";
import {
  buildHomeStructuredData,
  serializeJsonLd,
} from "@/features/home/data/home-structured-data";
import { getClientProducts } from "@/features/catalog/server/client-products";
import { getSiteUrl } from "@/lib/site-url";
import styles from "@/features/home/components/home-page.module.css";

// The homepage catalogue is hidden while /products remains available.
const showHomepageCatalog = false;

const homeTitle = "SUNFORD เครื่องชั่งดิจิทัลและโซลูชันการชั่ง";
const homeDescription =
  "เลือกเครื่องชั่งดิจิทัล เครื่องชั่งอุตสาหกรรม อินดิเคเตอร์และแท่นชั่ง พร้อมโซลูชันเชื่อมต่อข้อมูล ระบบ POS และบริการหลังการขายจาก SUNFORD";
const homeUrl = getSiteUrl("/");
const homePosterUrl = getSiteUrl("/videos/sunford-poster-1920.webp");
const homePosterAlt = "เครื่องชั่งดิจิทัล SUNFORD บนรถขายผักสด";

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  description: homeDescription,
  alternates: { canonical: homeUrl },
  openGraph: {
    type: "website",
    siteName: "SUNFORD",
    locale: "th_TH",
    title: homeTitle,
    description: homeDescription,
    url: homeUrl,
    images: [
      {
        url: homePosterUrl,
        width: 1920,
        height: 856,
        alt: homePosterAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
    images: [
      {
        url: homePosterUrl,
        alt: homePosterAlt,
      },
    ],
  },
};

export default function Home() {
  const hero = getBundledSettings("hero", defaultHero);
  const site = getBundledSettings("site", defaultSite);
  const { slides, ...heroCopy } = hero;
  const structuredData = buildHomeStructuredData({
    description: homeDescription,
    phone: site.phone,
    email: site.email,
    line: site.line,
  });
  return (
    <main id="main-content" className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <Hero
        description={
          slides.some((slide) => slide.description) ? (
            <Suspense fallback={companyIntro.description}>
              <HomeHeroDescription slides={slides} />
            </Suspense>
          ) : undefined
        }
        showAnnouncement={false}
        settings={{
          ...heroCopy,
          secondaryHref:
            !showHomepageCatalog && hero.secondaryHref === "#products"
              ? "/products"
              : hero.secondaryHref,
        }}
      />
      <SectionTwoVideo />
      <Suspense fallback={null}>
        <HomeSpotlight />
      </Suspense>
      {showHomepageCatalog ? (
        <Suspense fallback={null}>
          <HomeMotion>
            <HomeCatalog />
          </HomeMotion>
        </Suspense>
      ) : (
        <HomeMotion>
          <CategoryFeature />
        </HomeMotion>
      )}
      <Suspense fallback={null}>
        <HomeMotion>
          <BrandStory />
        </HomeMotion>
      </Suspense>
      <Suspense fallback={null}>
        <HomeMotion>
          <SunfordStories />
        </HomeMotion>
      </Suspense>
      <Suspense fallback={null}>
        <HomeMotion>
          <SunfordVideos />
        </HomeMotion>
      </Suspense>
      <ScrollReveal rootId="main-content" selector="#section-two-title" />
    </main>
  );
}

async function HomeHeroDescription({ slides }: { slides: typeof defaultHero.slides }) {
  const [featured] = heroSlideData(await getHomeProducts(), slides);
  return featured?.descriptionOverride || companyIntro.description;
}

async function HomeSpotlight() {
  const [products, images, targets] = await Promise.all([
    getHomeProducts(),
    getHomeImages(),
    getHomeLinkTargets(),
  ]);
  return (
    <HomeMotion>
      <div className="homepage-lead">
        <ProductSpotlight
          products={products}
          image={images.spotlight}
          target={targets.spotlight}
          leading
        />
      </div>
    </HomeMotion>
  );
}

async function HomeCatalog() {
  return (
    <ProductCatalog
      products={await getClientProducts()}
      copy={await getSettings("catalog", catalogDefaults)}
    />
  );
}

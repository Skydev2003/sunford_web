"use client";
import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { useReturnState } from "@/features/site/history/return-state";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProductImage } from "@/components/ui/product-image";
import { platformIndicatorsPath } from "@/features/catalog/data/catalog-overview-features";
import type { CategoryFeatureEntry } from "../data/category-feature-items";
import { CategoryFeatureIcon, type CategoryFeatureCategory } from "./category-feature-icons";

export type CategoryFeatureItem = {
  id: CategoryFeatureCategory;
  href: string;
  title: string;
  description: string;
  image: string;
  companionImage?: string;
};

const initialCategoryIndex = 0;
const CategoryFeatureActiveContext = createContext(initialCategoryIndex);
const subscribeHydration = () => () => {};

function CategoryFeatureTrack({
  beltItems,
  originalCount,
}: {
  beltItems: CategoryFeatureEntry[];
  originalCount: number;
}) {
  const router = useRouter();
  return (
    <div className="category-feature-belt" aria-labelledby="category-feature-belt-label">
      <div
        className="category-feature-track"
        style={{ animationDuration: `${beltItems.length * 2}s` }}
        onClick={(event) => {
          const target = (event.target as HTMLElement).closest<HTMLElement>(
            "[data-duplicate-href]",
          );
          const href = target?.getAttribute("data-duplicate-href");
          if (href) router.push(href);
        }}
      >
        {[0, 1, 2].flatMap((copy) =>
          beltItems.map((entry, index) => {
            const duplicate = copy > 0 || index >= originalCount;
            const photo = (
              <ProductImage
                progressive
                placeholder="product"
                src={entry.image}
                fallbackSrc={entry.fallbackImage}
                alt=""
                width={70}
                height={70}
              />
            );
            if (duplicate) {
              return (
                <span
                  key={`${copy}-${index}-${entry.id}`}
                  className="category-feature-product is-duplicate"
                  aria-hidden="true"
                  data-product-id={entry.id}
                  data-duplicate-href={entry.href}
                >
                  {photo}
                </span>
              );
            }
            return (
              <Link
                key={`${copy}-${index}-${entry.id}`}
                className="category-feature-product"
                href={entry.href}
                prefetch={false}
                aria-label={entry.title}
                title={entry.title}
                data-product-id={entry.id}
              >
                {photo}
              </Link>
            );
          }),
        )}
      </div>
    </div>
  );
}

export function CategoryFeatureBelt({
  entriesByCategory,
}: {
  entriesByCategory: CategoryFeatureEntry[][];
}) {
  const selectedCategory = useContext(CategoryFeatureActiveContext);
  // The streamed belt can hydrate after the category buttons have accepted a selection.
  const active = useSyncExternalStore(
    subscribeHydration,
    () => selectedCategory,
    () => initialCategoryIndex,
  );
  const selectedEntries =
    entriesByCategory[active] ?? entriesByCategory[initialCategoryIndex] ?? [];
  // Fill a wide belt even for a small category, using its own real entries.
  const beltItems = selectedEntries.length
    ? Array.from(
        { length: Math.max(1, Math.ceil(20 / selectedEntries.length)) },
        () => selectedEntries,
      ).flat()
    : [];
  if (!beltItems.length) return null;
  return <CategoryFeatureTrack beltItems={beltItems} originalCount={selectedEntries.length} />;
}

export function CategoryFeaturePanels({
  items,
  belt,
}: {
  items: CategoryFeatureItem[];
  belt: ReactNode;
}) {
  const [active, setActive] = useReturnState(
    "category-feature-panels.active",
    initialCategoryIndex,
  );
  const selected = items[active] ?? items[initialCategoryIndex];
  if (!selected) return null;

  return (
    <section
      id="product-experience"
      className="category-feature"
      aria-labelledby="category-feature-title"
    >
      <div className="category-feature-inner">
        <h2 id="category-feature-title">
          สำรวจผลิตภัณฑ์ <span>เพิ่มประสิทธิภาพการทำงานของคุณ</span>
        </h2>
        <div className="category-feature-layout">
          <div
            id="category-feature-media"
            className="category-feature-media"
            data-category={selected.id}
            role="region"
            aria-label={selected.title}
          >
            {selected.companionImage ? (
              <div className="category-feature-accessories" key={selected.id}>
                <div className="category-feature-pole">
                  <ProductImage
                    progressive
                    placeholder="product"
                    src={selected.companionImage}
                    alt="ไฟสัญญาณสามสี SUNFORD RYG-POLE"
                    fill
                    sizes="(width < 64rem) 36vw, 244px"
                  />
                </div>
                <div className="category-feature-printer">
                  <ProductImage
                    progressive
                    placeholder="product"
                    src={selected.image}
                    alt={selected.title}
                    fill
                    sizes="(width < 64rem) 64vw, 433px"
                  />
                </div>
              </div>
            ) : (
              <ProductImage
                progressive
                key={selected.id}
                placeholder="product"
                src={selected.image}
                alt={selected.title}
                fill
                sizes="(width < 40rem) calc(100vw - 56px), (width < 64rem) calc(100vw - 88px), 676px"
              />
            )}
          </div>
          <div className="category-feature-choices">
            <div className="category-feature-grid" aria-label="หมวดหมู่สินค้า SUNFORD">
              {items.map((item, index) => (
                <article
                  key={item.id}
                  className={`category-feature-panel ${active === index ? "is-active" : ""}`}
                >
                  <button
                    type="button"
                    className="category-feature-trigger"
                    aria-label={`สำรวจ ${item.title}`}
                    aria-pressed={active === index}
                    aria-controls="category-feature-media"
                    onClick={() => setActive(index)}
                  >
                    <span className="category-feature-card-heading">
                      <span className="category-feature-icon" aria-hidden="true">
                        <CategoryFeatureIcon category={item.id} />
                      </span>
                      <span>{item.title}</span>
                    </span>
                    <span className="category-feature-description">{item.description}</span>
                  </button>
                </article>
              ))}
            </div>
          </div>
        </div>
        <div className="category-feature-products">
          <div className="category-feature-belt-header">
            <p className="category-feature-belt-label" id="category-feature-belt-label">
              <span>สินค้าและโซลูชัน</span> ในหมวดนี้
            </p>
            <nav className="category-feature-destinations" aria-label="หมวดหมู่สินค้าหลัก">
              {items.map((item, index) => {
                const NavigationLink = item.href === platformIndicatorsPath ? "a" : Link;
                return (
                  <NavigationLink
                    key={item.id}
                    href={item.href}
                    className={`category-feature-destination${active === index ? " is-active" : ""}`}
                  >
                    {item.title}
                  </NavigationLink>
                );
              })}
            </nav>
          </div>
          <CategoryFeatureActiveContext.Provider value={active}>
            {belt}
          </CategoryFeatureActiveContext.Provider>
        </div>
      </div>
    </section>
  );
}

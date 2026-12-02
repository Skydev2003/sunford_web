"use client";
import Link from "next/link";
import Image from "next/image";
import {
  Suspense,
  createContext,
  useContext,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Menu, X } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import { ShopIcon } from "./shop-icon";
import { useHeaderSurface } from "./use-header-surface";
import { catalogSubmenuDestination } from "@/features/catalog/data/catalog-submenu-destinations";
import { platformIndicatorsPath } from "@/features/catalog/data/catalog-overview-features";
import type { NavbarListingFeatures } from "@/features/catalog/data/navbar-listing-features";
import type { NavigationGroup, NavigationItem, SiteSettings } from "@/features/site/types";
import { useCatalogStore } from "@/stores/catalog-store";
import styles from "./primary-navigation.module.css";
const subscribe = () => () => {};
const desktopNavigationQuery = "(min-width: 64rem) and (hover: hover) and (pointer: fine)";
const hasSubmenu = (item: NavigationItem) =>
  item.links.length > 0 || item.groups?.some((group) => group.links.length > 0);

const PrimaryNavigationContext = createContext<{
  hydrated: boolean;
  activeIndex: number | null;
  hasMenu: (index: number) => boolean;
  current: (href: string) => "page" | "location" | undefined;
  move: (index: number, trigger: HTMLElement) => void;
  leave: (trigger: HTMLElement) => void;
  focus: (index: number, trigger: HTMLElement) => void;
  openWithKeyboard: (index: number) => void;
  openMobileSubmenu: (index: number) => void;
  activate: (event: MouseEvent<HTMLAnchorElement>) => void;
} | null>(null);

export function PrimaryNavigationLink({
  href,
  index,
  mobile,
  children,
}: {
  href: string;
  index: number;
  mobile: boolean;
  children: ReactNode;
}) {
  const controller = useContext(PrimaryNavigationContext);
  if (mobile) {
    return (
      <Link href={href} aria-current={controller?.current(href)} onClick={controller?.activate}>
        {children}
      </Link>
    );
  }
  const hasMenu = controller?.hasMenu(index);
  return (
    <Link
      href={href}
      aria-current={controller?.current(href)}
      aria-expanded={hasMenu ? controller?.activeIndex === index : undefined}
      aria-controls={hasMenu ? "products-navigation-panel" : undefined}
      onMouseMove={(event) => controller?.move(index, event.currentTarget)}
      onMouseLeave={(event) => controller?.leave(event.currentTarget)}
      onFocus={(event) => controller?.focus(index, event.currentTarget)}
      onKeyDown={(event) => {
        if (hasMenu && event.key === "ArrowDown") {
          event.preventDefault();
          controller?.openWithKeyboard(index);
        }
      }}
      onClick={controller?.activate}
    >
      {children}
    </Link>
  );
}

export function PrimaryNavigationMobileToggle({ index, label }: { index: number; label: string }) {
  const controller = useContext(PrimaryNavigationContext);
  if (!controller?.hasMenu(index)) return null;

  return (
    <button
      disabled={!controller.hydrated}
      type="button"
      aria-label={`เปิดเมนูย่อย${label}`}
      aria-expanded={controller.activeIndex === index}
      aria-controls="products-navigation-panel"
      onClick={() => controller.openMobileSubmenu(index)}
    >
      <ChevronRight aria-hidden="true" />
    </button>
  );
}

function ListingFeatureLinks({
  categoryHref,
  features,
  render,
}: {
  categoryHref: string;
  features: Promise<NavbarListingFeatures>;
  render: (links: NavigationItem["links"]) => ReactNode;
}) {
  return render(use(features)[categoryHref] ?? []);
}

function ProductFeatureColumns({
  menu,
  features,
  mobile,
  renderLink,
  renderLinks,
}: {
  menu: NavigationItem;
  features: Record<string, NavigationGroup["links"]>;
  mobile: boolean;
  renderLink: (
    href: string,
    label: string,
    disabled?: boolean,
    featureShortcut?: boolean,
  ) => ReactNode;
  renderLinks: (items: NavigationGroup["links"]) => ReactNode;
}) {
  const [product, setProduct] = useState(() => menu.links.find(({ href }) => features[href])?.href);
  const panel = useRef<HTMLDivElement>(null);
  const panelId = "products-navigation-features";

  return (
    <>
      <div className={styles.menuPrimary} data-nav-column="primary">
        <p>{menu.submenuLabel}</p>
        <ul className={styles.menuList} role="list">
          {menu.links.map(({ href, label, disabled }, order) => (
            <li
              key={href}
              className={styles.productFeatureRow}
              data-feature-selected={href === product || undefined}
              data-nav-hover-item
              style={{ "--nav-item-order": order } as CSSProperties}
              onPointerEnter={(event) => {
                if (!mobile && event.pointerType === "mouse" && features[href]) setProduct(href);
              }}
              onFocus={() => {
                if (!mobile && features[href]) setProduct(href);
              }}
              onKeyDown={(event) => {
                if (mobile || event.key !== "ArrowRight" || !features[href]) return;
                event.preventDefault();
                setProduct(href);
                requestAnimationFrame(() => {
                  panel.current
                    ?.querySelector<HTMLAnchorElement>(`#${panelId}-${order} a`)
                    ?.focus();
                });
              }}
            >
              {renderLink(href, label, disabled, !mobile && Boolean(features[href]))}
              {mobile && features[href] && (
                <button
                  type="button"
                  className={styles.productFeatureToggle}
                  aria-label={`คุณสมบัติ ${label}`}
                  aria-controls={`${panelId}-${order}`}
                  aria-expanded={href === product}
                  onClick={(event) => {
                    const opening = href !== product;
                    setProduct(opening ? href : undefined);
                    if (!opening) return;
                    requestAnimationFrame(() => {
                      const group = panel.current?.querySelector(`#${panelId}-${order}`);
                      if (event.detail === 0) group?.querySelector("a")?.focus();
                      else group?.scrollIntoView({ block: "nearest", behavior: "instant" });
                    });
                  }}
                >
                  คุณสมบัติ
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div
        id={panelId}
        ref={panel}
        className={styles.menuGroup}
        data-nav-column="uses"
        hidden={mobile && !product}
      >
        {menu.links.map(
          ({ href, label }, order) =>
            features[href] && (
              <div
                key={href}
                id={`${panelId}-${order}`}
                role="group"
                aria-label={`คุณสมบัติ / ${label}`}
                hidden={href !== product}
              >
                <p>คุณสมบัติ / {label === "โครงสร้างแท่นชั่ง" ? "โครงสร้างแท่น" : label}</p>
                {renderLinks(features[href])}
              </div>
            ),
        )}
      </div>
    </>
  );
}

export function PrimaryNavigation({
  headerNavigation,
  desktopLinks,
  mobileLinks,
  site,
  productCategories,
  listingFeatures,
}: {
  headerNavigation: NavigationItem[];
  desktopLinks: ReactNode;
  mobileLinks: ReactNode;
  site: SiteSettings;
  productCategories: Record<string, string>;
  listingFeatures: Promise<NavbarListingFeatures>;
}) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [mobileMenu, setMobileMenu] = useState(false);
  const [menuIndex, setMenuIndex] = useState<number | null>(null);
  const [openedByHover, setOpenedByHover] = useState(false);
  const pathname = usePathname();
  const productSlug = pathname?.match(/^\/products\/([^/]+)$/)?.[1];
  const productCategory = productSlug && productCategories[productSlug];
  const menuSection =
    productCategory === "/indicators" || /^\/(?:indicators(?:\/|$)|platforms\/)/.test(pathname)
      ? "/platforms"
      : pathname === "/scales/custom-spec"
        ? "/scales"
        : productCategory;
  const menuCurrent = (href: string) =>
    href === pathname ? "page" : href === menuSection ? "location" : undefined;
  const homePage = pathname === "/";
  const menuOpen = mobileMenu || menuIndex !== null;
  const [menuPathname, setMenuPathname] = useState(pathname);
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setMobileMenu(false);
    setMenuIndex(null);
    setOpenedByHover(false);
  }
  const navRef = useRef<HTMLElement>(null);
  useHeaderSurface(navRef, homePage);
  const panelRef = useRef<HTMLElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoveredTrigger = useRef<HTMLElement | null>(null);
  const blockedTrigger = useRef<HTMLElement | null>(null);
  const clearHover = useCallback(() => {
    if (hoverTimer.current !== null) clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
  }, []);
  const setSearchOpen = useCatalogStore((s) => s.setSearchOpen);
  const setNavigationOpen = useCatalogStore((s) => s.setNavigationOpen);
  const closeMenu = useCallback(() => {
    clearHover();
    blockedTrigger.current =
      navRef.current?.querySelector<HTMLAnchorElement>("[data-desktop-nav] > li > a:hover") ?? null;
    setMobileMenu(false);
    setMenuIndex(null);
    setOpenedByHover(false);
  }, [clearHover]);
  useLayoutEffect(() => {
    clearHover();
    blockedTrigger.current =
      navRef.current?.querySelector<HTMLAnchorElement>("[data-desktop-nav] > li > a:hover") ?? null;
    return () => {
      clearHover();
      setMenuIndex(null);
      setMobileMenu(false);
    };
  }, [pathname, clearHover]);
  const scheduleOpen = (index: number, trigger: HTMLElement) => {
    if (hoveredTrigger.current === trigger) return;
    clearHover();
    hoveredTrigger.current = trigger;
    if (blockedTrigger.current === trigger || !matchMedia(desktopNavigationQuery).matches) return;
    hoverTimer.current = setTimeout(() => {
      hoverTimer.current = null;
      if (
        hoveredTrigger.current === trigger &&
        blockedTrigger.current !== trigger &&
        trigger.matches(":hover") &&
        trigger.getClientRects().length > 0
      ) {
        setOpenedByHover(true);
        setMenuIndex(index);
      }
    }, 600);
  };
  const leaveTrigger = (trigger: HTMLElement) => {
    clearHover();
    if (hoveredTrigger.current === trigger) hoveredTrigger.current = null;
    if (blockedTrigger.current === trigger) blockedTrigger.current = null;
  };
  const openWithKeyboard = (index: number) => {
    clearHover();
    setOpenedByHover(false);
    setMenuIndex(index);
    requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    });
  };
  const openMobileSubmenu = (index: number) => {
    setMenuIndex(index);
    requestAnimationFrame(() => {
      panelRef.current?.querySelector("button")?.focus({ preventScroll: true });
    });
  };
  const returnToMobileMenu = () => {
    const index = menuIndex;
    setMenuIndex(null);
    requestAnimationFrame(() => {
      if (index === null) return;
      navRef.current
        ?.querySelectorAll("[data-nav-category-row]")
        [index]?.querySelector("button")
        ?.focus();
    });
  };
  useLayoutEffect(() => {
    if (menuIndex !== null) panelRef.current?.scrollTo(0, 0);
  }, [menuIndex]);
  useLayoutEffect(() => {
    if (!menuOpen) return;
    setNavigationOpen(true);
    const elements = [
      ...document.querySelectorAll<HTMLElement>("main:not([data-navigation-background])"),
    ];
    const previous = elements.map((e) => e.inert);
    elements.forEach((e) => {
      e.inert = true;
    });
    return () => {
      setNavigationOpen(false);
      elements.forEach((e, i) => {
        e.inert = previous[i];
      });
    };
  }, [menuOpen, pathname, setNavigationOpen]);
  useEffect(() => {
    if (!mobileMenu) return;
    const previous = document.body.style.overflow;
    document.body.style.setProperty("overflow", "hidden");
    const header = navRef.current;
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
        menuTrigger.current?.focus();
      }
      if (event.key !== "Tab") return;
      const controls = Array.from(
        header?.querySelectorAll<HTMLElement>("a[href],button") ?? [],
      ).filter(
        (element) =>
          element.getBoundingClientRect().width > 0 &&
          getComputedStyle(element).visibility !== "hidden",
      );
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", keydown);
    return () => {
      document.body.style.setProperty("overflow", previous);
      document.removeEventListener("keydown", keydown);
    };
  }, [mobileMenu, closeMenu]);
  useEffect(() => {
    const query = window.matchMedia(desktopNavigationQuery);
    const resize = () => closeMenu();
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && query.matches) closeMenu();
    };
    query.addEventListener("change", resize);
    window.addEventListener("keydown", escape);
    return () => {
      query.removeEventListener("change", resize);
      window.removeEventListener("keydown", escape);
    };
  }, [closeMenu]);

  const activateLink = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    closeMenu();
  };
  const link = (
    href: string,
    label: string,
    disabled = false,
    featureShortcut = false,
    subtitle?: string,
  ) => {
    const description = subtitle && <span className={styles.menuSubtitle}>{subtitle}</span>;
    if (disabled) {
      return (
        <span
          key={`${href}:${label}`}
          className={styles.menuUnavailable}
          role="link"
          aria-disabled="true"
        >
          {label}
          {description}
        </span>
      );
    }
    const destination = catalogSubmenuDestination(href);
    const external = /^https?:\/\//i.test(destination);
    // A document navigation keeps the cached home canonical out of the destination head.
    const NavigationLink = homePage && destination === platformIndicatorsPath ? "a" : Link;
    return (
      <NavigationLink
        key={`${href}:${label}`}
        href={destination}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        onClick={activateLink}
        aria-keyshortcuts={featureShortcut ? "ArrowRight" : undefined}
      >
        <span>{label}</span>
        {description}
      </NavigationLink>
    );
  };
  const renderGroupLinks = (items: NavigationItem["links"]) =>
    items.length > 0 && (
      <ul className={styles.menuList} role="list">
        {items.map((item, order) => (
          <li
            key={`${item.href}:${item.label}`}
            data-nav-hover-item
            style={{ "--nav-item-order": order } as CSSProperties}
          >
            {link(item.href, item.label, item.disabled, false, item.subtitle)}
          </li>
        ))}
      </ul>
    );
  const activeMenu = menuIndex === null ? null : headerNavigation[menuIndex];
  const productFeatures = activeMenu?.groups?.[0]?.linksByProduct;
  return (
    <PrimaryNavigationContext.Provider
      value={{
        hydrated,
        activeIndex: menuIndex,
        hasMenu: (index) => Boolean(hasSubmenu(headerNavigation[index])),
        current: menuCurrent,
        move: (index, trigger) => {
          if (hasSubmenu(headerNavigation[index])) scheduleOpen(index, trigger);
          else if (openedByHover) closeMenu();
        },
        leave: leaveTrigger,
        focus: (index, trigger) => {
          if (!hasSubmenu(headerNavigation[index])) {
            closeMenu();
            return;
          }
          if (trigger.matches(":focus-visible")) {
            clearHover();
            setOpenedByHover(false);
            setMenuIndex(index);
          }
        },
        openWithKeyboard,
        openMobileSubmenu,
        activate: activateLink,
      }}
    >
      <header
        ref={navRef}
        role={mobileMenu ? "dialog" : undefined}
        aria-modal={mobileMenu || undefined}
        aria-label={mobileMenu ? "เมนูนำทาง SUNFORD" : undefined}
        className={`site-header ${styles.header} ${menuOpen ? styles.headerOpen : ""}`}
        data-products-header
        data-nav-home={homePage || undefined}
        data-nav-open={menuOpen || undefined}
        onMouseLeave={() => {
          if (openedByHover) closeMenu();
        }}
        onBlur={(event) => {
          if (
            !mobileMenu &&
            event.relatedTarget &&
            !event.currentTarget.contains(event.relatedTarget)
          )
            closeMenu();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            if (!mobileMenu && menuIndex !== null) {
              navRef.current
                ?.querySelectorAll<HTMLAnchorElement>("[data-desktop-nav] > li > a")
                [menuIndex]?.focus();
              closeMenu();
            }
          }
        }}
      >
        {homePage && <span className={`nav-glass ${styles.glass}`} aria-hidden="true" />}
        <nav
          className={`header-inner ${styles.nav}`}
          aria-label="เมนูหลัก SUNFORD"
          data-products-nav
        >
          <Link
            className={styles.logo}
            href="/"
            aria-label="SUNFORD หน้าแรก"
            onClick={activateLink}
            onFocus={closeMenu}
          >
            <Image src={site.logo} alt={site.name} width={82} height={17} loading="eager" />
          </Link>
          {desktopLinks}
          <div className={styles.navTools}>
            <Tooltip>
              <button
                disabled={!hydrated}
                type="button"
                aria-label="ค้นหาสินค้าและข้อมูล"
                onClick={() => {
                  closeMenu();
                  setSearchOpen(true);
                }}
              >
                <span className={styles.searchIcon} aria-hidden="true" />
              </button>
            </Tooltip>
            <Tooltip>
              <a
                href="https://sunfordshop.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ร้านค้า SUNFORD"
                onClick={closeMenu}
              >
                <ShopIcon />
              </a>
            </Tooltip>
            <button
              disabled={!hydrated}
              ref={menuTrigger}
              type="button"
              className={styles.menuTrigger}
              aria-label={mobileMenu ? "ปิดเมนู" : "เปิดเมนู"}
              aria-expanded={mobileMenu}
              aria-controls="products-navigation-panel"
              onClick={() => {
                setMobileMenu(!mobileMenu);
                setMenuIndex(null);
              }}
            >
              {mobileMenu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </nav>
        {(activeMenu || mobileMenu) && (
          <nav
            ref={panelRef}
            id="products-navigation-panel"
            className={styles.navMenu}
            aria-label={activeMenu ? `เมนูย่อย ${activeMenu.label}` : "หมวดหมู่ SUNFORD"}
          >
            {mobileMenu && !activeMenu
              ? mobileLinks
              : activeMenu && (
                  <div
                    key={activeMenu.href}
                    data-nav-hover-reveal={openedByHover && !mobileMenu ? "" : undefined}
                    onFocusCapture={openedByHover ? () => setOpenedByHover(false) : undefined}
                    data-all-products={activeMenu.href === "/products" || undefined}
                    data-nav-menu={activeMenu.href}
                    className={`${styles.menuContent} ${styles.productMenuContent}`}
                  >
                    {mobileMenu && (
                      <button
                        disabled={!hydrated}
                        type="button"
                        className={styles.menuBack}
                        onClick={returnToMobileMenu}
                      >
                        <ChevronLeft size={18} aria-hidden="true" />
                        เมนูหลัก
                      </button>
                    )}
                    {productFeatures ? (
                      <ProductFeatureColumns
                        menu={activeMenu}
                        features={productFeatures}
                        mobile={mobileMenu}
                        renderLink={link}
                        renderLinks={renderGroupLinks}
                      />
                    ) : (
                      <div className={styles.menuPrimary} data-nav-column="primary">
                        <p>{activeMenu.submenuLabel ?? activeMenu.label}</p>
                        {renderGroupLinks(activeMenu.links)}
                      </div>
                    )}
                    {activeMenu.groups?.map((group, groupIndex) =>
                      group.linksByProduct ? null : (
                        <div
                          key={group.label}
                          className={styles.menuGroup}
                          data-nav-column={groupIndex === 0 ? "uses" : "help"}
                        >
                          <p>{group.label}</p>
                          {group.label === "คุณสมบัติ" && group.links.length === 0 ? (
                            <Suspense fallback={null}>
                              <ListingFeatureLinks
                                categoryHref={activeMenu.href}
                                features={listingFeatures}
                                render={renderGroupLinks}
                              />
                            </Suspense>
                          ) : (
                            renderGroupLinks(group.links)
                          )}
                        </div>
                      ),
                    )}
                  </div>
                )}
          </nav>
        )}
      </header>
      {activeMenu && !mobileMenu && (
        <button
          disabled={!hydrated}
          type="button"
          className={`nav-backdrop is-open ${styles.navScrim}`}
          aria-label="ปิดเมนูนำทาง"
          onClick={closeMenu}
        />
      )}
    </PrimaryNavigationContext.Provider>
  );
}

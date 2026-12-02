import "server-only";
import type { NavigationItem } from "@/features/site/types";
import { PrimaryNavigationLink, PrimaryNavigationMobileToggle } from "./primary-navigation";
import styles from "./primary-navigation.module.css";

export function PrimaryNavigationLinks({
  items,
  mobile = false,
}: {
  items: NavigationItem[];
  mobile?: boolean;
}) {
  return (
    <ul
      className={mobile ? styles.mobileMenuItems : `desktop-nav ${styles.navLinks}`}
      role="list"
      data-desktop-nav={mobile ? undefined : true}
    >
      {items.map(({ href, label }, index) => (
        <li
          key={href}
          className={mobile ? styles.mobileCategoryRow : undefined}
          data-nav-category-row={mobile || undefined}
        >
          <PrimaryNavigationLink href={href} index={index} mobile={mobile}>
            {label}
          </PrimaryNavigationLink>
          {mobile && <PrimaryNavigationMobileToggle index={index} label={label} />}
        </li>
      ))}
    </ul>
  );
}

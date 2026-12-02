"use client";

import { Check, Plus } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import { useCatalogStore } from "@/stores/catalog-store";
import styles from "./product-browser.module.css";

export function CatalogCompareButton({
  id,
  name,
  withTooltip = false,
}: {
  id: string;
  name: string;
  withTooltip?: boolean;
}) {
  const ids = useCatalogStore((state) => state.compareIds);
  const compareMode = useCatalogStore((state) => state.compareMode);
  const toggleCompare = useCatalogStore((state) => state.toggleCompare);
  if (!compareMode) return null;
  const selected = ids.includes(id);
  const Icon = selected ? Check : Plus;
  const button = (
    <button
      type="button"
      className={withTooltip ? `compare-button${selected ? " selected" : ""}` : styles.compare}
      aria-label={`${selected ? "นำออกจาก" : "เพิ่มเพื่อ"}เปรียบเทียบ ${name}`}
      aria-pressed={selected}
      disabled={!selected && ids.length >= 3}
      onClick={() => toggleCompare(id)}
    >
      <Icon size={withTooltip ? 16 : 15} />
    </button>
  );
  return withTooltip ? (
    <div className="product-card-top">
      <Tooltip>{button}</Tooltip>
    </div>
  ) : (
    button
  );
}

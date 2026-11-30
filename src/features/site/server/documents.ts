import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import documents from "../../../../data/site/content.json";
import type { ContentData, SiteDocument } from "../types";
import { publicContent } from "@/features/content/data/public-paths.mjs";

const siteDocuments = documents as unknown as SiteDocument[];

function publicDocument(row: SiteDocument) {
  return {
    ...row,
    data: publicContent(row.data) as ContentData,
    deletedAt: row.deletedAt ?? null,
  };
}

export async function getDocuments(kind: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("site-content");
  return getBundledDocuments(kind);
}

export function getBundledDocuments(kind: string) {
  return siteDocuments.filter((row) => row.kind === kind).map(publicDocument);
}
export async function getSettings<T>(id: string, defaults: T): Promise<T> {
  const row = (await getDocuments("settings")).find((row) => row.id === id && !row.deletedAt);
  return row ? ({ ...defaults, ...row.data } as T) : defaults;
}

export function getBundledSettings<T>(id: string, defaults: T): T {
  const row = siteDocuments.find(
    (row) => row.kind === "settings" && row.id === id && !row.deletedAt,
  );
  return row ? ({ ...defaults, ...publicDocument(row).data } as T) : defaults;
}

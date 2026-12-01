const DEFAULT_SITE_ORIGIN = "https://sunford-web.vercel.app";

function parseSiteUrl(raw?: string) {
  if (!raw?.trim()) return;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed;
  } catch {
    return;
  }
}

export function getSiteOrigin(): string {
  return parseSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)?.origin ?? DEFAULT_SITE_ORIGIN;
}

export function getIndexableSiteOrigin(env: Record<string, string | undefined> = process.env) {
  if (
    env.NODE_ENV !== "production" ||
    (env.VERCEL_ENV && env.VERCEL_ENV !== "production") ||
    (env.APP_ENV && env.APP_ENV !== "production")
  )
    return;

  const url = parseSiteUrl(env.NEXT_PUBLIC_SITE_URL);
  if (!url || url.protocol !== "https:" || url.port || url.username || url.password) return;
  if (!/\.[a-z][a-z0-9-]*$/i.test(url.hostname) || /(?:^|\.)vercel\.app$/i.test(url.hostname))
    return;
  if (/\.(?:localhost|local|test|example|invalid)$/i.test(url.hostname)) return;
  return url.origin;
}

export function getSitemapOrigin(env: Record<string, string | undefined> = process.env) {
  const indexableOrigin = getIndexableSiteOrigin(env);
  if (indexableOrigin) return indexableOrigin;

  if (
    env.NODE_ENV === "production" &&
    env.VERCEL_ENV === "production" &&
    (!env.APP_ENV || env.APP_ENV === "production") &&
    !env.NEXT_PUBLIC_SITE_URL?.trim() &&
    env.VERCEL_PROJECT_PRODUCTION_URL === new URL(DEFAULT_SITE_ORIGIN).hostname
  )
    return DEFAULT_SITE_ORIGIN;
}

export function getSiteUrl(pathname = "/"): string {
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `${getSiteOrigin()}${normalized}`;
}

import type { MetadataRoute } from "next";
import { getIndexableSiteOrigin } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const origin = getIndexableSiteOrigin();
  return {
    // Crawlers must be able to read the noindex header or meta tag on protected URLs.
    rules: { userAgent: "*", allow: "/" },
    ...(origin && { sitemap: `${origin}/sitemap.xml` }),
  };
}

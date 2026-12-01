import type { MetadataRoute } from "next";
import { getIndexableSiteOrigin } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const origin = getIndexableSiteOrigin();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/warehouse-products-test"],
    },
    ...(origin && { sitemap: new URL("/sitemap.xml", origin).href }),
  };
}

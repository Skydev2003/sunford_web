import type { MetadataRoute } from "next";
import { getIndexableSiteOrigin } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const origin = getIndexableSiteOrigin();
  return {
    rules: {
      userAgent: "*",
      // อนุญาตเฉพาะรูปสินค้าสาธารณะ โดย $ จบที่ /image และ ?v= รองรับลิงก์ที่ระบุเวอร์ชันรูป
      allow: ["/api/products/*/image$", "/api/products/*/image?v="],
      disallow: ["/api/", "/warehouse-products-test"],
    },
    // ประกาศ Sitemap ให้บอตเฉพาะบนโดเมนที่เปิดให้จัดทำดัชนี
    ...(origin && { sitemap: new URL("/sitemap.xml", origin).href }),
  };
}

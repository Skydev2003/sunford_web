import { contactPath } from "@/features/content/data/contact-route";
import { mesPaths } from "@/features/content/data/mes-paths";
// Public information checked against sunford.co on 26 October 2026.
// Short introduction follows the company's existing About page.
export const companyIntro = {
  brand: "ABOUT SUNFORD",
  title: "SUNFORD",
  tagline: "คู่คิดทุกธุรกิจของคุณ",
  description:
    "เครื่องชั่งดิจิทัล เครื่องชั่งอุตสาหกรรม และระบบ POS จาก SUNFORD พร้อมบริการหลังการขาย",
  benefits: [
    { title: "คุณภาพที่วางใจ", description: "แข็งแรง ทนทาน" },
    { title: "ใช้งานง่าย", description: "เพื่อทุกธุรกิจ" },
    { title: "บริการหลังการขาย", description: "ดูแลอย่างต่อเนื่อง" },
  ],
};
export const legacySoftwareCatalogPath = "/applications-and-softwares";

export const sunford = {
  website: "/",
  about: "/about-us",
  contact: contactPath,
  service: "/service",
  accessories: "/product/scale-accessories",
  downloads: "/software",
  warranty: "/service/warranty/register",
  warrantyPolicy: "/service/warranty/policy",
  erp: "/solutions/erp",
  mes: mesPaths.overview,
  catalogue: "/products",
  line: "https://line.me/R/ti/p/@sunford",
  // Verified against the contact widget on the original SUNFORD website.
  messenger: "https://m.me/sunfordthai",
  phone: "03-427-6999",
  phoneHref: "tel:034276999",
  email: "info@sunford.co.th",
  hours: "จันทร์–เสาร์ 08.00–17.00 น.",
} as const;

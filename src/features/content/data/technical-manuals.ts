import { legacyPathCandidates } from "./public-paths.mjs";

export const technicalManualIndex = "/guides";
export const technicalManualTitle = "คู่มือและสเปก";
export const technicalManualPath = (slug: string) => `${technicalManualIndex}/${slug}`;
export const legacyTechnicalManualIndexes = [
  "/technical-specification",
  "/service/technical-specification",
];
export const guidebookBuyingGuideSlugs = [
  "scales",
  "indicators",
  "platforms",
  "pos",
  "accessories",
] as const;

export const usageGuide = {
  slug: "basic-usage",
  label: "การใช้งานและการดูแลรักษาเครื่องชั่ง",
};

export const productAdvice = [
  { label: "ครัวเรือนและบุคคล", slug: "lifestyle" },
  { label: "อุตสาหกรรม", slug: "industry" },
  { label: "ร้านค้าและบริการ", slug: "retail" },
  { label: "งานวิเคราะห์", slug: "laboratory" },
];

export const installationGuides = [
  {
    slug: "rls1100",
    label: "วิธีติดตั้งเครื่องชั่งพิมพ์ฉลากบาร์โค้ด RLS1100",
  },
  {
    slug: "lp50",
    label: "คู่มือออกแบบฉลากและสลิป LP50",
  },
  {
    slug: "sql-server",
    label: "คู่มือติดตั้ง SQL Server",
  },
];

export const technicalManualSlugs = [usageGuide, ...productAdvice, ...installationGuides].map(
  ({ slug }) => slug,
);

export const technicalManualRedirects = [
  ["/support/Usage", "basic-usage"],
  ["/support/Technical-assistance/laboratory", "laboratory"],
  ["/support/Technical-assistance/industrial", "industry"],
  ["/support/Technical-assistance/commercial", "retail"],
  ["/support/Technical-assistance/lifestyle-scales", "lifestyle"],
  ["/software/download/sunford-lp50-label-printer/settings", "lp50"],
  ["/software/download/sunford-pos-smart-retail/sql-server-settings", "sql-server"],
].flatMap(([path, slug]) =>
  [path, ...legacyPathCandidates(path)].map((source) => ({
    source,
    destination: technicalManualPath(slug),
    permanent: true,
  })),
);

import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import {
  getContentPage,
  getContentPages,
  getFeaturedEditorialArticles,
  importedPages,
} from "@/features/content/server/content-repository";
import { getStorefrontProducts, getProduct } from "@/features/catalog/server/product-repository";
import { ServerProductCatalog } from "@/features/catalog/components/server-product-catalog";
import { getClientProducts } from "@/features/catalog/server/client-products";
import { ContentDirectory } from "@/features/content/components/content-directory";
import { ProductImage } from "@/components/ui/product-image";
import { VideoGallery } from "@/features/content/components/video-gallery";
import { VideoGalleryPlayer } from "@/features/content/components/video-gallery-player";
import { legacySoftwareCatalogPath, sunford } from "@/features/home/data/brand";
import { ContactChannels } from "@/features/content/components/contact-page";
import { legacyContactPath } from "@/features/content/data/contact-route";
import { AfterSalesPage } from "@/features/content/components/after-sales-page";
import { AboutPage } from "@/features/content/components/about-page";
import { SolutionsPage } from "@/features/content/components/solutions-page";
import { SolutionsOverview } from "@/features/content/components/solutions-overview";
import { solutionDetails } from "@/features/content/data/solution-details";
import { getSolutionGuidance } from "@/features/content/data/solution-guidance";
import { mainPageRedirects, sectionPagePath } from "@/features/site/data/main-page-paths";
import { getProductSection } from "@/features/content/data/product-sections";
import {
  editorialArticlesPath,
  editorialUnavailable,
  getEditorialSection,
  publishedEditorialArticlePaths,
} from "@/features/content/data/editorial-sections";
import {
  legacyTechnicalManualIndexes,
  technicalManualIndex,
  technicalManualRedirects,
} from "@/features/content/data/technical-manuals";
import { softwareSupportPages } from "@/features/content/data/software-support";
import { resolveCategoryHref } from "@/features/catalog/data/category-destinations";
import { getProductSubcategoryPageByHref } from "@/features/catalog/data/product-subcategory-pages";
import {
  resolveContentPath,
  staticContentParams,
} from "@/features/content/data/static-content-params";
import { getSiteUrl } from "@/lib/site-url";

export const instant = false;
export function generateStaticParams() {
  const explicitPaths = [
    legacyContactPath,
    "/service",
    "/warranty/register",
    "/warranty/policy",
    "/cancel-and-return/policy",
    ...legacyTechnicalManualIndexes,
    technicalManualIndex,
    "/software",
    legacySoftwareCatalogPath,
    ...mainPageRedirects.flatMap(({ source, destination }) => [source, destination.split("#")[0]]),
    ...Object.keys(solutionDetails),
    ...softwareSupportPages.map(({ slug }) => `/software/download/${slug}`),
    ...technicalManualRedirects.map(({ source }) => source),
  ];
  return staticContentParams(
    importedPages
      .filter(
        ({ path, kind }) =>
          !explicitPaths.includes(path) &&
          !explicitPaths.includes(sectionPagePath(path)) &&
          (kind !== "article" ||
            publishedEditorialArticlePaths.has(path) ||
            Boolean(getEditorialSection(path))),
      )
      .map((page) => ({ ...page, path: sectionPagePath(page.path) })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ path: string[] }>;
}): Promise<Metadata> {
  const { path } = await params;
  const pathname = resolveContentPath(`/${path.join("/")}`);
  if (pathname === "/solutions") {
    return {
      title: "โซลูชันตามธุรกิจ",
      description: "เลือกโซลูชันเครื่องชั่งและการเชื่อมต่อข้อมูลให้เหมาะกับงานของคุณจาก SUNFORD",
      alternates: { canonical: getSiteUrl(pathname) },
    };
  }
  const editorial = getEditorialSection(pathname);
  if (editorial)
    return {
      title: editorial.title,
      description:
        editorial.path === editorialArticlesPath
          ? "รวมบทความและเคล็ดลับการใช้งานเครื่องชั่งจากซันฟอร์ด"
          : editorialUnavailable,
      alternates: { canonical: getSiteUrl(editorial.path) },
    };
  const solution = solutionDetails[pathname];
  if (solution) {
    const description = solution.description ?? getSolutionGuidance(pathname)?.summary;
    return { title: solution.title, description, alternates: { canonical: getSiteUrl(pathname) } };
  }
  const page = await getContentPage(pathname);
  const section = page && !page.managed ? getProductSection(page.path) : undefined;
  if (page?.path === "/about-us" && !page.managed) {
    return {
      title: "รู้จักซันฟอร์ด",
      description:
        "รู้จักซันฟอร์ด (SUNFORD) และความตั้งใจในการพัฒนาเครื่องชั่งดิจิทัลที่มีคุณภาพ แข็งแรงทนทาน ใช้งานง่าย พร้อมบริการหลังการขาย",
      alternates: { canonical: getSiteUrl("/about-us") },
    };
  }
  if (page?.path === "/service" && !page.managed) {
    return {
      title: "บริการหลังการขาย",
      description:
        "ขั้นตอนการส่งซ่อม เปลี่ยน เคลม คืนสินค้า และนัดรับสินค้าที่โรงงานซันฟอร์ด พร้อมที่อยู่ เบอร์โทร และช่องทางติดต่อฝ่ายบริการลูกค้า",
      alternates: { canonical: getSiteUrl("/service") },
    };
  }
  return {
    title: section?.title ?? page?.title ?? "ไม่พบข้อมูล",
    description: page?.text.replace(/\s+/g, " ").slice(0, 160),
    ...(page && {
      alternates: {
        canonical: getSiteUrl(
          sectionPagePath(
            pathname.toLowerCase() === "/support/technical-assistance"
              ? pathname.toLowerCase()
              : page.path,
          ),
        ),
      },
    }),
  };
}
export default async function SourceContentPage({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path } = await params;
  const pathname = resolveContentPath(`/${path.join("/")}`);
  const editorial = getEditorialSection(pathname);
  if (editorial) {
    const articles =
      editorial.path === editorialArticlesPath ? await getFeaturedEditorialArticles() : [];
    return (
      <main id="main-content" className="source-content-page">
        <header className="content-heading container">
          <h1>{editorial.title}</h1>
          {!articles.length && <p>{editorialUnavailable}</p>}
        </header>
        {articles.length ? (
          <div className="container">
            <ContentDirectory
              pages={articles.map(({ path, title, kind, cover }) => ({
                path,
                title,
                kind,
                image: cover,
              }))}
            />
          </div>
        ) : (
          <nav className="container source-section-links" aria-label="ข้อมูลที่เปิดอ่านได้">
            <Link href="/products">ดูแค็ตตาล็อกสินค้า</Link>
            <Link href={technicalManualIndex}>ดูข้อมูลทางเทคนิคและคู่มือ</Link>
            <Link href="/scales">ดูเครื่องชั่งทั้งหมด</Link>
          </nav>
        )}
      </main>
    );
  }
  const subcategoryDestination = resolveCategoryHref(pathname);
  if (
    subcategoryDestination !== pathname &&
    getProductSubcategoryPageByHref(subcategoryDestination)
  )
    redirect(subcategoryDestination);
  if (path.includes("products")) {
    const product = await getProduct(path.at(-1)!);
    if (product) permanentRedirect(`/products/${encodeURIComponent(product.slug)}`);
  }
  if (pathname === "/solutions") return <SolutionsOverview />;
  if (solutionDetails[pathname]) return <SolutionsPage path={pathname} />;
  const page = await getContentPage(pathname);
  if (!page) notFound();
  if (page.kind === "article") {
    if (page.path !== pathname) redirect(sectionPagePath(page.path));
    return (
      <main id="main-content" className="source-content-page">
        <header className="content-heading container">
          <p className="eyebrow">SUNFORD STORIES</p>
          <h1>{page.title}</h1>
        </header>
        <article
          className="source-prose container source-article"
          dangerouslySetInnerHTML={{
            __html: page.html.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/i, ""),
          }}
        />
      </main>
    );
  }
  if (page.path === legacySoftwareCatalogPath) redirect(sunford.downloads);
  if (!page.managed && getProductSection(page.path)) redirect("/products");
  if (page.path === "/solutions") return <SolutionsOverview />;
  if (solutionDetails[page.path]) return <SolutionsPage path={page.path} />;
  if (page.path !== pathname && page.managed) redirect(page.path);
  if (page.path === legacyContactPath) redirect(sunford.contact);
  if (page.path === "/service" && !page.managed)
    return <AfterSalesPage contact={<ContactChannels />} />;
  if (page.path === "/about-us" && !page.managed) return <AboutPage />;
  const section = !page.managed ? getProductSection(page.path) : undefined;
  const collections = section ? await Promise.all(section.collectionPaths.map(getContentPage)) : [];
  const productHandles = section?.collectionPaths.length
    ? [...new Set(collections.flatMap((collection) => collection?.productHandles ?? []))]
    : page.productHandles;
  const allProducts = await getStorefrontProducts();
  const productIds = new Set(
    allProducts
      .filter((product) =>
        page.managed
          ? page.productIds?.includes(product.id)
          : productHandles.includes(product.sourceId || ""),
      )
      .map((product) => product.id),
  );
  const clientProducts = await getClientProducts();
  let products = clientProducts.filter((product) => productIds.has(product.id));
  if (section?.category) {
    const category = section.category;
    products = products.map((product) =>
      product.category === category ? product : { ...product, category },
    );
  }
  const title =
    section?.title ??
    (page.managed
      ? page.title
      : page.path === "/about-us"
        ? "รู้จัก Sunford"
        : page.title.replace(/\s*\|\s*Sunford$/i, ""));
  const softwareDetail = page.path.startsWith("/software/download/");
  const softwareEntry = softwareDetail
    ? (await getContentPage(sunford.downloads))?.softwareCatalog?.items.find(
        (item) => item.path === page.path,
      )
    : undefined;
  const linkedPages = (await getContentPages()).filter(
    (item) => item.kind !== "product" && item.path.startsWith(`${page.path}/`),
  );
  const formPage = /service\//.test(pathname);
  const hasContent =
    (page.text.trim().length > 40 ||
      ((page.warehouseOnly || softwareDetail) && Boolean(page.html.trim()))) &&
    !page.hasSourcePlaceholder;
  const proseHtml = softwareDetail ? page.html.replace(/<(\/?)h1(?=[\s>])/g, "<$1h2") : page.html;
  const introduction = section
    ? page.text
        .split(/สินค้าต่อหน้า|แท็กสินค้า|ขออภัย ไม่มีสินค้า/)[0]
        .trim()
        .split("\n")
        .slice(1)
        .join("\n")
        .trim()
    : "";
  const sectionIntro = introduction.length > 80 ? introduction : "";
  return (
    <main id="main-content" className="source-content-page">
      <header className="content-heading container">
        <p className="eyebrow">
          {page.kind === "collection" ? "THE SUNFORD COLLECTION" : "SUNFORD"}
        </p>
        <h1>{title}</h1>
        {sectionIntro && <p className="source-section-intro">{sectionIntro}</p>}
        {formPage && (
          <a className="button button-red" href={page.sourceUrl} target="_blank" rel="noreferrer">
            เปิดแบบฟอร์ม Sunford
          </a>
        )}
      </header>
      {/^\/software\/sunford-rls(1100|1800)$/.test(page.path) && (
        <nav
          className="container source-section-links"
          aria-label="เลือกซอฟต์แวร์ตามรุ่นเครื่องชั่ง RLS"
        >
          {["1100", "1800"].map((model) => (
            <Link
              key={model}
              href={`/software/download/sunford-rls${model}`}
              aria-current={page.path.endsWith(model) ? "page" : undefined}
            >
              SUNFORD RLS{model}
            </Link>
          ))}
        </nav>
      )}
      {softwareDetail && !page.images.length && softwareEntry?.image && (
        <div className="container software-detail-image">
          <ProductImage
            src={softwareEntry.image}
            alt={softwareEntry.title}
            width={480}
            height={360}
          />
        </div>
      )}
      {section && section.links.length > 0 && (
        <nav className="container source-section-links" aria-label={`เลือกหมวด${title}`}>
          {section.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={
                link.href.toLowerCase() === page.path.toLowerCase() ? "page" : undefined
              }
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
      {page.managed && page.images[0] && (
        <div className="container source-image-slot">
          <ProductImage src={page.images[0]} alt={page.title} width={1180} height={340} />
        </div>
      )}
      {page.managed && page.kind === "collection" && page.html && (
        <article
          className="source-prose container"
          dangerouslySetInnerHTML={{ __html: page.html }}
        />
      )}
      {page.kind === "collection" ? (
        <>
          {products.length ? (
            <ServerProductCatalog key={page.path} products={products} full heading={title} scoped />
          ) : (
            <div className="container source-empty">
              <p>ยังไม่มีสินค้าในหมวดหมู่นี้</p>
              <Link className="button button-outline" href="/products">
                ดูผลิตภัณฑ์ทั้งหมด
              </Link>
            </div>
          )}
        </>
      ) : (
        <>
          {!section && !softwareDetail && !page.images.length && (
            <div className="container source-image-slot">
              <ProductImage alt={page.title} width={1180} height={340} />
            </div>
          )}
          {!section && hasContent && (
            <article
              className="source-prose container"
              dangerouslySetInnerHTML={{ __html: proseHtml }}
            />
          )}
          {!section && !hasContent && (
            <div className="container source-empty">
              <p>สอบถามรายละเอียดเพิ่มเติมจากทีม Sunford</p>
              <Link className="button button-red" href={sunford.contact}>
                ติดต่อเรา
              </Link>
            </div>
          )}
        </>
      )}
      {section &&
        page.kind !== "collection" &&
        (products.length > 0 ? (
          <ServerProductCatalog key={page.path} products={products} full heading={title} scoped />
        ) : (
          <div className="container source-empty">
            <p>ยังไม่มีสินค้าในหมวดหมู่นี้</p>
            <Link className="button button-outline" href="/products">
              ดูผลิตภัณฑ์ทั้งหมด
            </Link>
          </div>
        ))}
      {page.videos?.length ? (
        <VideoGallery videos={page.videos} player={VideoGalleryPlayer} />
      ) : null}
      {linkedPages.length > 0 && (
        <section className="container source-related">
          <div className="section-heading">
            <h2>ค้นพบเพิ่มเติม.</h2>
          </div>
          <ContentDirectory
            pages={linkedPages.map(({ path, title, kind, images }) => ({
              path,
              title,
              kind,
              image: images[0],
            }))}
          />
        </section>
      )}
      <div className="container source-attribution">
        <a href={page.sourceUrl} target="_blank" rel="noreferrer">
          ดูข้อมูลต้นฉบับจาก Sunford
        </a>
      </div>
    </main>
  );
}

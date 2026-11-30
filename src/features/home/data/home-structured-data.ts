import { contactLocations } from "@/features/content/data/contact-locations";
import { sunford } from "@/features/home/data/brand";
import { getSiteOrigin, getSiteUrl } from "@/lib/site-url";

const facebookProfileUrl = "https://www.facebook.com/sunfordthai";
const youtubeChannelUrl = "https://www.youtube.com/@sunfordthai1215";
const legalName = "บริษัท ไทยโกลบอล ธุรกิจพัฒนา จำกัด";
const bangLenLocation = contactLocations.find((location) => location.id === "service")!;

function isHttpUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function formatThaiTelephone(phone: string): string {
  const trimmed = phone.trim();
  if (trimmed.startsWith("+")) return trimmed;
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 9 && digits.startsWith("02")) {
    return `+66-2-${digits.slice(2, 5)}-${digits.slice(5)}`;
  }
  if ((digits.length === 9 || digits.length === 10) && digits.startsWith("0")) {
    return `+66-${digits.slice(1, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return trimmed;
}

export function buildHomeStructuredData({
  description,
  phone = sunford.phone,
  email = sunford.email,
  line = sunford.line,
}: {
  description: string;
  phone?: string;
  email?: string;
  line?: string;
}) {
  const origin = getSiteOrigin();
  const homeUrl = getSiteUrl("/");
  const logoUrl = getSiteUrl("/images/sunford-logo.png");
  const websiteId = `${origin}/#website`;
  const organizationId = `${origin}/#organization`;
  const serviceCenterId = `${origin}/#service-center`;
  const telephone = formatThaiTelephone(phone);
  const serviceAddress = {
    "@type": "PostalAddress",
    streetAddress: "99 หมู่ 9 ต.บางระกำ",
    addressLocality: "อ.บางเลน",
    addressRegion: "จ.นครปฐม",
    postalCode: "73130",
    addressCountry: "TH",
  };
  const sameAs = [...new Set([facebookProfileUrl, line, youtubeChannelUrl].filter(isHttpUrl))];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: homeUrl,
        name: "SUNFORD",
        alternateName: ["ซันฟอร์ด", "SUNFORD Thailand"],
        description,
        inLanguage: "th-TH",
        publisher: { "@id": organizationId },
      },
      {
        "@type": "Organization",
        "@id": organizationId,
        name: "SUNFORD",
        legalName,
        alternateName: "ซันฟอร์ด",
        url: homeUrl,
        logo: {
          "@type": "ImageObject",
          url: logoUrl,
          width: 690,
          height: 141,
        },
        telephone,
        email,
        address: serviceAddress,
        contactPoint: {
          "@type": "ContactPoint",
          telephone,
          email,
          contactType: "customer service",
          areaServed: "TH",
          availableLanguage: ["th", "en"],
        },
        sameAs,
      },
      {
        "@type": "LocalBusiness",
        "@id": serviceCenterId,
        name: bangLenLocation.title,
        url: homeUrl,
        logo: logoUrl,
        telephone,
        email,
        address: serviceAddress,
        hasMap: bangLenLocation.map,
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            opens: "08:00",
            closes: "17:00",
          },
        ],
        parentOrganization: { "@id": organizationId },
        sameAs,
      },
    ],
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

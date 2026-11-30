import assert from "node:assert/strict";
import test from "node:test";
import {
  buildHomeStructuredData,
  serializeJsonLd,
} from "../../src/features/home/data/home-structured-data";

function withSiteUrl(value: string | undefined, run: () => void) {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;
  if (value === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
  else process.env.NEXT_PUBLIC_SITE_URL = value;
  try {
    run();
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = previous;
  }
}

test("buildHomeStructuredData emits WebSite, Organization, and LocalBusiness using active site origin", () => {
  withSiteUrl("https://www.sunford.co", () => {
    const schema = buildHomeStructuredData({
      description: "เครื่องชั่งดิจิทัลและโซลูชันการชั่งจาก SUNFORD",
      phone: "03-427-6999",
      email: "info@sunford.co.th",
      line: "https://line.me/R/ti/p/@sunford",
    });

    assert.equal(schema["@context"], "https://schema.org");
    const graph = schema["@graph"];
    assert.deepEqual(
      graph.map((node) => node["@type"]),
      ["WebSite", "Organization", "LocalBusiness"],
    );

    const [website, organization, localBusiness] = graph as Record<string, unknown>[];
    assert.equal(website["@id"], "https://www.sunford.co/#website");
    assert.equal(website.url, "https://www.sunford.co/");
    assert.equal(website.name, "SUNFORD");
    assert.deepEqual(website.alternateName, ["ซันฟอร์ด", "SUNFORD Thailand"]);
    assert.deepEqual(website.publisher, { "@id": "https://www.sunford.co/#organization" });

    assert.equal(organization["@id"], "https://www.sunford.co/#organization");
    assert.equal(organization.legalName, "บริษัท ไทยโกลบอล ธุรกิจพัฒนา จำกัด");
    assert.equal(organization.telephone, "+66-34-276-999");
    assert.deepEqual(organization.logo, {
      "@type": "ImageObject",
      url: "https://www.sunford.co/images/sunford-logo.png",
      width: 690,
      height: 141,
    });
    assert.deepEqual(organization.sameAs, [
      "https://www.facebook.com/sunfordthai",
      "https://line.me/R/ti/p/@sunford",
      "https://www.youtube.com/@sunfordthai1215",
    ]);

    assert.equal(localBusiness["@id"], "https://www.sunford.co/#service-center");
    assert.equal(localBusiness.name, "ศูนย์บริการลูกค้าซันฟอร์ด");
    assert.equal("image" in localBusiness, false);
    assert.equal(localBusiness.logo, "https://www.sunford.co/images/sunford-logo.png");
    assert.deepEqual(localBusiness.parentOrganization, {
      "@id": "https://www.sunford.co/#organization",
    });
    assert.equal((localBusiness.address as Record<string, unknown>).postalCode, "73130");
    assert.equal((localBusiness.address as Record<string, unknown>).addressCountry, "TH");
  });
});

test("buildHomeStructuredData filters invalid sameAs values and serializeJsonLd escapes script breaks", () => {
  withSiteUrl(undefined, () => {
    const schema = buildHomeStructuredData({
      description: "</script><script>alert(1)</script>",
      line: "/relative-not-url",
    });
    const organization = schema["@graph"][1] as Record<string, unknown>;
    assert.deepEqual(organization.sameAs, [
      "https://www.facebook.com/sunfordthai",
      "https://www.youtube.com/@sunfordthai1215",
    ]);

    const serialized = serializeJsonLd(schema);
    assert.equal(serialized.includes("</script>"), false);
    assert.equal(serialized.includes("\\u003c/script>"), true);
    assert.deepEqual(JSON.parse(serialized), schema);
  });
});

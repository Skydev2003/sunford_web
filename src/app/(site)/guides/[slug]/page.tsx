import type { Metadata } from "next";
import { buyingGuideSlugs } from "@/features/content/data/buying-guides";
import { technicalManualPath } from "@/features/content/data/technical-manuals";
import { technicalManuals } from "@/features/content/server/technical-manuals";
import { getSiteUrl } from "@/lib/site-url";
import { getGuidebookChapter, GuidebookChapter } from "../guidebook";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [
    ...buyingGuideSlugs.map((slug) => ({ slug })),
    ...technicalManuals.map(({ slug }) => ({ slug })),
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: getGuidebookChapter(slug).title,
    alternates: { canonical: getSiteUrl(technicalManualPath(slug)) },
  };
}

export default async function Page({ params }: Props) {
  return <GuidebookChapter slug={(await params).slug} />;
}

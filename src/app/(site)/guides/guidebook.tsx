import "server-only";

import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, ChevronDown, List, Scale, Wrench, type LucideIcon } from "lucide-react";
import { guidebookBuyingGuides } from "@/features/content/data/buying-guides";
import {
  installationGuides,
  productAdvice,
  technicalManualIndex,
  technicalManualPath,
  technicalManualTitle,
  usageGuide,
} from "@/features/content/data/technical-manuals";
import {
  prepareTechnicalManualChapter,
  technicalManuals,
} from "@/features/content/server/technical-manuals";
import { GuidebookFragment } from "./guidebook-fragment";
import styles from "./guidebook.module.css";

const manualChapters: {
  id: string;
  title: string;
  icon: LucideIcon;
  links: { slug: string; label: string }[];
  overview?: string;
}[] = [
  {
    id: "usage-guides",
    title: "คู่มือการใช้งาน",
    icon: BookOpen,
    links: [usageGuide, ...productAdvice],
  },
  ...guidebookBuyingGuides.map(({ slug, title, sections }) => ({
    id: slug,
    title,
    icon: Scale,
    overview: technicalManualPath(slug),
    links: sections.map(({ title, slug }) => ({ slug, label: title })),
  })),
  {
    id: "installation-guides",
    title: "คู่มือติดตั้งและไฟล์ประกอบ",
    icon: Wrench,
    links: installationGuides,
  },
];

export function GuidebookIndex() {
  return (
    <main className={`source-content-page ${styles.page}`} id="main-content">
      <div className="container">
        <header className={styles.heading}>
          <h1>{technicalManualTitle}</h1>
          <p>เลือกคู่มือการใช้งาน การติดตั้ง หรือคำแนะนำก่อนเลือกเครื่องชั่งและอุปกรณ์ซันฟอร์ด</p>
        </header>
        <GuideNavigation />
      </div>
    </main>
  );
}

export function GuidebookChapter({ slug }: { slug: string }) {
  const { title: chapterTitle, content, outline } = getGuidebookChapter(slug);

  return (
    <main className={`source-content-page ${styles.page}`} id="main-content">
      <div className={`container ${styles.layout}`}>
        <aside className={styles.desktopNavigation}>
          <GuideNavigation selected={slug} />
        </aside>
        <details className={styles.mobileNavigation}>
          <summary>
            <List size={18} aria-hidden="true" />
            สารบัญคู่มือ
            <ChevronDown className={styles.chevron} size={18} aria-hidden="true" />
          </summary>
          <GuideNavigation selected={slug} />
        </details>
        <article
          className={styles.chapter}
          id="guide-content"
          aria-labelledby="guide-title"
          tabIndex={-1}
        >
          <header className={styles.heading}>
            <h1 id="guide-title">{chapterTitle}</h1>
          </header>
          {content}
        </article>
        {outline.length > 0 && (
          <aside className={styles.onPage}>
            <nav aria-label="ในหน้านี้">
              <p>ในหน้านี้</p>
              <ul>
                {outline.map(({ id, label }) => (
                  <li key={id}>
                    <a href={`#${id}`}>{label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        )}
      </div>
    </main>
  );
}

export const getGuidebookChapter = cache((guide: string) => {
  const buyingGuide = guidebookBuyingGuides.find(
    ({ slug, sections }) => slug === guide || sections.some((section) => section.slug === guide),
  );
  const articleClassName = `source-prose ${styles.article}`;
  if (buyingGuide) {
    const topic = buyingGuide.sections.find(({ slug }) => slug === guide);
    const sections = topic ? [topic] : buyingGuide.sections;
    return {
      title: topic?.title ?? buyingGuide.title,
      outline: [],
      content: (
        <div className={articleClassName}>
          {!topic && <GuidebookFragment key={buyingGuide.slug} />}
          {!topic && <Link href={buyingGuide.productHref}>ดูสินค้าในหมวดนี้</Link>}
          {sections.map(({ id, title, advice, links }) => (
            <section id={id} key={id}>
              {!topic && <h2>{title}</h2>}
              <p>{advice}</p>
              {links.length > 0 && (
                <ul>
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href}>{label}</Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      ),
    };
  }

  const manual = technicalManuals.find((entry) => entry.slug === guide);
  if (!manual) notFound();
  const { html, outline } = prepareTechnicalManualChapter(manual.html);
  return {
    title: manual.title,
    outline,
    content: <div className={articleClassName} dangerouslySetInnerHTML={{ __html: html }} />,
  };
});

function GuideNavigation({ selected }: { selected?: string }) {
  return (
    <nav className={styles.guideNavigation} aria-label="บทและคู่มือ">
      {selected && (
        <Link className={styles.navigationTitle} href={technicalManualIndex}>
          {technicalManualTitle}
        </Link>
      )}
      {manualChapters.map(({ id, title, icon: Icon, links, overview }) => (
        <details
          key={id}
          className={styles.navChapter}
          open={!selected || id === selected || links.some(({ slug }) => slug === selected)}
        >
          <summary>
            <Icon size={17} aria-hidden="true" />
            <span>{title}</span>
            <ChevronDown className={styles.chevron} size={15} aria-hidden="true" />
          </summary>
          <ul>
            {!selected && overview && (
              <li>
                <Link href={overview}>ภาพรวม {title}</Link>
              </li>
            )}
            {links.map(({ slug, label }) => (
              <li key={slug}>
                <Link
                  href={
                    selected
                      ? `${technicalManualPath(slug)}#guide-content`
                      : technicalManualPath(slug)
                  }
                  aria-current={slug === selected ? "page" : undefined}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </nav>
  );
}

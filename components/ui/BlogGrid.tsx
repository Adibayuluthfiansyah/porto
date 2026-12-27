import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { demo } from "@/components/afterimage/demo";
import ArchiveIndex, { type BlogPost } from "./ArchiveIndex";
import "@/app/[locale]/blog/notes.css";

function Desk() {
  return (
    <div className="archive-desk" aria-hidden="true">
      <Image src="/afterimage/private-archive.webp" width={1774} height={887}
        unoptimized fetchPriority="high" loading="eager" alt="" />
      <Image className="archive-stamp" src="/afterimage/saturn.svg" width={58} height={58} unoptimized alt="" />
    </div>
  );
}

function Sketch() {
  const t = useTranslations("blog");
  const locale = useLocale();
  return (
    <details className="archive-sketch">
      <summary>
        <span>{t("turn")}</span><span>{t("close")}</span>
        <svg viewBox="0 0 32 22" width="32" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M2 17C3 1 25 -4 30 15M19 11L30 16 31 4"/>
        </svg>
      </summary>
      <div className="archive-paper">
        <div className="paper-heading">
          <b>Afterimage</b> {t("sketch")}
        </div>
        <h2>{t("key")}</h2>
        <p>{t.rich("delete", { keys: keys => <kbd>{keys}</kbd> })}</p>
        <code><span>02</span> <del>{demo[1]}</del></code>
        <p>{t("revision")}</p>
        <a href={`/${locale}#creed`}>{t("trace")} <span aria-hidden="true">→</span></a>
      </div>
    </details>
  );
}

export default function BlogGrid({ posts }: { posts: BlogPost[] }) {
  const t = useTranslations("blog");
  const locale = useLocale();
  const count = posts.length;
  return (
    <>
      <section className="journal" lang={locale}>
        <Desk />
        <div className="archive-intro">
          <p className="slug">{t("archive")}</p>
          <h1 className="press">
            {t("heading")}
            <svg viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 25Q94 4 291 6C234 8 115 11 48 22M133 20Q240 10 296 13"/>
            </svg>
          </h1>
          <p className="archive-deck">{t("sketchIntro")}</p>
        </div>
        <Sketch />
        <div className="archive-entry">
          {count ? (
            <a className="action" href="#notes">
              {locale === "id" ? `Baca ${count} catatan` : `Read ${count} ${count === 1 ? "note" : "notes"}`}
              <span aria-hidden="true">↓</span>
            </a>
          ) : (
            <Link className="action" href="/projects">{t("projectsLink")} <span aria-hidden="true">↗</span></Link>
          )}
        </div>
      </section>
      {count > 0 && <ArchiveIndex posts={posts} />}
    </>
  );
}

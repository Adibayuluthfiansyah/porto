"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import Image from "next/image";
import { useLinkStatus } from "next/link";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";
import { isCurrent, pages, returnToOpening } from "./navigation";
import { chapters } from "./demo";
import styles from "./Bar.module.css";

function Pending() {
  const { pending } = useLinkStatus();
  return pending ? <span className={styles.waiting} aria-hidden="true" /> : null;
}

const stops = ["home", ...chapters.map(c => c.anchor), "profil", "kontak"];

export function currentChapter() {
  const marker = innerHeight * .5;
  return stops.reduce((active, anchor) => {
    const rect = document.getElementById(anchor)?.getBoundingClientRect();
    return rect && rect.top <= marker ? anchor : active;
  }, "home");
}

export default function Bar({ inert, trigger, open, journey }: {
  journey: boolean;
  inert: boolean;
  trigger: Ref<HTMLButtonElement>;
  open: () => void;
}) {
  const id = useLocale() === "id";
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const index = useRef<HTMLDialogElement>(null);
  const [chapter, setChapter] = useState("home");
  const number = chapters.findIndex(item => item.anchor === chapter) + 1;
  const main = id ? "Menu utama" : "Main menu";
  const contents = id ? "Bab di beranda" : "Homepage chapters";
  const close = id ? "Tutup" : "Close";
  const names = [id ? "Pembuka" : "Opening", "CREED", "RiffKernel", "PoseStrip",
    "Dinsos", "o7ong", id ? "Profil" : "Profile", id ? "Alamat email" : "Email address"];
  const topics = ["", id ? "Keamanan web" : "Web security", "Audio", "Photobooth",
    id ? "Arsip" : "Archives", id ? "Tagihan" : "Invoicing"];

  useEffect(() => {
    const events = new AbortController();
    const { signal } = events;
    const desktop = matchMedia("(min-width: 1080px)");
    desktop.addEventListener("change", () => {
      if (desktop.matches && menu.current?.open) {
        menu.current.close();
        document.querySelector<HTMLElement>("header nav [aria-current]")?.focus();
      }
    }, { signal });
    window.addEventListener("popstate", () => {
      menu.current?.close();
      index.current?.close();
    }, { signal });
    return () => events.abort();
  }, []);

  useEffect(() => {
    if (!journey) return;
    const sections = document.querySelectorAll("#home > section[id], #home > footer");
    let observer: IntersectionObserver;
    function track() {
      observer?.disconnect();
      observer = new IntersectionObserver(() => setChapter(currentChapter()), {
        rootMargin: `0px 0px -${Math.floor(innerHeight / 2)}px 0px`,
      });
      sections.forEach(section => observer.observe(section));
    }
    track();
    window.addEventListener("resize", track);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", track);
    };
  }, [journey]);

  function home(event: { preventDefault(): void }) {
    if (journey && returnToOpening()) event.preventDefault();
  }

  function showChapters() {
    menu.current?.close();
    setChapter(currentChapter());
    index.current?.showModal();
  }

  function showMenu() {
    index.current?.close();
    menu.current?.showModal();
  }

  function destinations() {
    return pages.map((page) => (
      <Link key={page.href} href={page.href} prefetch={false}
        aria-current={isCurrent(path, page.href) ? "page" : undefined}
        onNavigate={event => {
          menu.current?.close();
          if (page.href === "/") home(event);
        }}>
        {id ? page.id : page.en}
        <Pending />
      </Link>
    ));
  }

  function shortcut(event: React.KeyboardEvent) {
    if (event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.nativeEvent.isComposing) return;
    if (event.key === ":" || event.key === "/") {
      event.preventDefault();
      open();
    }
  }

  function heading(title: string) {
    return <div className={styles.heading}>
      <span>{title}</span>
      <button type="button" onClick={e => e.currentTarget.closest("dialog")?.close()}>
        {close} <i aria-hidden="true" />
      </button>
    </div>;
  }

  return <header className={styles.bar} inert={inert}>
    <div className={styles.brand}>
      <Link href="/" prefetch={false} onNavigate={home} aria-label={id ? "MORN1NGST4R, beranda" : "MORN1NGST4R, home"}>
        <Image src="/afterimage/saturn.svg" width={64} height={64} alt="" unoptimized />
        <Pending />
      </Link>
      {journey && <button type="button" className={styles.chapters} aria-haspopup="dialog"
        aria-label={number ? `${contents}, 0${number} · ${names[number]}` : contents} aria-controls="chapter-index"
        onClick={showChapters}>{id ? "Bab" : "Chapters"} <span aria-hidden="true">{number ? "0" + number : "↓"}</span></button>}
    </div>
    <nav className={styles.routes} aria-label={main}>{destinations()}</nav>
    <noscript>
      <details>
        <summary>Menu</summary>
        <nav aria-label={main}>{destinations()}</nav>
      </details>
      <a href={`/${id ? "en" : "id"}${path === "/" ? "" : path}`}
        hrefLang={id ? "en" : "id"} aria-label={id ? "English" : "Bahasa Indonesia"}>
        {id ? "EN" : "ID"}
      </a>
    </noscript>
    <div className={styles.tools}>
      <button className={styles.prompt} type="button" ref={trigger} aria-haspopup="dialog"
        aria-label="Terminal" aria-keyshortcuts=": /" onClick={open}>
        <span aria-hidden="true">&gt;_</span><span>Terminal</span>
      </button>
      <LanguageSwitcher />
      <button className={styles.toggle} type="button" aria-label={main} aria-controls="site-menu"
        aria-haspopup="dialog" onClick={showMenu}>Menu <i aria-hidden="true" /></button>
    </div>
    <dialog data-navigation id="site-menu" ref={menu} className={styles.panel} aria-label={main}
      onKeyDown={shortcut}>
      {heading(main)}
      <nav aria-label={main}>{destinations()}</nav>
      <div className={styles.links}>
        <button type="button" aria-haspopup="dialog" onClick={open}>&gt;_ Terminal</button>
        {journey && <button type="button" aria-haspopup="dialog" onClick={showChapters}>{id ? "Bab" : "Chapters"} ↓</button>}
        <a href="/CV.pdf" download onClick={() => menu.current?.close()}>{id ? "Unduh" : "Download"} CV (PDF) ↓</a>
      </div>
    </dialog>
    {journey && <dialog data-navigation id="chapter-index" ref={index} className={styles.panel} aria-label={contents}
      onKeyDown={shortcut}>
      {heading(contents)}
      <nav aria-label={contents}>
        {stops.map((anchor, i) => <a key={anchor} href={"#" + anchor}
          aria-current={chapter === anchor ? "location" : undefined}
          onClick={() => index.current?.close()}>
          <span aria-hidden="true">{i === 0 ? "↑" : i > 5 ? "↓" : "0" + i}</span>{names[i]}
          {topics[i] && <small>{topics[i]}</small>}
        </a>)}
      </nav>
      <div className={styles.switcher}>
        <button type="button" aria-haspopup="dialog" onClick={showMenu}>← {main}</button>
      </div>
    </dialog>}
  </header>;
}

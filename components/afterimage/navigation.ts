export const pages = [
  { key: "1", en: "Home", id: "Beranda", href: "/" },
  { key: "3", en: "Work", id: "Karya", href: "/projects" },
  { key: "2", en: "About", id: "Tentang", href: "/about" },
  { key: "4", en: "Experience & CV", id: "Pengalaman & CV", href: "/resume" },
  { key: "6", en: "Notes", id: "Catatan", href: "/blog" },
  { key: "5", en: "Contact", id: "Kontak", href: "/contact" },
] as const;

export const shortcuts = [...pages].sort((a, b) => Number(a.key) - Number(b.key));

export function isCurrent(path: string, href: string) {
  return path === href || (href !== "/" && path.startsWith(href + "/"));
}

export function returnToOpening() {
  if (!document.getElementById("home")) return false;
  window.dispatchEvent(new Event("afterimage:opening"));
  if (location.hash || location.search || scrollY > 0) {
    history.pushState({ afterimage: 0 }, "", location.pathname);
  }
  document.getElementById("main")?.focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
  return true;
}

"use client";

import { useLocale } from "next-intl";
import IdeShell from "@/components/ide/IdeShell";
import { Link } from "@/i18n/routing";

export default function PageError({retry}:{retry:()=>void}){
  const id=useLocale()==="id";
  return <IdeShell>
    <section className="interruption">
      <span className="slug">MORN1NGST4R</span>
      <h1>{id?"Halaman gagal dimuat.":"Couldn’t load this page."}</h1>
      <button className="action" onClick={retry}>{id?"Coba lagi":"Try again"} ↻</button>
      <Link className="action" href="/">{id?"Beranda":"Home"} ↗</Link>
    </section>
  </IdeShell>
}

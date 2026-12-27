import Image from "next/image";

import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { PROJECTS } from "@/lib/projects";
import { chapters, demoCommit } from "./demo";
import Workbench, { Title } from "./Workbench";
import CopyEmail from "./Finale";
import Controller, { DocumentArrival } from "./Controller";
import styles from "./Journey.module.css";

const name = "Adibayu Luthfiansyah Setyawan";

export default async function Journey({ locale }: { locale: string }) {
  const messages = await getTranslations({ locale });
  const t = await getTranslations({ locale, namespace: "afterimage" });
  const items = messages.raw("projects.items") as { id: string; imageAlts?: string[] }[];
  const email = messages("contact.emailValue");
  const labels = t.raw("controls") as typeof import("@/messages/en.json").afterimage.controls;
  const actions = {
    posestrip: ["shutter", labels.print, labels.photo],
    dinsos: ["file", labels.file, labels.inbox],
    o7ong: ["bill", labels.bill, labels.draft],
  };

  return (
    <Controller labels={labels} className={styles.journey}>
      <div id="world" aria-hidden="true" />
      <Workbench name={name} id={locale === "id"} />
      <section className="open">
        <div className="credit">
          <Title />
          <div className="byline">
            <span>{name}</span>
            <span>{t("role")}</span><span>Pontianak, Indonesia</span>
          </div>
        </div>
        <div className="edge">
          <a className="start" href="#creed">
            <svg viewBox="0 0 24 32" width="20" height="32" aria-hidden="true">
              <path d="M12 1V30M2 20L12 30L22 20" fill="none" stroke="currentColor" strokeWidth="2"/>
            </svg>
            <span>
              <b>{t("start")}</b>{" "}
              <span className="prompt">{t("question")}</span>
              <span className="historyHint">{locale === "id" ? "Lihat riwayat baris 02" : "See the history of line 02"}</span>
            </span>
          </a>
          <button hidden id="motion" aria-pressed="true">{labels.on}</button>
        </div>
      </section>
      <DocumentArrival />
      {chapters.map(({anchor,slug,image,size},i) => {
        const project = PROJECTS.find(p => p.slug === slug)!;
        const item = items.find(entry => entry.id === project.id)!;
        const action = anchor === "creed" || anchor === "riffkernel" ? null : actions[anchor];
        const guitar = anchor === "riffkernel";
        const src = guitar ? "/afterimage/guitar.webp" : project.images[image] ?? project.images[0];
        const title = t(anchor+".title");
        return (
          <section tabIndex={-1} id={anchor} key={slug} className={[1,3,4].includes(i) ? "right" : undefined}>
            <div className="copy">
              <span className="meta">0{i+1} / {t(anchor+".meta")}</span>
              <h2>{title}</h2>
              {i === 0 && <p className="lead" data-previous={locale === "id" ? `Commit ${demoCommit} masih menyimpan kuncinya.` : `Commit ${demoCommit} still holds the key.`}>
                <span>{t(anchor+".lead")}</span>
              </p>}
              {(i === 1 || i === 2) && <p className="lead">{t(anchor+".lead")}</p>}
              <p>{t(anchor+".body")}{guitar && " "+t("beta")}</p>
              {anchor === "creed" && (
                <div className="actions" hidden>
                  <button id="trace" aria-pressed="false">{labels.open}</button>
                  <output id="finding">{labels.empty}</output>
                </div>
              )}
              {guitar && (
                <div id="instrument" hidden>
                  <div className="actions">
                    <button id="play">{labels.play}</button>
                    <button id="drive" aria-pressed="false">{labels.driveOff}</button>
                    <svg className={styles.signal} viewBox="0 0 128 36" aria-hidden="true">
                      <path data-wave="" d="M0 18H128" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </div>
                  <div className="strings">{["E4","B3","G3","D3","A2","E2"].map(note=><button type="button" data-string key={note}>{note}</button>)}</div>
                  <small id="audioState" role="status"><span>{t("pluck")} <span className="keyHint">{t("pluckKeys")} </span></span>{t("syntheticAudio")}</small>
                </div>
              )}
              {action && <div className="actions" hidden><button id={action[0]} aria-pressed="false">{action[1]}</button><output>{action[2]}</output></div>}
              <a className="source" href={project.url}>{t(anchor+".link")}</a>
              {i > 1 && <a className="source" href={anchor==="posestrip" ? project.images[2] : src}
                aria-label={t(anchor+".image")+" · "+title+" ("+(locale==="id" ? "gambar" : "image")+")"}>{t(anchor+".image")}</a>}
              <Link className="source" prefetch={false} aria-label={t("projects")+" · "+title} href={"/projects#project-info-"+slug}>{t("projects")}</Link>
            </div>
            <Image className="still" src={src} alt={guitar ? t("guitar") : item.imageAlts?.[image] || title}
              width={size[0]} height={size[1]} loading="lazy" fetchPriority="low" unoptimized />
          </section>
        );
      })}
      <section tabIndex={-1} id="profil">
        <div className="copy">
          <span className="meta">MORN1NGST4R &nbsp; / &nbsp; Pontianak</span>
          <h2 aria-label={name}>Adibayu<br/>Luthfiansyah<br/>Setyawan</h2>
          <p>{t.rich("bio", { editor: text => <a href="https://github.com/Adibayuluthfiansyah/nvim-config" title="Event Horizon">{text}</a> })}</p>
          <p>{t.rich("security", { letter: text => <a href="/CSIRT-BMKG.pdf">{text}</a> })}</p>
          <a className="source" href="/CV.pdf" download>CV (PDF)</a>
          <a className="source" href="https://github.com/Adibayuluthfiansyah">GitHub</a>
          <a className="source" href="#kontak">{t("reach")}</a>
        </div>
        <Image className="still" src="/hero.webp" alt={name} width={432} height={578} unoptimized />
      </section>
      <footer tabIndex={-1} id="kontak" aria-labelledby="contact-title">
        <div className="address">
          <div className="meta">MORN1NGST4R &nbsp; / &nbsp; Pontianak</div>
          <h2 id="contact-title">{t("contact")}</h2>
          <p>{t("email")}</p>
          <a className="mail" href={"mailto:" + email}>{email}</a>
          <CopyEmail address={email} copy={{label: t("copy"), done: t("copied"), error: t("copyError")}} />
        </div>
        <div className="edge">
          <div className="social">
            <a href="https://github.com/Adibayuluthfiansyah">GitHub</a>
            <a href="https://www.linkedin.com/in/adibayuluthfiansyah/">LinkedIn</a>
            <a href="https://instagram.com/adibayuluthfiansyah">Instagram</a>
            <a href="/CV.pdf" download>{locale === "id" ? "Unduh CV (PDF)" : "Download CV (PDF)"}</a>
          </div>
          <a href="#home">{t("back")} ↑</a>
        </div>
      </footer>
    </Controller>
  );
}

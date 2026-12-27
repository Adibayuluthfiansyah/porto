import Image from "next/image";
import { demo, demoFile } from "./demo";

export function Title() {
  return (
    <h1>
      MORN1NGST4R
      <svg viewBox="0 0 852 72" fill="none" stroke="currentColor" strokeWidth="10" aria-hidden="true">
        <path d="M5 70V6H9L43 54 77 6H81V70 M121 6H144Q164 6 164 25V47Q164 66 144 66H121Q101 66 101 47V25Q101 6 121 6Z"/>
        <path d="M184 70V6H228Q246 6 246 21V24Q246 39 228 39H184M219 39L247 69 M267 70V6H271L327 66H331V2"/>
        <path d="M350 24L376 6H380V70 M404 70V6H408L464 66H468V2"/>
        <path d="M554 23Q554 6 534 6H508Q488 6 488 25V47Q488 66 508 66H534Q554 66 554 49V39H522"/>
        <path d="M636 22Q636 6 617 6H592Q574 6 574 21Q574 34 592 35L619 37Q637 38 637 51Q637 66 619 66H592Q573 66 573 49"/>
        <path d="M649 7H713 M681 7V70 M750 4L705 48H768 M751 22V70"/>
        <path d="M783 70V6H827Q846 6 846 21V24Q846 39 827 39H783 M818 39L846 69"/>
      </svg>
    </h1>
  );
}

export default function Workbench({ name, id }: { name: string; id: boolean }) {
  return (
    <div className="negative">
      <link rel="preload" as="image" href="/afterimage/strike.webp" fetchPriority="high"
        media="(orientation: landscape) and (prefers-reduced-motion: no-preference) and (scripting: enabled)" />
      <link rel="preload" as="image" href="/afterimage/strike-tall.webp" fetchPriority="high"
        media="(orientation: portrait) and (prefers-reduced-motion: no-preference) and (scripting: enabled)" />
      <Image className="studio" src="/afterimage/last-session.webp" width={1774} height={887} alt="" unoptimized loading="eager" fetchPriority="low" />
      <div className="rain" aria-hidden="true"><i /><i /><i /></div>
      <div className="seat">
        <div className="operator">
          <Image className="photo" src="/hero.webp" width={432} height={578} alt={name} unoptimized loading="eager" fetchPriority="low" />
        </div>
      </div>
      <div className="desk">
        <div className="stand" />
      </div>
      <div className="buffer" dir="ltr">
        <div className="filename">nvim ~/creed/{demoFile}</div>
        <div><span>01</span>{demo[0]}</div>
        <div className="second"><span>02</span><b aria-hidden="true">{demo[1]}</b><i /><em /></div>
        <div><span>03</span>{demo[2]}</div>
        <button className="undo" hidden>
          <svg width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2 7h8a5 5 0 0 1 0 10H7 M7 2L2 7l5 5"/>
          </svg>
          <span>{id ? "Pulihkan baris 02" : "Restore line 02"}</span>
          <span>{id ? "Hapus lagi" : "Clear line 02"}</span>
        </button>
        <button className="blackout" type="button" aria-keyshortcuts="Enter" hidden
          data-skip={id ? "Lewati" : "Skip"} data-replay={id ? "Ulangi" : "Replay"} data-cancel={id ? "Batal" : "Cancel"}
          data-description={id ? "Simulasi riwayat baris 02" : "Line 02 history simulation"}>
          <span aria-hidden="true">↵</span><b>{id ? "Lihat jejak" : "View trace"}</b>
        </button>
      </div>
      <div className="board" aria-hidden="true" />
      <div className="keystroke" aria-hidden="true"/>
    </div>
  );
}

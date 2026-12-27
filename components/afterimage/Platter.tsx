import Image from "next/image";
import { demo } from "./demo";

const metal = "/afterimage/platter.webp";

export default function Platter({ name }: { name: string }) {
  return (
    <div className="negative">
      <div className="drive">
        <Image className="hardware" src={metal} width={1672} height={941} alt="" unoptimized preload fetchPriority="high" />
        <svg className="inlay" viewBox="0 0 1672 941" aria-hidden="true">
          <defs>
            <linearGradient id="well" x1="0" y1=".5" x2="1" y2=".15">
              <stop stopColor="#101010"/><stop offset=".64" stopColor="#090909"/><stop offset="1" stopColor="#070707"/>
            </linearGradient>
            <linearGradient id="rim" x2="0" y2="1">
              <stop stopColor="#483729"/><stop offset=".5" stopColor="#0a0a0a"/><stop offset="1" stopColor="#b7997e"/>
            </linearGradient>
          </defs>
          <path fill="#080808" d="M1373 408 1502 447 1672 477V941H1500L1320 722Z"/>
          <path fill="url(#well)" d="M967 349 1389 411 Q1427 607 1388 736L971 400Z"/>
          <path fill="none" stroke="url(#rim)" strokeWidth="4" d="M1389 409 Q1427 607 1388 736"/>
        </svg>
        <Image className="photo" src="/hero.webp" width={432} height={578} alt={name} unoptimized preload fetchPriority="high" />
        <canvas className="emulsion" aria-hidden="true" />
        <svg className="pickup" viewBox="0 0 1672 941" aria-hidden="true">
          <defs>
            <clipPath id="reed">
              <path clipRule="evenodd" d="M975 360 977 355 1096 374 1101 369 1121 370 1128 369 1189 381 1190 386 1214 395 1219 392 1514 457 1525 449 1600 468 1615 479 1672 485 1672 941 1564 941 1449 760 1449 704 1189 466 1173 466 1106 424 1085 410 1050 394Z M1258 452Q1261 434 1282 437L1416 468Q1442 474 1440 499L1434 551Q1426 581 1391 566L1270 483Q1250 471 1258 452Z"/>
            </clipPath>
            <clipPath id="mirror">
              <path d="M974 372L1045 404 1157 457 1401 668 1394 722 1180 536 1097 478 1030 420Z"/>
            </clipPath>
            <radialGradient id="needle">
              <stop stopColor="#fff4da"/><stop offset=".09" stopColor="#ff6a3a"/><stop offset=".36" stopColor="#e63313" stopOpacity=".4"/><stop offset="1" stopColor="#ff2800" stopOpacity="0"/>
            </radialGradient>
            <path id="file-track" d="M 104 -159 A949 949 0 0 1 1053 790"/>
          </defs>
          <g className="track">
            <circle cx="104" cy="790" r="973" fill="none" stroke="#fd4325" strokeWidth="1.8"/>
            <circle cx="104" cy="790" r="982" fill="none" stroke="#ff6138" strokeWidth=".7" opacity=".42"/>
            <text fill="#ff684c" letterSpacing="2">
              <textPath href="#file-track" textAnchor="end" startOffset="68%"><tspan className="traceKey">{demo[1]}  ·  </tspan>02</textPath>
            </text>
          </g>
          <g className="arm">
            <image href={metal} width="1672" height="941" clipPath="url(#mirror)" opacity=".8" />
            <image href={metal} width="1672" height="941" clipPath="url(#reed)" />
            <circle cx="977" cy="360" r="23" fill="url(#needle)" />
          </g>
        </svg>
        <div className="reflection" aria-hidden="true" />
      </div>
    </div>
  );
}

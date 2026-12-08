import { useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { BrandWordmark } from "@/components/BrandMark";
import type { Nacin } from "./DovrsiProfilKapija";

// Prvi od dva koraka pre dashboard-a: "Kako radiš sa klijentima?". Isti ekran kao
// PrviUlazakNacinView u aplikaciji (orbita iz design/online-uzivo/mockup.html), isti tekst i
// isti upis (trener_postavi_nacin_rada + trener_zatvori_online_karticu), pa ko odgovori ovde
// ne dobija to pitanje u aplikaciji.

export const OPCIJE: { id: Nacin; naziv: string; opis: string }[] = [
  { id: "uzivo", naziv: "Uživo", opis: "Termini u studiju ili teretani, članarine, puls uživo" },
  { id: "online", naziv: "Online", opis: "Program, ishrana i nedeljni izveštaj, bez termina" },
  { id: "oba", naziv: "Uživo i online", opis: "Imaš obe vrste klijenata" },
];

const S = { x: 180, y: 152 };
const ONLINE: [number, number, string][] = [
  [37.3, 114.9, "NS"], [96.1, 52.5, "JI"], [263.9, 52.5, "MR"],
  [322.7, 114.9, "VK"], [319.1, 197.0, "DT"], [40.9, 197.0, "MP"],
];
const STUDIO: [number, number, string][] = [[110.4, 177.3, "AM"], [249.6, 177.3, "LP"], [180, 226, "SI"]];

function IkonaTelefon({ x, y }: { x: number; y: number }) {
  return <rect x={x - 2.6} y={y - 4} width={5.2} height={8} rx={1.4} fill="none" stroke="#fff" strokeWidth={1.4} />;
}
function IkonaBucica({ x, y }: { x: number; y: number }) {
  return (
    <g fill="#fff">
      <rect x={x - 5} y={y - 2.6} width={1.8} height={5.2} rx={0.6} />
      <rect x={x - 2.8} y={y - 3.6} width={1.8} height={7.2} rx={0.6} />
      <rect x={x - 1} y={y - 0.7} width={2} height={1.4} />
      <rect x={x + 1} y={y - 3.6} width={1.8} height={7.2} rx={0.6} />
      <rect x={x + 3.2} y={y - 2.6} width={1.8} height={5.2} rx={0.6} />
    </g>
  );
}

function Orbita({ slovo, istaknut }: { slovo: string | null; istaknut: Nacin | null }) {
  const jOnline = istaknut === "uzivo" ? 0.28 : 1;
  const jStudio = istaknut === "online" ? 0.28 : 1;
  return (
    <svg viewBox="0 0 360 300" className="kr-orbita mx-auto block w-full max-w-[520px] overflow-visible" aria-hidden>
      <defs>
        <radialGradient id="krGl"><stop offset="0" stopColor="#8B3DEB" stopOpacity=".55" /><stop offset=".55" stopColor="#5B4BEF" stopOpacity=".16" /><stop offset="1" stopColor="#5B4BEF" stopOpacity="0" /></radialGradient>
        <linearGradient id="krZr" x1="0" x2="1"><stop offset="0" stopColor="#FF8CCF" stopOpacity=".55" /><stop offset="1" stopColor="#C4A2FF" stopOpacity=".05" /></linearGradient>
        <linearGradient id="krIn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B57BFF" /><stop offset="1" stopColor="#5B4BEF" /></linearGradient>
        <linearGradient id="krOut" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF7CC6" stopOpacity=".7" /><stop offset="1" stopColor="#8C7DFF" stopOpacity=".35" /></linearGradient>
        <linearGradient id="krOn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E24CA6" /><stop offset="1" stopColor="#8B3DEB" /></linearGradient>
        <linearGradient id="krSt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7B5CFF" /><stop offset="1" stopColor="#A63DE8" /></linearGradient>
        <linearGradient id="krZnOn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF7CC6" /><stop offset="1" stopColor="#A63DE8" /></linearGradient>
        <linearGradient id="krZnSt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9B5BFF" /><stop offset="1" stopColor="#5B4BEF" /></linearGradient>
        <linearGradient id="krBrend" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8B3DEB" /><stop offset=".55" stopColor="#5B4BEF" /><stop offset="1" stopColor="#E24CA6" /></linearGradient>
        <filter id="krSjaj" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <circle cx={S.x} cy={S.y} r={140} fill="url(#krGl)" />

      <g style={{ opacity: jOnline, transition: "opacity .3s" }}>
        <ellipse className="kr-crta" cx={S.x} cy={S.y} rx={150} ry={120} fill="none" stroke="url(#krOut)" strokeWidth={1.3} strokeDasharray="2 7" strokeLinecap="round" />
        {ONLINE.map(([x, y], i) => <line key={i} x1={x} y1={y} x2={S.x} y2={S.y} stroke="url(#krZr)" strokeWidth={1.3} />)}
        <g className="kr-tokovi">
          {ONLINE.map(([x, y], i) => (
            <circle key={i} r={2.6} fill="#fff" opacity={0}>
              <animateMotion dur="2.8s" begin={`${i * 0.45}s`} repeatCount="indefinite" path={`M${x} ${y} L${S.x} ${S.y}`} />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.8;1" dur="2.8s" begin={`${i * 0.45}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
      </g>

      <g style={{ opacity: jStudio, transition: "opacity .3s" }}>
        <circle cx={S.x} cy={S.y} r={74} fill="rgba(139,61,235,.10)" stroke="url(#krIn)" strokeWidth={1.6} />
        <circle cx={S.x} cy={S.y} r={52} fill="none" stroke="rgba(196,162,255,.18)" />
        <circle cx={S.x} cy={S.y} r={62} fill="none" stroke="rgba(196,162,255,.08)" />
      </g>

      <g style={{ opacity: jOnline, transition: "opacity .3s" }}>
        {ONLINE.map(([x, y, t], i) => {
          const vruc = i === 1;
          return (
            <g key={t}>
              {vruc && <circle cx={x} cy={y} r={20} fill="#E24CA6" opacity={0.55} filter="url(#krSjaj)" />}
              <circle cx={x} cy={y} r={19.5} fill="#0B0A10" />
              <circle cx={x} cy={y} r={21.75} fill="none" stroke="#FF8CCF" strokeOpacity={vruc ? 1 : 0.55} strokeWidth={1.5} />
              <circle cx={x} cy={y} r={18} fill="url(#krOn)" />
              <text x={x} y={y + 3.8} textAnchor="middle" fontSize={11} fontWeight={600} fill="#fff">{t}</text>
              <circle cx={x + 12} cy={y + 12} r={9} fill={vruc ? "#fff" : "url(#krZnOn)"} stroke="#FF8CCF" strokeOpacity={0.85} strokeWidth={1.5} />
              {vruc ? (
                <path d={`M${x + 8.5} ${y + 12} l2.4 2.4 l4.4 -4.6`} fill="none" stroke="#C23C93" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <IkonaTelefon x={x + 12} y={y + 12} />
              )}
            </g>
          );
        })}
      </g>

      <g style={{ opacity: jStudio, transition: "opacity .3s" }}>
        {STUDIO.map(([x, y, t]) => (
          <g key={t}>
            <circle cx={x} cy={y + 6} r={20} fill="#8B3DEB" opacity={0.45} filter="url(#krSjaj)" />
            <circle cx={x} cy={y} r={23.5} fill="#0B0A10" />
            <circle cx={x} cy={y} r={25.75} fill="none" stroke="#C4A2FF" strokeOpacity={0.7} strokeWidth={1.5} />
            <circle cx={x} cy={y} r={22} fill="url(#krSt)" />
            <text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={600} fill="#fff">{t}</text>
            <circle cx={x + 15} cy={y + 15} r={9} fill="url(#krZnSt)" stroke="#C4A2FF" strokeOpacity={0.9} strokeWidth={1.5} />
            <IkonaBucica x={x + 15} y={y + 15} />
          </g>
        ))}
      </g>

      <circle cx={S.x} cy={S.y} r={48} fill="#8B3DEB" opacity={0.6} filter="url(#krSjaj)" />
      <circle cx={S.x} cy={S.y} r={46} fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={2} />
      <circle cx={S.x} cy={S.y} r={43} fill="#0B0A10" />
      <circle cx={S.x} cy={S.y} r={41} fill="url(#krBrend)" />
      {slovo ? (
        <text x={S.x} y={S.y + 10.5} textAnchor="middle" fontSize={30} fontWeight={700} fill="#fff">{slovo}</text>
      ) : (
        <g fill="#fff">
          <circle cx={S.x} cy={S.y - 8} r={8.5} />
          <path d={`M${S.x - 15} ${S.y + 17} a15 13 0 0 1 30 0 z`} />
        </g>
      )}

      <g style={{ opacity: jStudio, transition: "opacity .3s" }}>
        <rect x={S.x - 56} y={67} width={112} height={22} rx={11} fill="rgba(42,33,64,.9)" stroke="rgba(196,162,255,.35)" />
        <text x={S.x} y={81.5} textAnchor="middle" fontSize={9.5} fontWeight={600} letterSpacing={1.2} fill="#C4A2FF">U STUDIJU · 3</text>
      </g>
      <g style={{ opacity: jOnline, transition: "opacity .3s" }}>
        <rect x={S.x - 48} y={261} width={96} height={22} rx={11} fill="rgba(52,24,48,.9)" stroke="rgba(255,140,207,.35)" />
        <text x={S.x} y={275.5} textAnchor="middle" fontSize={9.5} fontWeight={600} letterSpacing={1.2} fill="#FF8CCF">ONLINE · 6</text>
      </g>
    </svg>
  );
}

function ZnakOpcije({ id, izabrana }: { id: Nacin; izabrana: boolean }) {
  const boja = izabrana ? "#fff" : "#C4A2FF";
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke={boja} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {id === "uzivo" && (
        <g fill={boja} stroke="none">
          <rect x="2" y="8" width="3" height="8" rx="1" /><rect x="5.5" y="5.5" width="3.5" height="13" rx="1.2" />
          <rect x="9" y="11" width="6" height="2" /><rect x="15" y="5.5" width="3.5" height="13" rx="1.2" /><rect x="19" y="8" width="3" height="8" rx="1" />
        </g>
      )}
      {id === "online" && <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>}
      {id === "oba" && <><circle cx="9" cy="12" r="5.5" /><circle cx="15" cy="12" r="5.5" /></>}
    </svg>
  );
}

export function KakoRadisKorak({ ime, gotovo }: { ime: string; gotovo: (n: Nacin) => void }) {
  const [izbor, setIzbor] = useState<Nacin | null>(null);
  const [cuva, setCuva] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);
  const slovo = ime.trim().charAt(0).toUpperCase() || null;

  async function nastavi() {
    if (!izbor || cuva) return;
    setCuva(true);
    setGreska(null);
    try {
      const { error: e1 } = await supabase.rpc("trener_postavi_nacin_rada" as never, { p_nacin: izbor } as never);
      if (e1) throw e1;
      const { error: e2 } = await supabase.rpc("trener_zatvori_online_karticu" as never);
      if (e2) throw e2;
      gotovo(izbor);
    } catch {
      setGreska("Izbor nije sačuvan. Pokušaj ponovo.");
      setCuva(false);
    }
  }

  return (
    <div className="relative h-screen overflow-y-auto bg-background text-foreground">
      <style>{`
        .kr-orbita .kr-crta{animation:krCrta 18s linear infinite}
        @keyframes krCrta{to{stroke-dashoffset:-180}}
        @media (prefers-reduced-motion:reduce){.kr-orbita .kr-crta{animation:none}.kr-orbita .kr-tokovi{display:none}}
      `}</style>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
        style={{ background: "radial-gradient(620px 380px at 50% -60px, hsl(267 81% 58% / 0.34), transparent 72%)" }}
      />
      <div className="relative mx-auto w-full max-w-[640px] px-6 pb-16 pt-14">
        <BrandWordmark className="mb-4 h-[18px] text-foreground" />
        <Orbita slovo={slovo} istaknut={izbor === "oba" ? null : izbor} />
        <div className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Za početak</div>
        <h1 className="mt-1 text-[34px] font-bold leading-[1.08] tracking-[-0.03em]">Kako radiš sa klijentima?</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
          Po ovome slažemo tvoju aplikaciju. Možeš da promeniš kad god hoćeš.
        </p>

        <div className="mt-6 space-y-3" role="radiogroup" aria-label="Kako radiš sa klijentima">
          {OPCIJE.map((o) => {
            const izabrana = izbor === o.id;
            return (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={izabrana}
                onClick={() => setIzbor(o.id)}
                className={
                  "flex w-full items-center gap-4 rounded-[22px] border bg-surface px-4 py-[15px] text-left transition " +
                  (izabrana ? "border-primary shadow-brand" : "border-hairline hover:bg-surface-2")
                }
              >
                <span
                  className={
                    "grid h-[46px] w-[46px] shrink-0 place-items-center rounded-[15px] " +
                    (izabrana ? "bg-gradient-brand" : "bg-surface-2")
                  }
                >
                  <ZnakOpcije id={o.id} izabrana={izabrana} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15.5px] font-semibold">{o.naziv}</span>
                  <span className="mt-0.5 block text-[12.5px] leading-snug text-muted-foreground">{o.opis}</span>
                </span>
                <span
                  className={
                    "grid h-6 w-6 shrink-0 place-items-center rounded-full " +
                    (izabrana ? "bg-gradient-brand" : "border-2 border-surface-3")
                  }
                >
                  {izabrana && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
              </button>
            );
          })}
        </div>

        {greska && (
          <div className="mt-4 rounded-[14px] border border-hairline bg-surface-2 px-4 py-3 text-[13px] text-warning">{greska}</div>
        )}

        <button
          type="button"
          onClick={nastavi}
          disabled={!izbor || cuva}
          className={
            "mt-6 flex h-[54px] w-full items-center justify-center gap-2 rounded-[18px] text-[15px] font-semibold text-white transition " +
            (izbor ? "bg-gradient-brand shadow-brand" : "bg-gradient-brand opacity-50")
          }
        >
          {cuva && <Loader2 className="h-4 w-4 animate-spin" />}
          {cuva ? "Čuvam..." : "Nastavi"}
        </button>
        {greska && (
          <button
            type="button"
            onClick={() => gotovo("uzivo")}
            className="mt-2 h-10 w-full text-[13.5px] font-semibold text-muted-foreground"
          >
            Kasnije
          </button>
        )}
      </div>
    </div>
  );
}

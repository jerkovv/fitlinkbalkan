import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, ArrowRight, BadgeCheck, Camera, Check, Loader2, Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { BrandWordmark } from "@/components/BrandMark";
import { usePonoc } from "./usePonoc";
import { pripremiSlikuProfila } from "./pocetna/ProfilDelovi";
import { KakoRadisKorak, OPCIJE } from "./KakoRadisKorak";

// "Dovrši profil" na fitlink.rs/dashboard: trener ne ulazi u dashboard dok ne popuni
// sliku i sve podatke o sebi. Ista pravila i isti tekst kao DovrsiProfil.swift u iOS-u
// (i Android): osam stavki, podaci idu u iste kolone, pa ko popuni na telefonu ne vidi
// ovaj ekran na racunaru i obrnuto. Bez mreze ne zakljucavamo: dashboard se otvori,
// provera se ponovi pri sledecem ucitavanju.

const NAJKRACI_BIO = 30;
const UKUPNO = 8;
const PREDLOZI = [
  "Mršavljenje", "Hipertrofija", "Snaga", "Funkcionalni trening", "Kondicija", "Mobilnost",
  "Rehabilitacija", "Sportska priprema", "Trudnice", "Senior", "Personalni trening", "Grupni trening",
];

// Isto kao NazivStudija u iOS-u (TrenerDelovi.swift): upisana samo vrsta mesta, ne ime.
const OPSTE_RECI = new Set([
  "teretana", "teretane", "studio", "studija", "studijo", "gym", "fitness", "fitnes",
  "fitness centar", "fitnes centar", "sportski centar", "sala", "klub", "nista", "ništa",
  "nema", "nemam", "ne", "x", "-", "--", "/", ".", "privatno", "samostalno", "online",
  "studio / teretana", "studio/teretana", "teretana / studio", "teretana/studio",
]);
export const PORUKA_STUDIO = "Upiši ime teretane, ne samo vrstu. Na primer: Mega Gym.";
export function opstiNaziv(s: string): boolean {
  const n = s.trim().toLowerCase().split(/\s+/).filter(Boolean).join(" ");
  return n.length > 0 && (OPSTE_RECI.has(n) || n.length < 2);
}

export type Nacin = "uzivo" | "online" | "oba";

/** Isti izbor kao "Kako radiš sa klijentima?" u aplikaciji (trainers.nacin_rada). */
export const NACINI: { id: Nacin; naziv: string; opis: string }[] = [
  { id: "uzivo", naziv: "Uživo", opis: "U teretani ili studiju" },
  { id: "online", naziv: "Online", opis: "Preko aplikacije, bez termina" },
  { id: "oba", naziv: "Oba", opis: "I uživo i online" },
];

type Podaci = {
  ime: string;
  telefon: string;
  slika: string | null;
  studio: string;
  /** null dok trener ne izabere; online ne trazi naziv teretane. */
  nacin: Nacin | null;
  grad: string;
  iskustvo: string;
  specijalnosti: string[];
  bio: string;
  /** Nije obavezno. */
  instagram: string;
};

/** "@ime", "instagram.com/ime/" ili "ime" postaje "ime". */
export function cistInstagram(s: string): string {
  return s
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?#].*$/, "")
    .replace(/\s+/g, "");
}


function nedostaje(p: Podaci, imaSliku: boolean): string[] {
  const n: string[] = [];
  if (!imaSliku) n.push("Slika");
  if (p.ime.trim().split(/\s+/).filter(Boolean).length < 2) n.push("Ime i prezime");
  if (p.telefon.replace(/\D/g, "").length < 8) n.push("Telefon");
  if (!p.nacin) n.push("Uživo ili online");
  else if (p.nacin !== "online" && (!p.studio.trim() || opstiNaziv(p.studio))) n.push("Ime teretane");
  if (!p.grad.trim()) n.push("Grad");
  const god = /^\d+$/.test(p.iskustvo.trim()) ? Number(p.iskustvo.trim()) : NaN;
  if (!(god >= 0 && god <= 60)) n.push("Godine iskustva");
  if (p.specijalnosti.length === 0) n.push("Specijalnosti");
  if (p.bio.trim().length < NAJKRACI_BIO) n.push("O sebi");
  return n;
}

async function ucitaj(uid: string): Promise<Podaci | null> {
  const [{ data: pr, error: e1 }, { data: tr, error: e2 }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone, avatar_url").eq("id", uid).maybeSingle(),
    supabase
      .from("trainers")
      .select("studio_name, city, years_experience, bio, specialties, avatar_url, nacin_rada, online_kartica_gotova_at, instagram_handle")
      .eq("id", uid)
      .maybeSingle(),
  ]);
  if (e1 || e2 || !pr) return null;
  const t = (tr ?? {}) as {
    studio_name?: string | null; city?: string | null; years_experience?: number | null;
    bio?: string | null; specialties?: string[] | null; avatar_url?: string | null;
    nacin_rada?: Nacin | null; online_kartica_gotova_at?: string | null; instagram_handle?: string | null;
  };
  // Izbor vec postoji ako ga je trener napravio u aplikaciji, ili ako je upisao pravu teretanu.
  const studio = t.studio_name ?? "";
  const nacin: Nacin | null =
    t.online_kartica_gotova_at || (t.nacin_rada && t.nacin_rada !== "uzivo")
      ? (t.nacin_rada ?? "uzivo")
      : studio.trim() && !opstiNaziv(studio)
        ? "uzivo"
        : null;
  return {
    ime: pr.full_name ?? "",
    telefon: pr.phone ?? "",
    slika: pr.avatar_url ?? t.avatar_url ?? null,
    studio,
    nacin,
    grad: t.city ?? "",
    iskustvo: t.years_experience != null ? String(t.years_experience) : "",
    specijalnosti: Array.isArray(t.specialties) ? t.specialties : [],
    bio: t.bio ?? "",
    instagram: t.instagram_handle ?? "",
  };
}

const Ucitavanje = () => (
  <div className="flex min-h-screen items-center justify-center bg-background">
    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
  </div>
);

export const DovrsiProfilKapija = ({ children }: { children: ReactNode }) => {
  const { user, role, loading } = useAuth();
  // null = jos proveravamo; true = sve popunjeno ili provera nije uspela (ne zakljucavamo)
  const [pusti, setPusti] = useState<boolean | null>(null);
  const [podaci, setPodaci] = useState<Podaci | null>(null);

  useEffect(() => {
    if (loading) return;
    if (role !== "trainer" || !user) {
      setPusti(true);
      return;
    }
    let ziv = true;
    ucitaj(user.id)
      .then((p) => {
        if (!ziv) return;
        if (!p) return setPusti(true);
        setPodaci(p);
        setPusti(nedostaje(p, !!p.slika).length === 0);
      })
      .catch(() => ziv && setPusti(true));
    return () => {
      ziv = false;
    };
  }, [loading, role, user]);

  if (pusti === null) return <Ucitavanje />;
  if (pusti || !podaci || !user) return <>{children}</>;
  return <DovrsiProfil uid={user.id} pocetni={podaci} gotovo={() => setPusti(true)} />;
};

export function DovrsiProfil({ uid, pocetni, gotovo }: { uid: string; pocetni: Podaci; gotovo: () => void }) {
  usePonoc();
  const { signOut } = useAuth();
  const [p, setP] = useState<Podaci>(pocetni);
  const [novaSlika, setNovaSlika] = useState<File | null>(null);
  const [pregled, setPregled] = useState<string | null>(null);
  const [nova, setNova] = useState("");
  const [cuva, setCuva] = useState(false);
  const [odjava, setOdjava] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);
  const fajl = useRef<HTMLInputElement>(null);

  useEffect(() => () => { if (pregled) URL.revokeObjectURL(pregled); }, [pregled]);

  const fali = useMemo(() => nedostaje(p, !!novaSlika || !!p.slika), [p, novaSlika]);
  const popunjeno = UKUPNO - fali.length;
  const set = <K extends keyof Podaci>(k: K, v: Podaci[K]) => setP((s) => ({ ...s, [k]: v }));

  const izaberiSliku = (f: File | undefined) => {
    if (!f) return;
    setNovaSlika(f);
    setPregled(URL.createObjectURL(f));
  };

  const prebaci = (s: string) =>
    set("specijalnosti", p.specijalnosti.includes(s) ? p.specijalnosti.filter((x) => x !== s) : [...p.specijalnosti, s]);

  const dodaj = () => {
    const s = nova.trim();
    if (!s) return;
    if (!p.specijalnosti.includes(s)) set("specijalnosti", [...p.specijalnosti, s]);
    setNova("");
  };

  const cipovi = useMemo(() => {
    const svi = Array.from(new Set([...p.specijalnosti, ...PREDLOZI]));
    return svi.sort((a, b) => {
      const ia = p.specijalnosti.indexOf(a), ib = p.specijalnosti.indexOf(b);
      const ra = ia < 0 ? 1000 : ia, rb = ib < 0 ? 1000 : ib;
      return ra !== rb ? ra - rb : a.localeCompare(b, "sr");
    });
  }, [p.specijalnosti]);

  const sacuvaj = useCallback(async () => {
    if (fali.length > 0 || cuva) return;
    setCuva(true);
    setGreska(null);
    try {
      let adresa: string | null = null;
      if (novaSlika) {
        const blob = await pripremiSlikuProfila(novaSlika);
        const putanja = `${uid}/slika-${Math.floor(Date.now() / 1000)}.jpg`;
        const { error } = await supabase.storage.from("avatars").upload(putanja, blob, { contentType: "image/jpeg" });
        if (error) throw error;
        adresa = supabase.storage.from("avatars").getPublicUrl(putanja).data.publicUrl;
      }
      const { error: e1 } = await supabase
        .from("profiles")
        .update({ full_name: p.ime.trim(), phone: p.telefon.trim(), ...(adresa ? { avatar_url: adresa } : {}) })
        .eq("id", uid);
      if (e1) throw e1;
      const { error: e2 } = await supabase
        .from("trainers")
        .update({
          studio_name: p.nacin === "online" ? null : p.studio.trim(),
          bez_studija: p.nacin === "online",
          city: p.grad.trim(),
          years_experience: Number(p.iskustvo.trim()),
          specialties: p.specijalnosti,
          bio: p.bio.trim(),
          instagram_handle: cistInstagram(p.instagram) || null,
          ...(adresa ? { avatar_url: adresa } : {}),
        } as never)
        .eq("id", uid);
      if (e2) throw e2;
      // Isto kao "Kako radiš sa klijentima?" u aplikaciji: posle ovoga se to pitanje ne ponavlja.
      const { error: e3 } = await supabase.rpc("trener_postavi_nacin_rada" as never, { p_nacin: p.nacin } as never);
      if (e3) throw e3;
      const { error: e4 } = await supabase.rpc("trener_zatvori_online_karticu" as never);
      if (e4) throw e4;
      gotovo();
    } catch (e) {
      setGreska((e as Error)?.message ? `Nije sačuvano: ${(e as Error).message}` : "Nije sačuvano. Pokušaj ponovo.");
      setCuva(false);
    }
  }, [fali.length, cuva, novaSlika, uid, p, gotovo]);

  const odjaviSe = async () => {
    setOdjava(true);
    try {
      await signOut();
    } finally {
      setOdjava(false);
    }
  };

  const slika = pregled ?? p.slika;
  const bioDuzina = p.bio.trim().length;

  // Prvi korak: "Kako radiš sa klijentima?" (orbita kao u aplikaciji), pa tek onda podaci.
  if (p.nacin === null) {
    return <KakoRadisKorak ime={p.ime} gotovo={(n) => set("nacin", n)} />;
  }
  const izabrani = OPCIJE.find((n) => n.id === p.nacin);

  return (
    <div className="relative h-screen overflow-y-auto bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        style={{
          background:
            "radial-gradient(560px 320px at 50% -80px, hsl(267 81% 58% / 0.34), transparent 72%), radial-gradient(380px 260px at 100% -40px, hsl(322 72% 59% / 0.16), transparent 70%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-[640px] px-6 pb-16 pt-14">
        <BrandWordmark className="mb-10 h-[18px] text-foreground" />
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-soft-foreground">
          I na kraju
        </div>
        <h1 className="mt-2 text-[34px] leading-tight">Dovrši profil</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
          Ovo vežbači vide na tvojoj stranici i kad im pišeš. Sve možeš da promeniš kasnije u profilu.
        </p>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-[12px] font-semibold">
            <span className="text-muted-foreground">
              {popunjeno} od {UKUPNO} popunjeno
            </span>
            {fali.length === 0 && (
              <span className="inline-flex items-center gap-1.5 text-success">
                <BadgeCheck className="h-4 w-4" /> Sve je tu
              </span>
            )}
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-gradient-brand transition-[width] duration-300"
              style={{ width: `${(popunjeno / UKUPNO) * 100}%` }}
            />
          </div>
        </div>

        {/* Slika */}
        <div className="mt-7 flex items-center gap-5">
          <button
            type="button"
            onClick={() => fajl.current?.click()}
            className="group relative grid h-[104px] w-[104px] shrink-0 place-items-center overflow-hidden rounded-full border border-hairline bg-surface-2 transition hover:border-primary/50"
            aria-label={slika ? "Promeni sliku" : "Dodaj sliku"}
          >
            {slika ? (
              <img src={slika} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-1 text-muted-foreground">
                <Camera className="h-6 w-6" />
                <span className="text-[11px] font-semibold">Dodaj sliku</span>
              </span>
            )}
          </button>
          <div className="min-w-0">
            <div className="text-[15px] font-semibold">Tvoja slika</div>
            <div className="mt-0.5 text-[13px] text-muted-foreground">
              Lice se jasno vidi. Isecamo je na kvadrat iz sredine.
            </div>
            <button
              type="button"
              onClick={() => fajl.current?.click()}
              className="mt-2 text-[13px] font-semibold text-primary-soft-foreground hover:underline"
            >
              {slika ? "Promeni sliku" : "Izaberi sliku"}
            </button>
          </div>
          <input
            ref={fajl}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              izaberiSliku(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>

        <Kartica naslov="Osnovno">
          <Polje naziv="Ime i prezime" nagovestaj="Marko Marković" vrednost={p.ime} promena={(v) => set("ime", v)} />
          <Polje
            naziv="Telefon"
            nagovestaj="+381 6X XXX XXXX"
            vrednost={p.telefon}
            promena={(v) => set("telefon", v)}
            tip="tel"
          />
          <div>
            <Polje
              naziv="Instagram"
              nagovestaj="@tvoj.nalog"
              vrednost={p.instagram}
              promena={(v) => set("instagram", v)}
            />
            <div className="mt-1.5 text-[12px] text-muted-foreground">
              Nije obavezno. Vežbači ga vide na tvojoj stranici.
            </div>
          </div>
        </Kartica>

        <Kartica naslov="Gde i koliko dugo">
          <div className="flex items-center gap-3 rounded-[14px] border border-hairline bg-surface-2 px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-semibold text-muted-foreground">Kako radiš</div>
              <div className="mt-0.5 text-[14.5px] font-semibold">
                {izabrani?.naziv}
                <span className="ml-2 text-[12.5px] font-normal text-muted-foreground">{izabrani?.opis}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => set("nacin", null)}
              className="shrink-0 rounded-full bg-surface-3 px-3.5 py-1.5 text-[13px] font-semibold text-primary-soft-foreground hover:bg-surface"
            >
              Promeni
            </button>
          </div>
          {p.nacin && p.nacin !== "online" && (
            <div>
              <Polje
                naziv="Naziv teretane ili studija"
                nagovestaj="npr. Mega Gym"
                vrednost={p.studio}
                promena={(v) => set("studio", v)}
              />
              <div className={"mt-1.5 text-[12px] " + (opstiNaziv(p.studio) ? "text-warning" : "text-muted-foreground")}>
                {opstiNaziv(p.studio) ? PORUKA_STUDIO : "Ime mesta gde treniraš, kako ga vežbači znaju."}
              </div>
            </div>
          )}
          <div className="grid grid-cols-[1fr_180px] gap-3">
            <Polje naziv="Grad" nagovestaj="Novi Sad" vrednost={p.grad} promena={(v) => set("grad", v)} />
            <Polje
              naziv="Godine iskustva"
              nagovestaj="5"
              vrednost={p.iskustvo}
              promena={(v) => set("iskustvo", v.replace(/\D/g, "").slice(0, 2))}
              tip="numeric"
            />
          </div>
        </Kartica>

        <Kartica naslov="Specijalnosti">
          <div className="flex flex-wrap gap-2">
            {cipovi.map((s) => {
              const izabrana = p.specijalnosti.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => prebaci(s)}
                  aria-pressed={izabrana}
                  className={
                    "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-semibold transition " +
                    (izabrana
                      ? "border-primary/45 bg-primary/25 text-foreground"
                      : "border-hairline bg-surface-2 text-muted-foreground hover:text-foreground")
                  }
                >
                  {izabrana && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  {s}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <input
              value={nova}
              onChange={(e) => setNova(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  dodaj();
                }
              }}
              placeholder="Dodaj svoju..."
              className="h-11 flex-1 rounded-[14px] border border-hairline bg-surface-2 px-3.5 text-[14px] outline-none placeholder:text-muted-foreground/70 focus:border-primary/50"
            />
            <button
              type="button"
              onClick={dodaj}
              disabled={!nova.trim()}
              aria-label="Dodaj specijalnost"
              className="grid h-11 w-11 place-items-center rounded-[14px] bg-gradient-brand text-white disabled:opacity-40"
            >
              <Plus className="h-4 w-4" strokeWidth={2.6} />
            </button>
          </div>
        </Kartica>

        <Kartica naslov="O sebi">
          <textarea
            value={p.bio}
            onChange={(e) => set("bio", e.target.value)}
            rows={5}
            placeholder="Kako radiš, s kim, šta vežbači kod tebe dobijaju..."
            className="w-full resize-y rounded-[14px] border border-hairline bg-surface-2 px-3.5 py-3 text-[14px] leading-relaxed outline-none placeholder:text-muted-foreground/70 focus:border-primary/50"
          />
          <div className={"text-[12px] " + (bioDuzina >= NAJKRACI_BIO ? "text-muted-foreground" : "text-warning")}>
            {bioDuzina >= NAJKRACI_BIO
              ? `${bioDuzina} znakova`
              : `Bar ${NAJKRACI_BIO} znakova (${bioDuzina}/${NAJKRACI_BIO})`}
          </div>
        </Kartica>

        {greska && <div className="mt-5 text-[13px] text-destructive">{greska}</div>}
        {fali.length > 0 && (
          <div className="mt-5 flex items-start gap-2 text-[13px] text-warning">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Još fali: {fali.join(", ")}.</span>
          </div>
        )}

        <button
          type="button"
          onClick={sacuvaj}
          disabled={fali.length > 0 || cuva}
          className={
            "mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-[20px] text-[15.5px] font-semibold text-white transition " +
            (fali.length === 0 ? "bg-gradient-brand shadow-brand" : "cursor-not-allowed bg-surface-2 text-muted-foreground")
          }
        >
          {cuva ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" strokeWidth={2.6} />}
          {cuva ? "Čuvam..." : "Sačuvaj i nastavi"}
        </button>
        <button
          type="button"
          onClick={odjaviSe}
          disabled={odjava}
          className="mt-2 flex h-10 w-full items-center justify-center gap-2 text-[13px] font-semibold text-muted-foreground hover:text-foreground"
        >
          {odjava && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {odjava ? "Odjavljujem..." : "Odjavi se"}
        </button>
      </div>
    </div>
  );
}

function Kartica({ naslov, children }: { naslov: string; children: ReactNode }) {
  return (
    <section className="mt-5 space-y-4 rounded-[22px] border border-hairline bg-surface p-5">
      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{naslov}</div>
      {children}
    </section>
  );
}

function Polje({
  naziv, nagovestaj, vrednost, promena, tip,
}: {
  naziv: string; nagovestaj: string; vrednost: string; promena: (v: string) => void; tip?: "tel" | "numeric";
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] font-semibold text-muted-foreground">{naziv}</span>
      <input
        value={vrednost}
        onChange={(e) => promena(e.target.value)}
        placeholder={nagovestaj}
        type={tip === "tel" ? "tel" : "text"}
        inputMode={tip === "numeric" ? "numeric" : tip === "tel" ? "tel" : undefined}
        className="h-11 w-full rounded-[14px] border border-hairline bg-surface-2 px-3.5 text-[14px] outline-none placeholder:text-muted-foreground/70 focus:border-primary/50"
      />
    </label>
  );
}

export default DovrsiProfilKapija;

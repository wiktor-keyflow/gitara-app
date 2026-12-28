import { AKORDY, kroki, type Akord } from "./akordy.ts";
import { diagram } from "./diagram.ts";
import type { Dzwiek } from "./dzwiek.ts";
import { esc, klik, naglowek, przycisk } from "./html.ts";
import { porady } from "./porady.ts";

const nazwa = (a: Akord) => `${a.nazwa}${a.rodzaj === "maly" ? " <small>mały</small>" : ""}`;

export function pokazChwyty(cel: HTMLElement, o: { poznane: Set<string>; wybierz: (id: string) => void; wroc: () => void }) {
  cel.innerHTML = `<main class="chwyty">${naglowek("Chwyty")}<div class="lista">${AKORDY.map(
    (a) => `<button type="button" class="chwyt${o.poznane.has(a.id) ? "" : " nowy"}" data-id="${a.id}"><b>${nazwa(a)}</b>${diagram(a)}</button>`,
  ).join("")}</div></main>`;
  klik(cel, ".p-wroc", o.wroc);
  cel.querySelectorAll<HTMLElement>(".chwyt").forEach((b) => b.addEventListener("click", () => o.wybierz(b.dataset.id!)));
}

type Zakladka = "chwyt" | "palce" | "sluchaj" | "sprawdz";
const ZAKLADKI: [Zakladka, string][] = [["chwyt", "Chwyt"], ["palce", "Palec po palcu"], ["sluchaj", "Posłuchaj"], ["sprawdz", "Czy dobrze?"]];

/** Zwraca funkcję sprzątającą: przerywa odtwarzanie. */
export function pokazKarte(cel: HTMLElement, o: { akord: Akord; dzwiek: Dzwiek; sluchaj?: boolean; wroc: () => void }): () => void {
  const a = o.akord;
  const k = kroki(a);
  let zakladka: Zakladka = o.sluchaj ? "sluchaj" : "chwyt";
  let krok = 1;
  let liczniki: number[] = [];
  const stop = () => {
    for (const l of liczniki) clearTimeout(l);
    liczniki = [];
    o.dzwiek.cisza();
  };

  cel.innerHTML = `<main class="karta">${naglowek(`Chwyt ${a.nazwa}${a.rodzaj === "maly" ? " (mały)" : ""}`, `<span class="numer">${esc(a.pelnaNazwa)}</span>`)}
    <nav>${ZAKLADKI.map(([z, t]) => przycisk(`z-${z}`, t, t)).join("")}</nav>
    <div class="tresc"><div class="rysunek-chwytu"></div><div class="bok"></div></div></main>`;
  const el = (s: string) => cel.querySelector<HTMLElement>(s)!;
  const obraz = (opcje?: Parameters<typeof diagram>[1]) => (el(".rysunek-chwytu").innerHTML = diagram(a, opcje));

  function rysuj() {
    stop();
    for (const [z] of ZAKLADKI) el(`.z-${z}`).setAttribute("aria-pressed", String(z === zakladka));
    const bok = el(".bok");
    obraz(zakladka === "palce" && k.length ? { ile: krok } : undefined);
    if (zakladka === "chwyt") {
      bok.innerHTML = `<p>Kółko nad struną: brzmi pusta. Krzyżyk: nie graj jej.</p><ul>${k.map((x) => `<li>${x.opis}</li>`).join("") || "<li>Nic nie naciskasz.</li>"}</ul>`;
    } else if (zakladka === "palce") {
      bok.innerHTML = k.length
        ? `<p class="duzy">${k[krok - 1]!.opis}</p><div class="grupa">${przycisk("p-mniej", "Poprzedni palec", "◀")}<span>${krok} z ${k.length}</span>${przycisk("p-wiecej", "Następny palec", "▶")}</div>`
        : `<p class="duzy">W tym chwycie nic nie naciskasz.</p>`;
      cel.querySelectorAll<HTMLButtonElement>(".p-mniej").forEach((b) => (b.disabled = krok === 1));
      cel.querySelectorAll<HTMLButtonElement>(".p-wiecej").forEach((b) => (b.disabled = krok === k.length));
      klik(bok, ".p-mniej", () => (krok--, rysuj()));
      klik(bok, ".p-wiecej", () => (krok++, rysuj()));
    } else if (zakladka === "sluchaj") {
      bok.innerHTML = `${przycisk("p-akord glowny", "Cały akord", "🔊 Cały akord")}${przycisk("p-struny", "Struna po strunie", "🔊 Struna po strunie")}`;
      klik(bok, ".p-akord", () => {
        stop();
        obraz();
        o.dzwiek.akord(a.midi);
      });
      klik(bok, ".p-struny", () => {
        stop();
        const grane = a.midi.flatMap((m, i) => (m === null ? [] : [{ m, struna: 6 - i }]));
        grane.forEach(({ m, struna }, i) =>
          liczniki.push(window.setTimeout(() => {
            obraz({ gra: struna });
            o.dzwiek.nuta(m, 0, 1.5);
          }, i * 900)),
        );
        liczniki.push(window.setTimeout(() => obraz(), grane.length * 900));
      });
    } else {
      bok.innerHTML = `<ol>${porady(a).map((p) => `<li>${p}</li>`).join("")}</ol>`;
    }
  }

  klik(cel, ".p-wroc", o.wroc);
  for (const [z] of ZAKLADKI) klik(cel, `.z-${z}`, () => ((zakladka = z), (krok = 1), rysuj()));
  rysuj();
  return stop;
}

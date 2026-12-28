import { esc, klik, naglowek, przycisk } from "./html.ts";
import { obrazek } from "./obrazki.ts";
import type { Akcja, Rozdzial } from "./rozdzialy.ts";
import { podziel, SLOWNIK } from "./slownik.ts";

interface Widok {
  rozdzial: Rozdzial;
  strona: number;
  idz: (strona: number) => void;
  umiem: () => void;
  /** Brak funkcji = piosenka czeka na zatwierdzenie. */
  otworz: ((a: Akcja) => void) | undefined;
  wroc: () => void;
}

const PRZYCISKI = { stroik: "Otwórz stroik", bicie: "Zagraj z aplikacją", chwyt: "Posłuchaj", piosenka: "Otwórz piosenkę" } as const;

export function pokazStrone(cel: HTMLElement, o: Widok) {
  const s = o.rozdzial.strony[o.strona]!;
  const ile = o.rozdzial.strony.length;
  const tekst = podziel(s.tekst)
    .map((k) => (k.haslo ? `<button type="button" class="slowo" data-haslo="${k.haslo}">${esc(k.tekst)}</button>` : esc(k.tekst)))
    .join("");
  cel.innerHTML = `<main class="strona">${naglowek(o.rozdzial.tytul, `<span class="numer">${o.strona + 1} z ${ile}</span>`)}
    <div class="obraz">${obrazek(s.obraz)}</div>
    <p class="tekst">${tekst}</p>
    <footer>
      ${przycisk("p-wstecz", "Poprzednia strona", "◀")}
      <div class="zadanie"><span><b>Spróbuj teraz:</b> ${esc(s.zadanie)}</span>
        ${!s.akcja ? "" : o.otworz ? przycisk("p-otworz", PRZYCISKI[s.akcja.typ], PRZYCISKI[s.akcja.typ]) : "<em>Poproś tatę, żeby zatwierdził tę piosenkę.</em>"}
        ${przycisk("p-umiem glowny", "Już umiem", "Już umiem ✓")}</div>
      ${przycisk("p-naprzod", "Następna strona", "▶")}
    </footer></main>`;
  cel.querySelector<HTMLButtonElement>(".p-wstecz")!.disabled = o.strona === 0;
  cel.querySelector<HTMLButtonElement>(".p-naprzod")!.disabled = o.strona === ile - 1;
  klik(cel, ".p-wroc", o.wroc);
  klik(cel, ".p-wstecz", () => o.idz(o.strona - 1));
  klik(cel, ".p-naprzod", () => o.idz(o.strona + 1));
  klik(cel, ".p-umiem", o.umiem);
  klik(cel, ".p-otworz", () => o.otworz?.(s.akcja!));
  cel.querySelectorAll<HTMLElement>(".slowo").forEach((b) =>
    b.addEventListener("click", () => {
      const haslo = b.dataset.haslo!;
      const h = SLOWNIK[haslo]!;
      const okno = document.createElement("div");
      okno.className = "okno";
      okno.innerHTML = `<div><h2>${esc(haslo)}</h2>${obrazek(h.obraz)}<p>${esc(h.opis)}</p>${przycisk("p-zamknij glowny", "Zamknij", "Rozumiem")}</div>`;
      cel.querySelector("main")!.append(okno);
      klik(okno, ".p-zamknij", () => okno.remove());
    }),
  );
}

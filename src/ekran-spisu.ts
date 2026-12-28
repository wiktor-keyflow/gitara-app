import { otwarty, type Dane } from "./dane.ts";
import { klik, przycisk } from "./html.ts";
import { ROZDZIALY } from "./rozdzialy.ts";

interface Spis {
  dane: Dane;
  czytajDalej: () => void;
  rozdzial: (nr: number) => void;
  chwyty: () => void;
  piosenki: () => void;
  stroik: () => void;
  rodzic: () => void;
}

export function pokazSpis(cel: HTMLElement, o: Spis) {
  const karty = ROZDZIALY.map((r) => {
    const gotowy = o.dane.ukonczone.includes(r.nr);
    const napisany = r.strony.length > 0;
    const otw = napisany && otwarty(o.dane, r.nr);
    const znak = gotowy ? "✓" : !napisany ? "wkrótce" : otw ? "" : "🔒";
    return `<button type="button" class="rozdzial${gotowy ? " gotowy" : ""}" data-nr="${r.nr}" ${otw ? "" : "disabled"}><b>${r.nr}</b><span>${r.tytul}</span><i>${znak}</i></button>`;
  }).join("");
  cel.innerHTML = `<main class="spis">
    <header><h1>Moja gitara</h1>${przycisk("p-rodzic", "Dla rodzica: przytrzymaj 3 sekundy", "⚙ przytrzymaj")}</header>
    <div class="menu">
      ${przycisk("p-dalej glowny", "Czytaj dalej", "Czytaj dalej ▶")}
      ${przycisk("p-chwyty", "Chwyty", "Chwyty")}
      ${przycisk("p-piosenki", "Piosenki", "Piosenki")}
      ${przycisk("p-stroik", "Stroik", "Stroik")}
    </div>
    <div class="rozdzialy">${karty}</div></main>`;
  klik(cel, ".p-dalej", o.czytajDalej);
  klik(cel, ".p-chwyty", o.chwyty);
  klik(cel, ".p-piosenki", o.piosenki);
  klik(cel, ".p-stroik", o.stroik);
  cel.querySelectorAll<HTMLElement>(".rozdzial").forEach((b) => b.addEventListener("click", () => o.rozdzial(Number(b.dataset.nr))));

  const rodzic = cel.querySelector<HTMLElement>(".p-rodzic")!;
  let licznik = 0;
  const pusc = () => {
    clearTimeout(licznik);
    rodzic.classList.remove("trzyma");
  };
  rodzic.addEventListener("pointerdown", () => {
    pusc();
    rodzic.classList.add("trzyma");
    licznik = window.setTimeout(o.rodzic, 3000);
  });
  for (const z of ["pointerup", "pointerleave", "pointercancel"]) rodzic.addEventListener(z, pusc);
}

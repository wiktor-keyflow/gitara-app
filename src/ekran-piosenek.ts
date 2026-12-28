import { widoczna, PIOSENKI } from "./spis-piosenek.ts";
import type { Dane } from "./dane.ts";
import { esc, klik, naglowek, przycisk } from "./html.ts";
import { nazwaChwytu } from "./pas.ts";
import type { Piosenka } from "./piosenka.ts";

export const opisPiosenki = (p: Piosenka) =>
  p.rodzaj === "melodia" ? "melodia" : `akordy: ${[...new Set(p.akordy.map((a) => nazwaChwytu(a.chwyt) + (a.chwyt.endsWith("-maly") ? " mały" : "")))].join(", ")}`;

export function pokazPiosenki(cel: HTMLElement, o: { dane: Dane; wybierz: (id: string) => void; bicie: () => void; wroc: () => void }) {
  const lista = PIOSENKI.filter((p) => widoczna(o.dane, p));
  cel.innerHTML = `<main class="piosenki">${naglowek("Piosenki", przycisk("p-bicie", "Ćwicz bicie", "Ćwicz bicie"))}
    <div class="lista">${
      lista.map((p) => `<button type="button" class="utwor" data-id="${p.id}"><b>${esc(p.tytul)}</b><span>${opisPiosenki(p)}</span></button>`).join("") ||
      `<p>Nie ma tu jeszcze piosenek. Poproś tatę, żeby je odsłuchał i zatwierdził.</p>`
    }</div></main>`;
  klik(cel, ".p-wroc", o.wroc);
  klik(cel, ".p-bicie", o.bicie);
  cel.querySelectorAll<HTMLElement>(".utwor").forEach((b) => b.addEventListener("click", () => o.wybierz(b.dataset.id!)));
}

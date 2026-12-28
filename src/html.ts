export const esc = (s: string) => s.replace(/[&<>"']/g, (z) => `&#${z.charCodeAt(0)};`);

export const przycisk = (klasa: string, opis: string, tresc: string) =>
  `<button type="button" class="${klasa}" aria-label="${esc(opis)}">${tresc}</button>`;

export const klik = (cel: ParentNode, selektor: string, akcja: (e: MouseEvent) => void) =>
  cel.querySelector<HTMLElement>(selektor)?.addEventListener("click", akcja);

export const naglowek = (tytul: string, dodatek = "") =>
  `<header>${przycisk("p-wroc", "Wróć", "←")}<h1>${esc(tytul)}</h1>${dodatek}</header>`;

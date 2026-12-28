// Strefa rodzica: zatwierdzanie piosenek, odblokowanie rozdziałów, zapis postępu, test mikrofonu i ekranu.
import { eksport, importuj, otwarty, zapisz, type Dane } from "./dane.ts";
import type { Dzwiek } from "./dzwiek.ts";
import { czyEkranMoznaPilnowac } from "./ekran.ts";
import { opisPiosenki } from "./ekran-piosenek.ts";
import { esc, klik, naglowek, przycisk } from "./html.ts";
import { sluchaj } from "./mikrofon.ts";
import { skrot } from "./piosenka.ts";
import { ROZDZIALY } from "./rozdzialy.ts";
import { PIOSENKI, widoczna } from "./spis-piosenek.ts";

export function pokazStrefeRodzica(cel: HTMLElement, o: { dane: Dane; dzwiek: Dzwiek; odsluchaj: (id: string) => void; wroc: () => void }) {
  const { dane } = o;
  let komunikat = "";

  function rysuj() {
    const przewiniecie = cel.querySelector(".tresc")?.scrollTop ?? 0;
    cel.innerHTML = `<main class="rodzic">${naglowek("Strefa rodzica")}<div class="tresc">
      <section><h2>Piosenki</h2><p>Odsłuchaj piosenkę i sprawdź, czy brzmi i jest napisana tak, jak ją znasz. Dziecko widzi tylko zatwierdzone.</p>
        ${PIOSENKI.map((p) => `<div class="wiersz" data-id="${p.id}"><span><b>${esc(p.tytul)}</b> (${opisPiosenki(p)})<small>${esc(p.prawa.opis)}</small></span>
          ${przycisk("p-odsluchaj", `Odsłuchaj: ${p.tytul}`, "Odsłuchaj")}${p.status === "zatwierdzona" ? "<em>zatwierdzona</em>" : widoczna(dane, p) ? przycisk("p-zatwierdz tak", `Cofnij zatwierdzenie: ${p.tytul}`, "✓ Zatwierdzona") : przycisk("p-zatwierdz", `Zatwierdź: ${p.tytul}`, "Zatwierdź")}</div>`).join("")}
      </section>
      <section><h2>Rozdziały</h2><p>Rozdziały otwierają się po kolei. Możesz otworzyć dowolny wcześniej.</p>
        ${ROZDZIALY.filter((r) => r.strony.length).map((r) => `<div class="wiersz"><span>${r.nr}. ${r.tytul}</span>${
          dane.odblokowane.includes(r.nr) ? przycisk("p-blok", `Cofnij otwarcie rozdziału ${r.nr}`, "Cofnij otwarcie")
          : otwarty(dane, r.nr) ? "<em>otwarty</em>" : przycisk("p-blok", `Otwórz rozdział ${r.nr}`, "Otwórz")}</div>`.replace('class="p-blok"', `class="p-blok" data-nr="${r.nr}"`)).join("")}
      </section>
      <section><h2>Czy tablet działa jak trzeba</h2>
        <div class="wiersz"><span>Ekran nie gaśnie: <b class="stan-ekranu">sprawdzam…</b></span></div>
        <div class="wiersz"><span>Mikrofon: <b class="stan-mikrofonu">nie sprawdzono</b></span>${przycisk("p-mikrofon", "Sprawdź mikrofon", "Sprawdź mikrofon")}</div>
      </section>
      <section><h2>Postęp</h2><div class="wiersz"><span class="komunikat">${komunikat}</span>
        ${przycisk("p-eksport", "Zapisz postęp do pliku", "Zapisz do pliku")}${przycisk("p-import", "Wczytaj postęp z pliku", "Wczytaj z pliku")}
        <input type="file" accept=".json,application/json" hidden></div></section>
      <section><h2>O aplikacji</h2><p>Dźwięk gitary powstaje w tablecie. Mikrofon działa tylko w stroiku i w tym teście, niczego nie nagrywa ani nie wysyła. Do rozpoznawania wysokości dźwięku służy biblioteka pitchy (licencja MIT, © Ian Johnson).</p></section>
    </div></main>`;
    cel.querySelector(".tresc")!.scrollTop = przewiniecie;
    klik(cel, ".p-wroc", o.wroc);
    cel.querySelectorAll<HTMLElement>(".p-blok").forEach((b) =>
      b.addEventListener("click", () => {
        const nr = Number(b.dataset.nr);
        dane.odblokowane = dane.odblokowane.includes(nr) ? dane.odblokowane.filter((x) => x !== nr) : [...dane.odblokowane, nr];
        zapisz(dane);
        rysuj();
      }),
    );
    cel.querySelectorAll<HTMLElement>("[data-id]").forEach((w) => {
      const p = PIOSENKI.find((x) => x.id === w.dataset.id)!;
      klik(w, ".p-odsluchaj", () => o.odsluchaj(p.id));
      klik(w, ".p-zatwierdz", () => {
        if (widoczna(dane, p)) delete dane.zatwierdzone[p.id];
        else dane.zatwierdzone[p.id] = skrot(p);
        zapisz(dane);
        rysuj();
      });
    });
    const pokaz = (k: string, t: string) => {
      const e = cel.querySelector(k);
      if (e) e.textContent = t;
    };
    void czyEkranMoznaPilnowac().then((tak) => pokaz(".stan-ekranu", tak ? "działa" : "nie działa (sprawdź oszczędzanie baterii)"));
    klik(cel, ".p-mikrofon", async () => {
      pokaz(".stan-mikrofonu", "sprawdzam…");
      try {
        let slychac = false;
        const n = await sluchaj(o.dzwiek.obudz(), (hz) => (slychac ||= hz !== null));
        const u = n.ustawienia;
        pokaz(".stan-mikrofonu", "szarpnij strunę…");
        setTimeout(() => {
          n.stop();
          const filtry = [u.echoCancellation && "usuwanie echa", u.noiseSuppression && "tłumienie szumu", u.autoGainControl && "automatyczna głośność"].filter(Boolean);
          pokaz(".stan-mikrofonu", `${slychac ? "słyszy dźwięk" : "nie usłyszał dźwięku"}; ${filtry.length ? `tablet zostawił włączone: ${filtry.join(", ")}` : "filtry wyłączone"}`);
        }, 4000);
      } catch {
        pokaz(".stan-mikrofonu", "brak zgody albo brak mikrofonu");
      }
    });
    klik(cel, ".p-eksport", () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([eksport(dane)], { type: "application/json" }));
      a.download = "gitara-postep.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    });
    const plik = cel.querySelector<HTMLInputElement>("input[type=file]")!;
    klik(cel, ".p-import", () => plik.click());
    plik.addEventListener("change", async () => {
      const nowe = importuj((await plik.files?.[0]?.text()) ?? "");
      if (nowe) {
        Object.assign(dane, nowe);
        zapisz(dane);
      }
      komunikat = nowe ? "Wczytano postęp." : "To nie jest plik z postępem.";
      rysuj();
    });
  }
  rysuj();
}

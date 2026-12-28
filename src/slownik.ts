// Trudne słowa. W tekście rozdziału: {próg} albo {progu|próg} (wyświetlane|hasło).
export const SLOWNIK: Record<string, { opis: string; obraz: string }> = {
  "próg": { opis: "Metalowa kreska w poprzek gryfu. Progiem nazywamy też miejsce między dwiema kreskami.", obraz: "gryf-progi" },
  "gryf": { opis: "Długa, wąska część gitary. Po gryfie biegną struny.", obraz: "gitara-gryf" },
  "pudło": { opis: "Duża, pusta w środku część gitary. Dzięki niej gitara gra głośno.", obraz: "gitara-pudlo" },
  "główka": { opis: "Koniec gryfu z kluczami.", obraz: "gitara-glowka" },
  "klucz": { opis: "Pokrętło na główce. Kręcisz nim, żeby struna brzmiała wyżej albo niżej.", obraz: "klucze" },
  "mostek": { opis: "Listwa na pudle, do której przywiązane są struny.", obraz: "gitara-mostek" },
  "stroić": { opis: "Ustawiać struny tak, żeby brzmiały tak, jak powinny.", obraz: "klucze" },
  "puls": { opis: "Równe uderzenia, jedno za drugim, jak tykanie zegara.", obraz: "puls" },
  "uderzenie": { opis: "Jeden ruch ręki, który trąca kilka strun po kolei.", obraz: "uderzenie-male" },
  "tabulatura": { opis: "Zapis na gitarę. Sześć linii to struny, a liczby to progi.", obraz: "tabulatura" },
  "akord": { opis: "Kilka dźwięków zagranych razem.", obraz: "uderzenie-male" },
  "takt": { opis: "Kawałek muzyki, w którym liczysz od „raz” do ostatniej liczby. Potem znowu jest „raz”.", obraz: "takty" },
};

export interface Kawalek {
  tekst: string;
  haslo?: string;
}

export function podziel(tekst: string): Kawalek[] {
  return tekst.split(/(\{[^}]+\})/).filter(Boolean).map((k) => {
    if (!k.startsWith("{")) return { tekst: k };
    const [t, haslo] = k.slice(1, -1).split("|");
    return { tekst: t!, haslo: haslo ?? t! };
  });
}

// Treść podręcznika. Jedna strona = jedna myśl: obrazek, najwyżej 3 krótkie zdania, jedno zadanie.

export interface Strona {
  obraz: string;
  tekst: string;
  zadanie: string;
  /** Przycisk przy zadaniu otwiera stroik na tej strunie (6-1). */
  stroik?: number;
}

export interface Rozdzial {
  nr: number;
  tytul: string;
  /** Chwyty poznane po ukończeniu rozdziału. */
  chwyty?: string[];
  /** Pusta lista = rozdział jeszcze nie napisany. */
  strony: Strona[];
}

const s = (obraz: string, tekst: string, zadanie: string, stroik?: number): Strona => ({ obraz, tekst, zadanie, ...(stroik ? { stroik } : {}) });

export const ROZDZIALY: Rozdzial[] = [
  {
    nr: 1,
    tytul: "Poznaj swoją gitarę",
    strony: [
      s("gitara", "To jest twoja gitara. Ma {pudło}, {gryf} i {główkę|główka}.", "Dotknij po kolei pudła, gryfu i główki."),
      s("gitara-mostek", "Na środku pudła jest okrągły otwór. Struny kończą się na {mostku|mostek}.", "Zajrzyj przez otwór do środka pudła."),
      s("klucze", "Na główce jest sześć {kluczy|klucz}. Każdy trzyma jedną strunę.", "Policz klucze. Na razie nimi nie kręć."),
      s("gryf-progi", "W poprzek gryfu biegną kreski. To {progi|próg}. Pierwszy próg jest najbliżej główki.", "Znajdź pierwszy, drugi i trzeci próg."),
      s("struny-numery", "Gitara ma sześć strun. Struna 1 jest najcieńsza, a struna 6 najgrubsza.", "Pokaż palcem strunę 1, a potem strunę 6."),
      s("struny-sufit", "Gdy trzymasz gitarę, struna 6 jest najbliżej sufitu. Struna 1 jest najbliżej podłogi.", "Licz struny od 6 do 1 i dotykaj każdej."),
    ],
  },
  {
    nr: 2,
    tytul: "Siadamy do grania",
    strony: [
      s("postawa-przod", "Usiądź prosto na brzegu krzesła bez podłokietników. Ramiona są luźne.", "Usiądź tak bez gitary i opuść ramiona."),
      s("postawa-przod", "Oprzyj obie stopy o podłogę albo jedną o podnóżek.", "Sprawdź, czy twoje stopy stoją pewnie."),
      s("postawa-przod", "Struna 6 jest bliżej sufitu. {Gryf|gryf} idzie lekko w górę.", "Weź gitarę i ustaw gryf lekko w górę."),
      s("postawa-bok", "Gitara stoi pionowo. Nie przechylaj jej, żeby widzieć struny, tylko lekko pochyl głowę.", "Popatrz na struny, nie przechylając gitary."),
      s("reka-prawa", "Prawe przedramię leży luźno na brzegu {pudła|pudło}. Dłoń jest nad otworem.", "Połóż prawą rękę na pudle i poruszaj nią nad strunami."),
      s("gryf-kciuk", "Lewa ręka trzyma gryf. Kciuk jest z tyłu, a między dłonią a gryfem zostaje trochę miejsca.", "Dotknij kciukiem tyłu gryfu."),
      s("palce", "Palce lewej ręki mają numery. 1 to wskazujący, 2 środkowy, 3 serdeczny, a 4 mały.", "Poruszaj kolejno palcami 1, 2, 3 i 4."),
    ],
  },
  {
    nr: 3,
    tytul: "Stroimy",
    strony: [
      s("klucze", "Struny z czasem się rozluźniają. Dlatego przed graniem trzeba je {stroić}.", "Szarpnij każdą strunę i posłuchaj."),
      s("klucze", "Każda struna ma swój {klucz}. Obrazek pokazuje, który to.", "Przejdź palcem od struny 6 do jej klucza."),
      s("stroik", "Stroik słucha jednej struny. Szarpnij ją kciukiem i poczekaj.", "Otwórz stroik i nastrój strunę 6.", 6),
      s("stroik", "Kręć powoli, po troszeczku. Jeśli wskazówka ucieka, kręć w drugą stronę.", "Nastrój struny 5 i 4.", 5),
      s("zawolaj", "Gdy stroik pokaże „Zawołaj tatę”, nie kręć dalej. Zbyt mocno naciągnięta struna może pęknąć.", "Pokaż tacie, gdzie jest stroik."),
      s("struny-numery", "Na koniec nastrój struny 3, 2 i 1. Potem sprawdź jeszcze raz strunę 6.", "Nastrój całą gitarę.", 3),
    ],
  },
  ...[
    ["Pierwsze dźwięki"], ["Lewa ręka naciska"], ["Pierwsza melodia"], ["Małe akordy", ["e-maly", "C-maly", "G-maly", "G7-maly", "a-maly"]],
    ["Pierwsza piosenka z akordami"], ["Duże akordy: e, E, a", ["e", "E", "a"]], ["C i G", ["C", "G"]], ["Zmieniamy akordy"],
    ["Ręka jak wycieraczka"], ["Na trzy: walc"], ["D, d i A", ["D", "d", "A"]], ["F bez strachu", ["Fmaj7", "F-latwe"]],
    ["Prawdziwe bicie"], ["Gra palcami"], ["Mój koncert"],
  ].map(([tytul, chwyty], i): Rozdzial => ({ nr: i + 4, tytul: tytul as string, chwyty: chwyty as string[] | undefined, strony: [] })),
];

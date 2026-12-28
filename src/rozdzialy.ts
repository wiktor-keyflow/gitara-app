// Treść podręcznika. Jedna strona = jedna myśl: obrazek, najwyżej 3 krótkie zdania, jedno zadanie.

/** Co otwiera przycisk przy zadaniu. Po wyjściu wracamy na tę samą stronę. */
export type Akcja =
  | { typ: "stroik"; struna: number }
  | { typ: "bicie"; nr: number; chwyt: string }
  | { typ: "chwyt"; id: string }
  | { typ: "piosenka"; id: string; tempo: number };

export interface Strona {
  obraz: string;
  tekst: string;
  zadanie: string;
  akcja?: Akcja;
}

export interface Rozdzial {
  nr: number;
  tytul: string;
  /** Chwyty poznane po ukończeniu rozdziału. */
  chwyty?: string[];
  /** Pusta lista = rozdział jeszcze nie napisany. */
  strony: Strona[];
}

const s = (obraz: string, tekst: string, zadanie: string, akcja?: Akcja): Strona => ({ obraz, tekst, zadanie, ...(akcja ? { akcja } : {}) });
const stroik = (struna: number): Akcja => ({ typ: "stroik", struna });
const chwyt = (id: string): Akcja => ({ typ: "chwyt", id });
const bicie = (nr: number, id: string): Akcja => ({ typ: "bicie", nr, chwyt: id });
const piosenka = (id: string, tempo: number): Akcja => ({ typ: "piosenka", id, tempo });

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
      s("stroik", "Stroik słucha jednej struny. Szarpnij ją kciukiem i poczekaj.", "Otwórz stroik i nastrój strunę 6.", stroik(6)),
      s("stroik", "Kręć powoli, po troszeczku. Jeśli wskazówka ucieka, kręć w drugą stronę.", "Nastrój struny 5 i 4.", stroik(5)),
      s("zawolaj", "Gdy stroik pokaże „Zawołaj tatę”, nie kręć dalej. Zbyt mocno naciągnięta struna może pęknąć.", "Pokaż tacie, gdzie jest stroik."),
      s("struny-numery", "Na koniec nastrój struny 3, 2 i 1. Potem sprawdź jeszcze raz strunę 6.", "Nastrój całą gitarę.", stroik(3)),
    ],
  },
  {
    nr: 4,
    tytul: "Pierwsze dźwięki",
    strony: [
      s("szarpniecie-6", "Oprzyj kciuk prawej ręki na strunie 6. Popchnij go w dół, w stronę podłogi.", "Zagraj strunę 6 cztery razy."),
      s("szarpniecie-3", "Tak samo zagrasz każdą inną strunę. Kciuk trąca tylko jedną.", "Zagraj po kolei struny od 6 do 1."),
      s("puls", "{Puls|puls} to równe uderzenia, jak kroki na spacerze. Licz: raz, dwa, trzy, cztery.", "Tup nogą i licz głośno."),
      s("puls", "Teraz graj w pulsie. Na każdą liczbę zagraj strunę jeden raz.", "Zagraj strunę 1 osiem razy, równo."),
      s("uderzenie-male", "Kciuk może też przejechać po kilku strunach. To jest {uderzenie}.", "Uderz w dół struny 3, 2 i 1."),
      s("bicie-3", "Strzałka to jedno uderzenie w dół. Cztery strzałki to cztery równe uderzenia.", "Graj puste struny 3, 2 i 1 razem z aplikacją.", bicie(3, "e-maly")),
    ],
  },
  {
    nr: 5,
    tytul: "Lewa ręka naciska",
    strony: [
      s("nacisk", "Naciskaj strunę tuż przed metalową kreską, od strony główki. Nie na samej kresce.", "Połóż palec 1 na strunie 2 w pierwszym progu i zagraj ją."),
      s("czubek", "Naciskaj czubkiem palca. Zaokrąglij palec, jakby leżał na piłce.", "Sprawdź, czy palec nie dotyka sąsiednich strun."),
      s("gryf-kciuk", "Kciuk podpiera gryf z tyłu, mniej więcej naprzeciw palca 2. Nie ściskaj mocno.", "Zagraj jeszcze raz strunę 2 i rozluźnij kciuk."),
      s("nacisk-brzeczy", "Struna brzęczy? Przysuń palec do kreski albo naciśnij trochę mocniej.", "Znajdź najlżejszy nacisk, przy którym struna brzmi czysto."),
      s("czubek", "Dźwięk jest głuchy? Pewnie struny dotyka inny palec.", "Naciśnij strunę 2, a potem zagraj strunę 1. Ma brzmieć pusto."),
      s("palce", "Na początku opuszki palców mogą trochę boleć. Gdy boli mocno, skończ na dziś.", "Opuść ręce i porusz palcami."),
      s("struna-2", "Na strunie 2 zagrasz trzy dźwięki. Najpierw pusta struna, potem palec 1, potem palec 3.", "Zagraj te trzy dźwięki cztery razy."),
    ],
  },
  {
    nr: 6,
    tytul: "Pierwsza melodia",
    strony: [
      s("tabulatura", "Melodię na gitarę zapisuje się na sześciu liniach. Każda linia to jedna struna. Ten zapis to {tabulatura}.", "Znajdź linię struny 1. Jest na samej górze."),
      s("tabulatura", "Liczba mówi, który próg nacisnąć. Zero to pusta struna.", "Zagraj trzy dźwięki z obrazka, od lewej."),
      s("dzwieki-c-d", "Dźwięki c i d są na strunie 2. Dźwięk c gra palec 1, a dźwięk d palec 3.", "Zagraj na zmianę: c, d, c, d."),
      s("dzwieki-e-f-g", "Dźwięki e, f i g są na strunie 1. Dźwięk e to pusta struna, f gra palec 1, a g palec 3.", "Zagraj po kolei: e, f, g."),
      s("dzwieki-c-d-e-f-g", "Pięć dźwięków po kolei brzmi jak schody w górę.", "Zagraj je w górę, a potem z powrotem w dół."),
      s("melodia-kotek", "Z tych pięciu dźwięków składa się piosenka „Wlazł kotek na płotek”. Graj powoli, wiersz po wierszu.", "Zagraj melodię razem z aplikacją.", piosenka("wlazl-kotek-melodia", 0.5)),
    ],
  },
  {
    nr: 7,
    tytul: "Małe akordy",
    chwyty: ["e-maly", "C-maly", "G-maly", "G7-maly", "a-maly"],
    strony: [
      s("uderzenie-male", "{Akord|akord} to kilka dźwięków zagranych razem. Na początek wystarczą trzy cienkie struny.", "Uderz w dół puste struny 3, 2 i 1. To mały akord e."),
      s("obrot", "Chwyt pokazujemy na diagramie. To gryf obrócony tak, że główka jest u góry.", "Postaw gitarę pionowo przed sobą, strunami do siebie, i porównaj ją z obrazkiem."),
      s("diagram-opis", "Kropka pokazuje, gdzie nacisnąć, a numer mówi, którym palcem. Kółko to pusta struna, a krzyżyk to struna, której nie grasz.", "Pokaż na obrazku kropkę, kółko i krzyżyk."),
      s("chwyt-C-maly", "To mały akord C. Palec 1 naciska strunę 2 w pierwszym progu.", "Uderz cztery razy struny 3, 2 i 1.", chwyt("C-maly")),
      s("chwyt-G-maly", "To mały akord G. Palec 3 naciska strunę 1 w trzecim progu.", "Uderz cztery razy struny 3, 2 i 1.", chwyt("G-maly")),
      s("zmiana-C-maly-G-maly", "Zmiana z C na G: podnieś palec 1 i postaw palec 3. Nie śpiesz się.", "Zmień akord dziesięć razy."),
      s("chwyt-G7-maly", "To mały akord G7. Palec 1 naciska strunę 1 w pierwszym progu.", "Uderz cztery razy struny 3, 2 i 1.", chwyt("G7-maly")),
      s("chwyt-a-maly", "Mały akord a potrzebuje dwóch palców. Palec 2 jest na strunie 3 w drugim progu, a palec 1 na strunie 2 w pierwszym progu.", "Połóż oba palce i sprawdź każdą strunę.", chwyt("a-maly")),
      s("bicie-3", "Teraz połącz obie ręce. Lewa trzyma akord C, a prawa równo uderza.", "Graj akord C razem z aplikacją.", bicie(3, "C-maly")),
    ],
  },
  {
    nr: 8,
    tytul: "Pierwsza piosenka z akordami",
    strony: [
      s("spiewnik-wlazl-kotek", "Litera nad tekstem mówi, który akord zagrać. Graj go, aż zobaczysz następną literę.", "Znajdź wszystkie litery C i G."),
      s("takty", "Liczby dzielą muzykę na równe kawałki. To są {takty|takt}. W tej piosence liczysz do trzech.", "Klaszcz na „raz” i licz głośno: raz, dwa, trzy."),
      s("bicie-1", "Na początek wystarczy jedno uderzenie na takt, zawsze na „raz”. Potem ręka spokojnie wraca do góry.", "Graj akord C, raz na takt.", bicie(1, "C-maly")),
      s("zmiana-C-maly-G-maly", "W piosence są tylko dwa akordy: C i G. Palec może się ruszyć, zanim skończy się takt.", "Zagraj na zmianę: C, G, C."),
      s("spiewnik-wlazl-kotek", "Najpierw tylko śpiewaj z aplikacją. Potem dołóż gitarę.", "Zagraj „Wlazł kotek na płotek”.", piosenka("wlazl-kotek", 0.5)),
      s("spiewnik-panie-janie", "Umiesz już grać do śpiewu. W „Panie Janie” akordy zmieniają się szybciej, więc zacznij powoli.", "Zagraj „Panie Janie”.", piosenka("panie-janie", 0.5)),
    ],
  },
  ...[
    ["Duże akordy: e, E, a", ["e", "E", "a"]], ["C i G", ["C", "G"]], ["Zmieniamy akordy"],
    ["Ręka jak wycieraczka"], ["Na trzy: walc"], ["D, d i A", ["D", "d", "A"]], ["F bez strachu", ["Fmaj7", "F-latwe"]],
    ["Prawdziwe bicie"], ["Gra palcami"], ["Mój koncert"],
  ].map(([tytul, chwyty], i): Rozdzial => ({ nr: i + 9, tytul: tytul as string, chwyty: chwyty as string[] | undefined, strony: [] })),
];

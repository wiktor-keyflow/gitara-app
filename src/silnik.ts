// Silnik odtwarzania. Nie zna ekranu ani dźwięku; czas dostaje z zewnątrz
// (w aplikacji to zegar AudioContext), dzięki czemu da się go testować.

export type Stan = "pauza" | "odliczanie" | "gra" | "koniec";

export interface Utwor {
  tempo: number;
  licznik: number;
  przedtakt: number;
  dlugosc: number;
}

const EPS = 1e-6;

export class Silnik {
  /** Rośnie przy każdym skoku, pauzie i starcie: zaplanowane dźwięki są wtedy nieaktualne. */
  wersja = 0;
  /** Które powtórzenie pętli trwa (od 0). */
  obieg = 0;
  private _stan: Stan = "pauza";
  private _mnoznik = 1;
  private _petla: { od: number; do: number } | null = null;
  /** Miejsce w piosence; w stanie "gra" jest to miejsce w chwili kotwicaCzas. */
  private kotwicaPoz = 0;
  /** W stanie "odliczanie" jest to chwila, w której ruszy piosenka. */
  private kotwicaCzas = 0;
  private readonly u: Utwor;
  private readonly zegar: () => number;

  constructor(u: Utwor, zegar: () => number) {
    this.u = u;
    this.zegar = zegar;
  }

  get stan(): Stan {
    this.odswiez();
    return this._stan;
  }
  get mnoznik() {
    return this._mnoznik;
  }
  get petla() {
    return this._petla;
  }
  get pozycja(): number {
    return this.stan === "gra" ? this.oblicz() : this.kotwicaPoz;
  }
  /** Koniec obecnego przebiegu: koniec pętli albo piosenki. */
  get kres(): number {
    return this._petla?.do ?? this.u.dlugosc;
  }

  /** Na 2/4 liczymy dwa takty; przy przedtakcie dziecko wchodzi w środku liczenia. */
  private get ileOdliczyc() {
    const pelne = this.u.licznik === 2 ? 4 : this.u.licznik;
    return this.kotwicaPoz < this.u.przedtakt - EPS ? pelne + this.u.licznik - (this.u.przedtakt - this.kotwicaPoz) : pelne;
  }

  /** Która liczba odliczania ma być teraz widoczna (1, 2, 3...), albo 0. */
  get odliczanie(): number {
    if (this.stan !== "odliczanie") return 0;
    const zostalo = Math.ceil((this.kotwicaCzas - this.zegar()) / this.sekundy(1) - EPS);
    return Math.max(1, Math.ceil(this.ileOdliczyc) - zostalo + 1);
  }
  get chwileOdliczania(): number[] {
    if (this.stan !== "odliczanie") return [];
    const n = Math.ceil(this.ileOdliczyc);
    return Array.from({ length: n }, (_, i) => this.kotwicaCzas - (n - i) * this.sekundy(1));
  }

  /** Chwila (wg zegara), w której wypada dane miejsce. Ma sens tylko, gdy piosenka gra lub odlicza. */
  chwilaDla(miejsce: number) {
    return this.kotwicaCzas + this.sekundy(miejsce - this.kotwicaPoz);
  }
  sekundy(cwiercnuty: number) {
    return (cwiercnuty * 60) / (this.u.tempo * this._mnoznik);
  }

  graj() {
    const stan = this.stan;
    if (stan === "gra" || stan === "odliczanie") return;
    const p = this._petla;
    if (stan === "koniec") this.kotwicaPoz = 0;
    if (p && (this.kotwicaPoz < p.od - EPS || this.kotwicaPoz >= p.do - EPS)) this.kotwicaPoz = p.od;
    // Ruszamy od początku taktu, żeby liczenie zgadzało się z piosenką.
    this.kotwicaPoz = Math.max(p?.od ?? 0, this.poczatekTaktu(this.kotwicaPoz));
    this.zacznijOdliczanie();
  }

  pauza() {
    const stan = this.stan;
    if (stan !== "gra" && stan !== "odliczanie") return;
    this.kotwicaPoz = this.pozycja;
    this._stan = "pauza";
    this.wersja++;
  }

  ustawTempo(mnoznik: number) {
    const stan = this.stan;
    const miejsce = this.pozycja;
    this._mnoznik = mnoznik;
    if (stan === "gra") {
      this.kotwicaPoz = miejsce;
      this.kotwicaCzas = this.zegar();
      this.wersja++;
    } else if (stan === "odliczanie") this.zacznijOdliczanie();
  }

  ustawPetle(petla: { od: number; do: number } | null) {
    const stan = this.stan;
    const miejsce = this.pozycja;
    this._petla = petla;
    this.kotwicaPoz = miejsce;
    if (stan === "gra") this.kotwicaCzas = this.zegar();
    this.wersja++;
    if (petla && (miejsce < petla.od - EPS || miejsce >= petla.do - EPS)) this.skocz(petla.od);
  }

  odPoczatku() {
    this.skocz(this._petla?.od ?? 0);
  }

  /** Początek tego taktu, a gdy właśnie się zaczął, to początek poprzedniego. */
  taktWTyl() {
    const p = this.pozycja;
    const tu = this.poczatekTaktu(p);
    this.skocz(Math.max(this._petla?.od ?? 0, p - tu > 0.5 ? tu : this.poczatekTaktu(tu - 0.01)));
  }

  /** Numer taktu od 1; przedtakt ma numer 0. */
  get takt(): number {
    return Math.floor((Math.min(this.pozycja, this.u.dlugosc - EPS * 2) - this.u.przedtakt) / this.u.licznik + EPS) + 1;
  }

  private poczatekTaktu(p: number) {
    if (p < this.u.przedtakt - EPS) return 0;
    return this.u.przedtakt + Math.floor((p - this.u.przedtakt + EPS) / this.u.licznik) * this.u.licznik;
  }

  private skocz(miejsce: number) {
    const stan = this.stan;
    this.kotwicaPoz = miejsce;
    this.kotwicaCzas = this.zegar();
    this.wersja++;
    if (stan === "odliczanie") this.zacznijOdliczanie();
    else if (stan === "koniec") this._stan = "pauza";
  }

  private zacznijOdliczanie() {
    this._stan = "odliczanie";
    this.kotwicaCzas = this.zegar() + Math.ceil(this.ileOdliczyc) * this.sekundy(1);
    this.wersja++;
  }

  private odswiez() {
    // Kotwica jest już ustawiona na chwilę startu, więc przejście nie gubi czasu.
    if (this._stan === "odliczanie" && this.zegar() >= this.kotwicaCzas) this._stan = "gra";
    if (this._stan !== "gra") return;
    const p = this._petla;
    if (p) {
      while (this.oblicz() >= p.do - EPS) {
        this.kotwicaCzas += this.sekundy(p.do - this.kotwicaPoz);
        this.kotwicaPoz = p.od;
        this.obieg++;
      }
    } else if (this.oblicz() >= this.u.dlugosc - EPS) {
      this._stan = "koniec";
      this.kotwicaPoz = this.u.dlugosc;
      this.wersja++;
    }
  }

  private oblicz() {
    return this.kotwicaPoz + ((this.zegar() - this.kotwicaCzas) * this.u.tempo * this._mnoznik) / 60;
  }
}

// Dźwięk gitary: szarpana struna (Karplus-Strong), bez plików z nagraniami.

/** Próbki jednej struny. Ułamkowe opóźnienie trzyma strój także na wysokich dźwiękach. */
export function struna(hz: number, probkowanie: number, sekundy: number, los: () => number = Math.random): Float32Array {
  // Średnia dwóch próbek w pętli opóźnia o pół próbki.
  const okres = probkowanie / hz - 0.5;
  const n = Math.floor(okres);
  const ulamek = okres - n;
  const bufor = Float32Array.from({ length: n + 1 }, () => los() * 2 - 1);
  // Łagodniejszy początek brzmi jak palec, a nie jak kostka.
  for (let i = 1; i < bufor.length; i++) bufor[i] = (bufor[i]! + bufor[i - 1]!) / 2;
  const srednia = bufor.reduce((s, x) => s + x, 0) / bufor.length;
  for (let i = 0; i < bufor.length; i++) bufor[i]! -= srednia;

  const wynik = new Float32Array(Math.floor(probkowanie * sekundy));
  const linia = new Float32Array(n + 2);
  const tlumienie = 0.996;
  let poprzednia = 0;
  for (let i = 0; i < wynik.length; i++) {
    const opozniona = i <= n ? bufor[i]! : (() => {
      const a = linia[(i - n) % linia.length]!;
      const b = linia[(i - n - 1) % linia.length]!;
      return a + (b - a) * ulamek;
    })();
    const y = i <= n ? opozniona : tlumienie * 0.5 * (opozniona + poprzednia);
    poprzednia = opozniona;
    linia[i % linia.length] = y;
    wynik[i] = y * Math.min(1, (wynik.length - i) / (probkowanie * 0.05));
  }
  return wynik;
}

export const czestotliwosc = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Odstęp między strunami przy uderzeniu akordu. */
export const ODSTEP_STRUN = 0.018;

export class Dzwiek {
  private ctx: AudioContext | undefined;
  private wyjscie: AudioNode | undefined;
  private grajace = new Set<AudioScheduledSourceNode>();
  private bufory = new Map<string, AudioBuffer>();
  /** Ostatni dźwięk na każdej strunie: nowe szarpnięcie ucisza poprzednie. */
  private struny = new Map<string, GainNode>();

  /** Przeglądarka pozwala uruchomić dźwięk tylko po dotknięciu ekranu. */
  obudz(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext({ latencyHint: "interactive" });
      // Kilka strun naraz nie może przesterować głośnika.
      const k = this.ctx.createDynamicsCompressor();
      k.connect(this.ctx.destination);
      this.wyjscie = k;
    }
    if (this.ctx.state !== "running") void this.ctx.resume();
    return this.ctx;
  }

  get teraz() {
    return this.ctx?.currentTime ?? 0;
  }

  private bufor(midi: number, sekundy: number): AudioBuffer {
    const ctx = this.obudz();
    const klucz = `${midi}/${sekundy}`;
    let b = this.bufory.get(klucz);
    if (!b) {
      const probki = struna(czestotliwosc(midi), ctx.sampleRate, sekundy);
      b = ctx.createBuffer(1, probki.length, ctx.sampleRate);
      b.getChannelData(0).set(probki);
      this.bufory.set(klucz, b);
    }
    return b;
  }

  /** Policz dźwięki wcześniej, żeby start piosenki się nie zaciął. */
  przygotuj(midi: number[]) {
    for (const m of new Set(midi)) this.bufor(m, 2.5);
  }

  private pusc(zrodlo: AudioScheduledSourceNode, wezel: AudioNode, kiedy: number) {
    wezel.connect(this.wyjscie!);
    zrodlo.start(kiedy);
    this.grajace.add(zrodlo);
    zrodlo.onended = () => this.grajace.delete(zrodlo);
  }

  /** Dźwięk o dokładnej chwili wg zegara audio. Kanał = struna, na której coś mogło jeszcze brzmieć. */
  zagraj(midi: number, kiedy: number, { sekundy = 2.5, glosnosc = 0.5, kanal = "" } = {}) {
    const ctx = this.obudz();
    const zrodlo = ctx.createBufferSource();
    zrodlo.buffer = this.bufor(midi, sekundy);
    const g = ctx.createGain();
    g.gain.value = glosnosc;
    zrodlo.connect(g);
    this.pusc(zrodlo, g, kiedy);
    if (!kanal) return;
    this.struny.get(kanal)?.gain.setTargetAtTime(0, kiedy, 0.02);
    this.struny.set(kanal, g);
  }

  nuta(midi: number, zaIle = 0, sekundy = 2.5) {
    this.obudz();
    this.zagraj(midi, this.teraz + zaIle, { sekundy });
  }

  /** Uderzenie w dół: struny jedna po drugiej od 6 do 1; null pomijamy. */
  akord(midi: (number | null)[], kiedy?: number, glosnosc = 0.5) {
    this.obudz();
    const start = kiedy ?? this.teraz;
    midi
      .flatMap((m, i) => (m === null ? [] : [{ m, kanal: `g${6 - i}` }]))
      .forEach(({ m, kanal }, i) => this.zagraj(m, start + i * ODSTEP_STRUN, { glosnosc, kanal }));
  }

  /** Stuk metronomu; pierwszy w takcie jest wyższy. */
  stuk(kiedy: number, pierwszy: boolean) {
    const ctx = this.obudz();
    const o = ctx.createOscillator();
    o.frequency.value = pierwszy ? 1500 : 1000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.25, kiedy);
    g.gain.exponentialRampToValueAtTime(0.001, kiedy + 0.05);
    o.connect(g);
    this.pusc(o, g, kiedy);
    o.stop(kiedy + 0.06);
  }

  cisza() {
    for (const z of this.grajace) z.stop();
    this.grajace.clear();
    this.struny.clear();
  }
}

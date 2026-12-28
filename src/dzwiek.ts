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
  private grajace = new Set<AudioBufferSourceNode>();

  /** Przeglądarka pozwala uruchomić dźwięk tylko po dotknięciu ekranu. */
  obudz(): AudioContext {
    this.ctx ??= new AudioContext({ latencyHint: "interactive" });
    if (this.ctx.state !== "running") void this.ctx.resume();
    return this.ctx;
  }

  nuta(midi: number, zaIle = 0, sekundy = 2.5) {
    const ctx = this.obudz();
    const probki = struna(czestotliwosc(midi), ctx.sampleRate, sekundy);
    const bufor = ctx.createBuffer(1, probki.length, ctx.sampleRate);
    bufor.getChannelData(0).set(probki);
    const zrodlo = ctx.createBufferSource();
    zrodlo.buffer = bufor;
    const glosnosc = ctx.createGain();
    glosnosc.gain.value = 0.5;
    zrodlo.connect(glosnosc).connect(ctx.destination);
    zrodlo.start(ctx.currentTime + zaIle);
    this.grajace.add(zrodlo);
    zrodlo.onended = () => this.grajace.delete(zrodlo);
  }

  /** Uderzenie w dół: struny jedna po drugiej od 6 do 1; null pomijamy. */
  akord(midi: (number | null)[]) {
    midi.filter((m): m is number => m !== null).forEach((m, i) => this.nuta(m, i * ODSTEP_STRUN));
  }

  cisza() {
    for (const z of this.grajace) z.stop();
    this.grajace.clear();
  }
}

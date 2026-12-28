// Mikrofon tylko do słuchania struny. Niczego nie nagrywa ani nie wysyła.
import { PitchDetector } from "pitchy";

const OKNO = 4096;

export const USTAWIENIA_MIKROFONU: MediaTrackConstraints = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };

/** Wysokość dźwięku w Hz albo null, gdy jest cicho lub niewyraźnie. */
export function wykryj(detektor: PitchDetector<Float32Array>, probki: Float32Array, probkowanie: number): number | null {
  let energia = 0;
  for (const x of probki) energia += x * x;
  if (Math.sqrt(energia / probki.length) < 0.008) return null;
  const [hz, pewnosc] = detektor.findPitch(probki, probkowanie);
  return pewnosc > 0.9 && hz > 50 && hz < 700 ? hz : null;
}

export interface Nasluch {
  ustawienia: MediaTrackSettings;
  stop: () => void;
}

export async function sluchaj(ctx: AudioContext, odczyt: (hz: number | null) => void): Promise<Nasluch> {
  const strumien = await navigator.mediaDevices.getUserMedia({ audio: USTAWIENIA_MIKROFONU });
  const zrodlo = ctx.createMediaStreamSource(strumien);
  const analiza = ctx.createAnalyser();
  analiza.fftSize = OKNO;
  zrodlo.connect(analiza);
  const probki = new Float32Array(OKNO);
  const detektor = PitchDetector.forFloat32Array(OKNO);
  const licznik = window.setInterval(() => {
    analiza.getFloatTimeDomainData(probki);
    odczyt(wykryj(detektor, probki, ctx.sampleRate));
  }, 50);
  return {
    ustawienia: strumien.getAudioTracks()[0]!.getSettings(),
    stop: () => {
      clearInterval(licznik);
      zrodlo.disconnect();
      for (const t of strumien.getTracks()) t.stop();
    },
  };
}

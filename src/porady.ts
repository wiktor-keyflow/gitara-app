// "Zobacz, czy dobrze": co najwyżej 3 wskazówki, wyliczone z danych chwytu.
import { kroki, type Akord } from "./akordy.ts";

const lista = (n: number[]) => (n.length > 1 ? `${n.slice(0, -1).join(", ")} i ${n.at(-1)}` : String(n[0]));

export function porady(a: Akord): string[] {
  const w: string[] = [];
  if (kroki(a).length === 0) w.push("Nic nie naciskasz. Każda struna ma brzmieć czysto.");
  else w.push("Naciskaj czubkiem palca, tuż przed progiem.");
  // Pusta struna obok naciskanej, po cieńszej stronie: tam najłatwiej ją niechcący dotknąć.
  const i = a.progi.findIndex((p, k) => p === 0 && (a.progi[k - 1] ?? 0) > 0);
  if (i > 0) w.push(`Struna ${6 - i} ma brzmieć pusto. Jeśli jest głucha, dotyka jej palec ${a.palce[i - 1]}.`);
  const cicho = a.progi.flatMap((p, k) => (p === null ? [6 - k] : []));
  if (cicho.length) w.push(`Nie uderzaj ${cicho.length > 1 ? "strun" : "struny"} ${lista(cicho)}.`);
  return w.slice(0, 3);
}

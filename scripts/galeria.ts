// npm run galeria: tworzy galeria.html do oglądania diagramów na komputerze (nie jest częścią aplikacji).
import { writeFileSync } from "node:fs";
import { AKORDY, kroki } from "../src/akordy.ts";
import { diagram, KOLORY_PALCOW, NAZWY_PALCOW } from "../src/diagram.ts";

const karty = AKORDY.map((a) => {
  const k = kroki(a);
  const cicho = a.progi.flatMap((p, i) => (p === null ? [6 - i] : []));
  const uwagi = [k.length ? "" : "Nic nie naciskasz.", cicho.length ? `Nie graj strun: ${cicho.join(", ")}.` : "Graj wszystkie struny."].join(" ");
  return `<section><h2>${a.nazwa}<small>${a.pelnaNazwa}${a.rodzaj === "maly" ? ", mały akord" : ""}</small></h2><div class="k">
<figure class="duzy">${diagram(a)}<figcaption>${uwagi}</figcaption></figure>${k.map((x, i) => `<figure>${diagram(a, { ile: i + 1 })}<figcaption>${x.opis}</figcaption></figure>`).join("")}</div></section>`;
}).join("");
const legenda = NAZWY_PALCOW.map((n, i) => `<li><b style="background:${KOLORY_PALCOW[i]}">${i + 1}</b> ${n}</li>`).join("");
writeFileSync(new URL("../galeria.html", import.meta.url), `<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Diagramy chwytów</title><style>
body{font:18px/1.4 system-ui,sans-serif;margin:0 auto;padding:20px;max-width:1240px;background:#fbf7ef;color:#222}section{background:#fff;border-radius:14px;padding:8px 20px 16px;margin:16px 0}h2{margin:8px 0}small{font-weight:400;font-size:17px;color:#555;margin-left:12px}
.k{display:flex;gap:16px;align-items:end}figure{margin:0;flex:0 1 190px;min-width:0}.duzy{flex-basis:290px}svg{width:100%;display:block}figcaption{text-align:center;min-height:2.8em}ul{display:flex;gap:28px;list-style:none;padding:0}b{display:inline-block;width:32px;line-height:32px;border-radius:50%;color:#fff;text-align:center}
</style><h1>Diagramy chwytów</h1><p>Gryf stoi pionowo: gruba czarna kreska to siodełko przy główce, struna 6 (najgrubsza) jest po lewej. Kółko: struna brzmi bez naciskania. Krzyżyk: nie graj tej struny.</p><p>Palce lewej ręki:</p><ul>${legenda}</ul>${karty}</html>`);
console.log("galeria.html gotowa");

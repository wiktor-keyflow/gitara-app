// npm run ikony: rysuje ikony aplikacji (tylko na komputerze, przez zainstalowany Chrome).
import { chromium } from "playwright-core";

const rysunek = (skala: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
<rect width="100" height="100" fill="#1766b8"/><g transform="translate(50 50) scale(${skala}) rotate(40) translate(-50 -50)">
<rect x="45" y="6" width="10" height="44" fill="#5b3a26"/><rect x="42" y="0" width="16" height="12" rx="3" fill="#d99a54"/>
<circle cx="50" cy="52" r="17" fill="#f0c88a"/><circle cx="50" cy="74" r="23" fill="#f0c88a"/><circle cx="50" cy="62" r="8" fill="#2b1a10"/>
<rect x="40" y="82" width="20" height="5" rx="2" fill="#5b3a26"/><path d="M47.5 8V84M50 8V84M52.5 8V84" stroke="#fff" stroke-width="0.8"/></g></svg>`;

const b = await chromium.launch({ channel: "chrome" });
for (const [nazwa, rozmiar, skala] of [["ikona-192", 192, 0.95], ["ikona-512", 512, 0.95], ["ikona-maska-512", 512, 0.72]] as const) {
  const p = await b.newPage({ viewport: { width: rozmiar, height: rozmiar } });
  await p.setContent(`<body style="margin:0;width:${rozmiar}px;height:${rozmiar}px">${rysunek(skala)}</body>`);
  await p.screenshot({ path: `public/${nazwa}.png` });
  await p.close();
}
await b.close();

# Wiedza do podręcznika gitary

Wyciąg z dwóch ebooków i źródeł internetowych, napisany własnymi słowami. To główne źródło faktów dla Claude Code. Chwyty są osobno, w `dane/akordy.json`.

**Skróty:** [A] = "Szybka i łatwa metoda gry na gitarze" (Proste Nuty, 2024), [B] = "Rytm i technika gry na gitarze dla bystrzaków" (Desi Serna, Helion). Numery stron w druku i w PDF są takie same.

## Co bierzemy z książek

[A] jest dla początkujących i dzieci, więc daje podstawy i piosenki. [B] sam zaznacza (s. 16-17), że wymaga znajomości podstaw. Bierzemy z niego tylko rytm i kilka zasad pracy rąk.

| Temat | Źródło | Uwagi |
|---|---|---|
| Części gitary, numery strun i progów | [A] 4-5 | |
| Strojenie | [A] 5 | zamiast zewnętrznej aplikacji mamy własny stroik |
| Trzymanie gitary, zadania rąk | [A] 5 | popraw według rozdziału "Postawa" niżej |
| Jak przyciskać strunę | [A] 4, 6 | |
| Bicie: ruch w dół i w górę, liczenie "raz i dwa i" | [A] 7-9 | |
| Przedtakt | [A] 9 | |
| Zmiany akordów parami | [A] 6 | |
| Puls, naliczanie, metronom | [B] 25-27 | |
| Ćwierćnuty, półnuty, całe nuty, pauzy | [B] 26-31 | |
| Metrum 3/4 ("walc") | [B] 32 | |
| Ręka jak wycieraczka: nie zatrzymuje się | [B] 38-39 | najcenniejsza wskazówka z tej książki |
| Tłumienie strun dłonią | [B] 40 | |
| Bicie D DG D DG | [B] 40-41 | D = w dół, G = w górę |
| Różne palcowania są dozwolone, liczy się wygoda i czysty dźwięk | [B] 71-74 | |
| Położenie kciuka za gryfem | [B] 72 | |
| Trzymanie kostki | [B] 139-140 | |
| Palce prawej ręki p, i, m, a | [B] 157-158 | |
| Akord rozłożony (arpeggio) | [B] 160 | |
| Ćwiczenie po jednym takcie, potem całość | [B] 183 | |

**Pomijamy z [B]:** szesnastki, triole, akordy barowe, skale na całym gryfie, podciąganie strun, tapping, flażolety, inne stroje, slide, wajchę, sweeping i solówki. To nie jest materiał na pierwszy rok.

## Błędy i pułapki w książce [A]

1. **Sześć akordów septymowych w tabeli na s. 11 jest narysowanych źle:** C7, D7, E7, F7, A7 i H7. Narysowane dźwięki dają akord z septymą wielką (np. D7 = D A Cis Fis zamiast D A C Fis). Nie przerysowuj tej tabeli. Używaj tylko `dane/akordy.json`. Dotyczy to piosenek ze stron 82, 87 i 90.
2. **F jest pokazane jako pełne barré.** Dla dziecka za trudne. Najpierw `Fmaj7`, później `F-latwe`.
3. **Prawie każda piosenka ma od razu docelowe bicie.** Najpierw jedno uderzenie na takt, potem na każdą liczbę, dopiero potem bicie docelowe.
4. **Książka zaczyna od pełnego C i G.** To trudne chwyty. Zaczynamy od małych akordów na trzech cienkich strunach.
5. **Zdarzają się literówki i uproszczenia w piosenkach.** Metrum, akordy i tekst potwierdzaj w innym źródle.

## Struny (strój standardowy)

| Struna | Nazwa | Dźwięk | MIDI | Hz |
|---|---|---|---|---|
| 1 (najcieńsza) | e | E4 | 64 | 329,63 |
| 2 | h | H3 | 59 | 246,94 |
| 3 | g | G3 | 55 | 196,00 |
| 4 | d | D3 | 50 | 146,83 |
| 5 | a | A2 | 45 | 110,00 |
| 6 (najgrubsza) | E | E2 | 40 | 82,41 |

- Częstotliwość: 440 * 2^((MIDI - 69) / 12). Każdy próg to +1 półton.
- H po polsku = B po angielsku. B po polsku = Bb po angielsku. Mała litera = moll.
- W nutach gitarowych zapis jest oktawę wyżej niż brzmienie. W danych trzymaj prawdziwe brzmienie (MIDI).

## Pierwsze dźwięki (progi 0-3)

| Dźwięk | Struna i próg | Palec | MIDI |
|---|---|---|---|
| g | 3, pusta | - | 55 |
| a | 3, próg 2 | 2 | 57 |
| h | 2, pusta | - | 59 |
| c | 2, próg 1 | 1 | 60 |
| d | 2, próg 3 | 3 | 62 |
| e | 1, pusta | - | 64 |
| f | 1, próg 1 | 1 | 65 |
| g wysokie | 1, próg 3 | 3 | 67 |

"Wlazł kotek" (g e e, f d d, c e g) mieści się w całości na strunach 1 i 2. To dobra pierwsza melodia.

## Postawa

- Prosto, na brzegu krzesła bez podłokietników, ramiona luźno.
- Obie stopy płasko albo jedna na podnóżku. [A] radzi założyć nogę na nogę; przyjmujemy stopy na podłodze lub podnóżek.
- Najgrubsza struna bliżej sufitu, najcieńsza bliżej podłogi. Gryf lekko w górę.
- Nie przechylaj gitary, żeby widzieć struny. Pochyl lekko głowę.
- Rozmiar: gitara córki to 7/8 (menzura 630 mm), a przy 9 latach zwykle poleca się 3/4. Próba łokcia: palec na pierwszym progu, łokieć ma zostać zgięty. Jeśli ręka się prostuje, gitara jest na razie za duża.

## Lewa ręka (chwyty)

- Palce: 1 wskazujący, 2 środkowy, 3 serdeczny, 4 mały.
- Naciskaj czubkiem palca, tuż przed metalowym progiem, od strony główki. Nie na samym progu.
- Palce zaokrąglone jak przy trzymaniu piłeczki. Palec nie dotyka sąsiednich strun.
- Kciuk z tyłu gryfu, mniej więcej naprzeciw palca 2. Między dłonią a gryfem zostaje wolne miejsce.
- Naciskaj tylko tak mocno, żeby struna nie brzęczała.
- Krótkie paznokcie lewej ręki.
- Opuszki mogą na początku trochę boleć. Ostry ból lub pęcherz: koniec grania na dziś.

**Gdy coś brzmi źle:** brzęczy = przysuń palec do progu albo dociśnij; głucho = inny palec dotyka struny; za wysoko lub fałszywie = nie naciągaj struny w bok i sprawdź strojenie.

## Prawa ręka

- Przedramię leży luźno na krawędzi pudła, dłoń nad otworem.
- Na początek kciuk albo palec wskazujący, bez kostki. Kostka jest dodatkiem.
- Uderzenie w dół: od strun grubych do cienkich. W górę: odwrotnie.
- Ręka chodzi równo jak wycieraczka. Gdy uderzenie wypada, ręka i tak się rusza, tylko nad strunami.
- Gra palcami: p = kciuk (struny 6-4), i = wskazujący (3), m = środkowy (2), a = serdeczny (1).

## Bicia, od najłatwiejszego

| Nr | 4/4 | Zapis |
|---|---|---|
| 1 | raz na takt | 1 ↓ |
| 2 | na "raz" i "trzy" | 1 ↓, 3 ↓ |
| 3 | na każdą liczbę | 1 ↓, 2 ↓, 3 ↓, 4 ↓ |
| 4 | w dół i w górę | 1 ↓ i ↑ 2 ↓ i ↑ 3 ↓ i ↑ 4 ↓ i ↑ |
| 5 | [B] 41 | 1 ↓, 2 ↓ i ↑, 3 ↓, 4 ↓ i ↑ |
| 6 | [A] 8 | 1 ↓, 2 ↓ i ↑, (3 nad strunami) i ↑, 4 ↓ |

Na 3/4: najpierw 1 ↓; potem 1 ↓ 2 ↓ 3 ↓; potem 1 ↓, 2 ↓ i ↑, 3 ↓ ([A] 9).

Tempo na start 50-60 uderzeń na minutę.

## Kolejność chwytów

1. **Małe akordy (struny 3-2-1):** `e-maly` (nic nie trzeba naciskać), `C-maly`, `G-maly`, `G7-maly`, `a-maly`.
2. **e**: dwa palce obok siebie.
3. **E**: e i dołóż palec 1.
4. **a**: ten sam kształt co E, przesunięty o jedną strunę w stronę cienkich.
5. **C**: z a przenosi się tylko palec 3. Palce 1 i 2 zostają.
6. **G**: z C palce 3 i 2 przechodzą o jedną strunę w stronę grubych, palec 1 się podnosi, dochodzi palec 4.
7. **D**, potem **d**, potem **A**.
8. **Fmaj7**, potem `F-latwe`.
9. Septymowe tylko gdy wymaga ich piosenka.

To nasza kolejność, ułożona z łatwych przejść i zwyczaju zaczynania od trzech strun. Nie jest przepisana z jednej książki.

## Rytm nauki

- 15-20 minut dziennie, lepiej codziennie krótko niż raz długo. W środku przerwa.
- Schemat: nastrój gitarę, powtórka, jedna nowa rzecz, piosenka na koniec.
- Zmiany akordów: "ile zmian w minutę", porównanie tylko z własnym poprzednim wynikiem.

## Piosenki z [A]

Status prawny sprawdza Claude Code dla każdej piosenki z osobna. Lista to kandydaci, nie gotowa zgoda.

**Kandydaci do publicznej aplikacji (uchodzą za tradycyjne lub domenę publiczną):**

| Piosenka | Strona | Akordy w [A] |
|---|---|---|
| Kółko graniaste | 12 | C G |
| Kukułeczka kuka | 13 | C G |
| Panie Janie | 17 | C G |
| Miała baba koguta | 18 | C G |
| Wlazł kotek na płotek | 19 | C G |
| Poszła Karolinka | 20 | C G |
| Stary niedźwiedź | 43 | C G F |
| Ojciec Wirgiliusz | 44 | C G F |
| Siała baba mak | 45 | C G F |
| Ta Dorotka | 46 | C d G |
| Krakowiaczek jeden | 47 | C F G |
| Twinkle, Twinkle (Alfabet) | 51 | C F G |
| Mało nas do pieczenia chleba | 77 | C A d G |
| Zła zima, w [A] "Nasza zima zła" (M. Konopnicka, Z. Noskowski) | 78 | a d E C |

**Na pewno NIE do publicznego repozytorium (chronione):**
- Na Wojtusia z popielnika [A] 15: autorka słów Janina Porazińska zmarła w 1971. Także "Był sobie król" [A] 87.
- Ach śpij, kochanie [A] 72, Kołysanka dla okruszka [A] 79, Idzie niebo ciemną nocą [A] 82, Baby Shark [A] 30, This Land Is Your Land [A] 55.

Pozostałe: niesprawdzone, traktuj jak chronione. Chronione piosenki można wgrać tylko na tablet, ze `piosenki-prywatne/` (folder w .gitignore).

## Źródła internetowe
- https://zpe.gov.pl/pdf/PQGRtTcBz - Zintegrowana Platforma Edukacyjna: pierwsze akordy, numery palców; większość grafik na CC BY 3.0
- https://zpe.gov.pl/a/D1DIVhw4M - ZPE: dźwięki na gitarze i ukulele
- https://www.gov.pl/attachment/c00d2632-d9ad-4dff-a6ab-a18d1f3dc337 - program nauki gitary w szkole muzycznej I stopnia: rozluźnienie rąk, wolna przestrzeń pod gryfem
- https://musescore.com/articles/materials/guitar/guitar-for-kids - rozmiar gitary, postawa, czas ćwiczeń, małe akordy
- https://nationalguitaracademy.com/?p=3659 - małe akordy G, C, a dla dzieci
- https://hub.yamaha.com/music-educators/instruments/guitars-education/teaching-chord-based-songs-for-beginner-guitar-and-ukulele - start od akordów na trzech strunach
- https://lexlege.pl/ustawa-o-prawie-autorskim-i-prawach-pokrewnych/art-36/ - czas ochrony utworów
- https://github.com/immersive-web/webxr-input-profiles - model 3D dłoni, licencja MIT
- https://github.com/ianprime0509/pitchy - rozpoznawanie wysokości dźwięku

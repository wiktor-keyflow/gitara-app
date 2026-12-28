# PROMPT DLA CLAUDE CODE - podręcznik gry na gitarze

Budujesz aplikację na tablet dla dziewięcioletniej dziewczynki, która dostała pierwszą gitarę i zaczyna od zera. Ma to być **ilustrowany podręcznik**, który prowadzi ją rozdział po rozdziale. Najważniejsze są czytelne diagramy chwytów.

Rozmawiasz z jej tatą, Wiktorem. Nie jest programistą i nie zna się na muzyce.

## Jak pracujemy
- Pisz do mnie po polsku i prosto. Teksty w aplikacji też po polsku.
- Jeden etap naraz. Po każdym ZATRZYMAJ SIĘ: co zrobione, krótka lista do sprawdzenia, czego nie dało się sprawdzić bez tabletu lub gitary, jaki model Claude Code do następnego etapu. Czekaj na moje "dalej".
- Nie wiesz - zapytaj. Nie zgaduj, szczególnie chwytów, nut i praw do piosenek.
- Nie dodawaj funkcji, o które nie prosiłem. Pomysły zapisuj w `docs/pomysly.md`.

## Co przeczytać najpierw
1. `docs/wiedza-gitara.md` - główne źródło faktów: technika, kolejność nauki, bicia, piosenki, błędy znalezione w ebooku.
2. `dane/akordy.json` - jedyne źródło chwytów. Dźwięki każdego chwytu sprawdzono obliczeniem. Nie dodawaj chwytu bez takiego samego testu.
3. `C:\Projekty\piano-app` - działająca aplikacja młodszej córki. **Tylko czytaj, niczego tam nie zmieniaj.** Zacznij od jej `CLAUDE.md`.
4. Ebooki w `docs/*.pdf` - zaglądaj do stron wskazanych w `docs/wiedza-gitara.md`, gdy piszesz dany rozdział.

## Prawa i prywatność (repozytorium będzie publiczne)
- **Ebooki nigdy nie trafiają do gita.** Jeden z nich ma na stronach znak kupującego. Przed pierwszym commitem sprawdź `git status` i `git check-ignore docs/*.pdf`.
- Z ebooków bierzesz wiedzę, nie treść: żadnych przepisanych zdań, skopiowanych rysunków ani układu stron. Wszystko piszesz i rysujesz od nowa.
- Nie zapisuj imienia dziecka, nazwiska, e-maila, haseł ani zdjęć. Commity podpisuj adresem noreply GitHuba, tak jak w piano-app.
- Obraz z internetu tylko z jasną licencją (CC0, CC BY, MIT), z wpisem w `docs/licencje.md` i na ekranie "O aplikacji".

## Technologia
Taka sama jak w piano-app: PWA, TypeScript + Vite, bez frameworka, testy w Vitest, `npm run check`, GitHub Pages przez GitHub Actions, praca offline.

Przenieś i dostosuj sprawdzone części: service worker (`sw-szablon.js`, wtyczka w `vite.config.ts`), blokadę wygaszania ekranu (`ekran.ts`), zegar i silnik odtwarzania (`silnik.ts`), pamięć z eksportem (`dane.ts`), strefę rodzica z zatwierdzaniem piosenek, walidator, `publikacja.yml`.

**Uwaga na wspólny adres:** obie aplikacje będą pod tym samym adresem github.io, więc dzielą pamięć przeglądarki. Tutaj wszystko musi mieć przedrostek `gitara-` (klucz danych, nazwa pamięci podręcznej, id w manifeście). Kasuj tylko własne stare wersje. Dodaj test, że nigdzie nie został klucz `piano-`.

- Ekran: tablet poziomo, 16:10. Sprawdzaj szerokość 1280 i 960 px.
- Bez kont, reklam, śledzenia, zewnętrznych czcionek i skryptów. Postęp tylko na tablecie.
- Dźwięk gitary: synteza szarpanej struny (Karplus-Strong) w Web Audio, bez plików z nagraniami. Uderzenie akordu = struny jedna po drugiej co kilkanaście milisekund, w dół od 6 do 1, w górę odwrotnie, z pominięciem strun `null`.
- Mikrofon tylko w stroiku i w "Struna po strunie". Dźwięk nie jest nagrywany ani wysyłany. Mikrofon wyłącza się po wyjściu z ekranu.

## Dla kogo
- Dziewięciolatka dobrze czyta. Zdania krótkie, ale normalne, bez zdrabniania i infantylnej grafiki. Styl: ładna, nowoczesna książka dla dzieci w wieku szkolnym.
- Jedna strona = jedna myśl: duży obrazek (co najmniej 60% ekranu), najwyżej 3 krótkie zdania, jedno zadanie do zrobienia na gitarze.
- Trudne słowo (np. próg, metrum) wyjaśnij przy pierwszym użyciu. Po dotknięciu słowa pokaż definicję z obrazkiem.
- Bez punktów karnych, rankingów i odliczania, które straszy. Postęp to zapełniający się spis treści i lista poznanych chwytów.
- Przyciski min. 56 px. Podczas grania ręce są zajęte, więc na ekranach ćwiczeń przyciski są duże i jest ich mało.

## NAJWAŻNIEJSZE: diagramy chwytów

**Decyzja po Etapie 1 (28.12.2026): w aplikacji nie ma obrazów dłoni.** Obrazy z modelu 3D wyglądały nienaturalnie i wprowadzały w błąd. Nie wracaj do nich i nie rysuj dłoni w SVG. Chwyty pokazują tylko diagramy.

Palce mają stały kolor i numer w całej aplikacji: 1 niebieski, 2 zielony, 3 pomarańczowy, 4 fioletowy. Numer jest zawsze widoczny, nigdy sam kolor.

### Karta chwytu
Każdy chwyt ma ten sam układ:
1. **Duży diagram** jak w śpiewnikach: progi poziomo, siodełko u góry, struna 6 po lewej, x i kółka nad strunami, numery palców w kropkach. Rysuje go `src/diagram.ts` z `dane/akordy.json`.
2. **Palec po palcu**: kolejne diagramy, na każdym dochodzi jeden palec, z podpisem typu "Palec 2: struna 4, próg 2".
3. **Posłuchaj**: cały akord oraz struna po strunie, z podświetleniem struny na diagramie.
4. **Zobacz, czy dobrze**: co najwyżej 3 krótkie wskazówki do tego chwytu, słowami, np. "Struna 1 ma brzmieć pusta. Jeśli jest głucha, dotyka jej palec 1".

Osobna strona podręcznika uczy czytać diagram: gryf gitary obraca się do pionu, główka jest u góry, a w miejscach palców pojawiają się kropki.

Ułożenie dłoni (łuk palca, kciuk za gryfem, prawa ręka) wyjaśniaj krótkim tekstem i próbą na gitarze ("Dotknij kciukiem tyłu gryfu"), a tam, gdzie się da, prostym schematem bez dłoni: miejsce nacisku między progami, kierunek uderzenia przez struny. Postawę (siedzenie z gitarą) pokaż prostą, płaską ilustracją SVG: z przodu i z boku. Jeśli przy numerach palców potrzebny jest obrazek dłoni, znajdź gotowy z jasną licencją i pokaż mi go przed użyciem.

## Spis treści podręcznika
Rozdział to 5-9 stron i jedno krótkie ćwiczenie na koniec. Rozdziały otwierają się po kolei, a rodzic może odblokować dowolny.

| Nr | Rozdział | Co umie po nim |
|---|---|---|
| 1 | Poznaj swoją gitarę | części gitary, struny 1-6, progi |
| 2 | Siadamy do grania | postawa, gdzie są ręce, numery palców |
| 3 | Stroimy | nastroić gitarę z pomocą stroika |
| 4 | Pierwsze dźwięki | szarpać puste struny kciukiem w równym pulsie |
| 5 | Lewa ręka naciska | czysty dźwięk: miejsce przy progu, łuk palca, kciuk |
| 6 | Pierwsza melodia | c d e f g na strunach 1 i 2, "Wlazł kotek" |
| 7 | Małe akordy | e, C, G, G7, a na trzech strunach |
| 8 | Pierwsza piosenka z akordami | śpiewanie i jedno uderzenie na takt |
| 9 | Duże akordy: e, E, a | trzy chwyty o podobnym kształcie |
| 10 | C i G | dwa najważniejsze chwyty do piosenek |
| 11 | Zmieniamy akordy | palce, które zostają, i palce, które wędrują |
| 12 | Ręka jak wycieraczka | uderzenia w dół i w górę, bicia 3-5 |
| 13 | Na trzy: walc | metrum 3/4 |
| 14 | D, d i A | nowe piosenki |
| 15 | F bez strachu | Fmaj7, potem łatwe F |
| 16 | Prawdziwe bicie | bicie 6, przedtakt, tłumienie |
| 17 | Gra palcami | p-i-m-a, akord rozłożony, kołysanka |
| 18 | Mój koncert | trzy wybrane piosenki od początku do końca |

## Ekrany
1. **Spis treści** - ekran startowy z dużym "Czytaj dalej". Obok wejścia: Chwyty, Piosenki, Stroik.
2. **Strona podręcznika** - obrazek i tekst, dalej i wstecz, na dole zadanie "Spróbuj teraz" z przyciskiem "Już umiem".
3. **Chwyty** - wszystkie karty. Poznane w kolorze, następne w szarości, ale można je obejrzeć.
4. **Zmiana chwytów** - dwa diagramy obok siebie. Pokazują, które palce zostają, a które się przesuwają (strzałki). Równy puls, zmiana co 4, potem co 2 uderzenia. Opcja "ile zmian w minutę", porównanie tylko z własnym poprzednim wynikiem.
5. **Bicie** - strzałki przesuwają się w rytmie, znacznik ręki rusza się dalej także wtedy, gdy nie ma uderzenia. Liczenie "raz i dwa i". Tempo od 40.
6. **Piosenka** - tekst sylabami, nad nim akordy, pod nim strzałki bicia, u góry mały diagram bieżącego i **następnego** chwytu. Naliczanie przed startem. Pauza, cofnij o takt, zapętl fragment, tempo 50, 75 i 100%. Osobno włączane: melodia, gitara, metronom. Bicie można uprościć do "raz na takt". Melodie (bez akordów) pokazuje na gryfie z numerem palca i w prostej tabulaturze.
7. **Stroik** - wybór struny, wielka wskazówka, słowa "za nisko, kręć, żeby podnieść", "za wysoko, poluzuj", "dobrze". Pokazuje, który klucz kręcić. Jeśli dźwięk jest ponad 3 półtony od celu: "Zawołaj tatę", bo zbyt mocno naciągnięta struna może pęknąć. Obok dźwięk wzorcowy do strojenia na słuch.
8. **Struna po strunie** (Etap 6) - aplikacja prosi o zagranie kolejnych strun chwytu i mówi, która zabrzmiała czysto.
9. **Strefa rodzica** (przytrzymanie 3 s) - jak w piano-app: zatwierdzanie piosenek, odblokowanie rozdziałów, import i eksport, ustawienia, test mikrofonu i ekranu.

### Uczciwość aplikacji
Mikrofon dobrze rozpoznaje **jedną strunę naraz**. Nie udawaj, że aplikacja ocenia cały akord, rytm lub ułożenie dłoni. W stroiku użyj metody w dziedzinie czasu (np. biblioteka `pitchy`), nie samego FFT, bo na niskich strunach FFT jest za mało dokładne. Wyłącz `echoCancellation`, `noiseSuppression` i `autoGainControl`, sprawdź przez `getSettings()`, co tablet naprawdę zastosował, i nie używaj ograniczeń `exact`. Podczas nasłuchu aplikacja sama nie gra.

## Piosenki
- Jeden plik `piosenki/<id>.json`. Dodanie pliku nie wymaga zmian w kodzie.
- Pola: `wersjaFormatu`, `id`, `tytul`, `poziom` 1-5, `rodzaj` (melodia | akordy), `zrodlo`, `prawa` (kto napisał słowa i muzykę, kiedy zmarł albo "tradycyjna", link), `zrodlaNut`, `status`, `metrum`, `tempo`, `przedtakt`, `tonacja`, `akordy` (start, czas, id chwytu), `melodia` (start, czas, midi, struna, prog, palec), `tekst` (start, sylaba, nowaLinia), `bicie`.
- Czas w ćwierćnutach. Walidator sprawdza: długości taktów, istnienie chwytów, zgodność midi ze struną i progiem, sylaby w kolejności, palce 1-4.
- Najpierw sprawdź `piano-app/songs`: melodie ze statusem "zatwierdzona" są już sprawdzone. Przelicz: `midi = klawisz + 47`. Wybierz oktawę i położenie wygodne na gitarze. Akordy i tekst wymagają własnego źródła i osobnego zatwierdzenia.
- Akordy, metrum i tekst z ebooka [A] potwierdź w drugim, niezależnym źródle. Bez źródła nie dodawaj, tylko powiedz.
- W repozytorium tylko utwory tradycyjne albo takie, których autor słów i kompozytor zmarli ponad 70 lat temu. Sprawdź każdy osobno. Tekst też jest chroniony, nie tylko melodia.
- Chronione piosenki do domowego użytku: `piosenki-prywatne/` (poza gitem), na tablet przez import w strefie rodzica.
- Nowa piosenka ma status "do-sprawdzenia" i córka jej nie widzi, dopóki jej nie odsłucham i nie zatwierdzę.
- Poziomy: 1 melodia na 1-2 strunach; 2 małe akordy, najwyżej 2 chwyty; 3 duże akordy, 2-3 chwyty bez F; 4 cztery chwyty lub F; 5 gra palcami.

## Etapy

### Etap 0 - plan (bez kodu aplikacji)
- Przeczytaj materiały i sprawdź narzędzia.
- Przeczytaj ustalenia z końca tego pliku i zadaj dwa pytania, które tam zostały.
- Utwórz `CLAUDE.md` z zasadami i stanem prac, na wzór piano-app.
- Załóż lokalne repozytorium i upewnij się, że ebooki są ignorowane.
- Pokaż krótki plan i wypisz, co przenosisz z piano-app.

### Etap 1 - diagramy (zrobiony)
- Próba z obrazami dłoni została odrzucona. Powstały diagramy wszystkich chwytów, testy i lokalna strona-galeria (`npm run galeria`).

### Etap 2 - podręcznik na tablecie
- Spis treści, strona podręcznika, karta chwytu, rozdziały 1-3, stroik, strefa rodzica.
- PWA, praca offline, publikacja. Przed utworzeniem repozytorium na GitHubie podaj konto i nazwę i poczekaj na zgodę.

### Etap 3 - pierwsze granie
- Rozdziały 4-8, ekran Piosenka, ekran Bicie (bicia 1-3), diagramy małych akordów.
- 3 melodie i 4 piosenki na małe akordy C i G. **Od tego etapu córka może się uczyć.**

### Etap 4 - duże akordy
- Rozdziały 9-13, karty wszystkich potrzebnych chwytów, Zmiana chwytów, bicia 4-5 i 3/4.
- Co najmniej 6 piosenek na poziomie 3.

### Etap 5 - dalsza część podręcznika
- Rozdziały 14-18, bicie 6, gra palcami, 8 kolejnych piosenek, w tym kolędy na bazie melodii z piano-app.

### Etap 6 - Struna po strunie (opcjonalnie)
- Najpierw mała próba na tablecie z prawdziwą gitarą. Jeśli myli się częściej niż raz na dziesięć strun, powiedz mi i nie wprowadzaj.

**Modele:** Opus do etapów 0, 1, 3, 4 i 6. Sonnet wystarczy do etapów 2 i 5.

## Etap jest gotowy, gdy
- `npm run check` przechodzi (typy, testy, walidacja piosenek i chwytów, build).
- Każdy nowy ekran i obraz obejrzany przy 1280 i 960 px. Nic nie jest ucięte, a tekst nie zasłania diagramu.
- Diagram, opis i dźwięk chwytu mówią to samo, bo wszystkie powstają z `dane/akordy.json`.
- `CLAUDE.md` zaktualizowany, zmiany w commicie z krótkim polskim opisem.

## Sprzęt i ustalenia (odpowiedzi Wiktora, 28.12.2026)
1. Gitara: klasyczna Startone CG-851 7/8. Korpus lipa, gryf nato, podstrunnica z barwionego klonu.
2. Wymiary: menzura 630 mm, szerokość siodełka 48 mm, długość całkowita 965 mm.
3. Córka jest praworęczna. Wersji dla leworęcznych nie rób.
4. Tablet: Xiaomi Redmi Pad SE, 11 cali, 1920x1200, Android, Chrome.
5. Repozytorium może być publiczne.
6. W domu nikt nie gra na gitarze, więc nikt nie wychwyci złego chwytu. Dlatego każdy chwyt pokazywany córce porównaj z co najmniej dwoma niezależnymi źródłami (struny, progi, numery palców) i podaj mi linki.

7. Próba łokcia wypadła dobrze: łokieć zostaje swobodnie zgięty, więc rozmiar gitary pasuje. Rodzic sprawdził też na gitarze, że palce da się ułożyć w chwytach z Etapu 1.

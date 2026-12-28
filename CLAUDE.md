# Ilustrowany podręcznik gry na gitarze

PWA na tablet dla dziewięciolatki, która zaczyna od zera. Pełna specyfikacja: `PROMPT.md` (przed każdym etapem przeczytaj jego opis i opisy ekranów, których dotyczy). Fakty o gitarze: `docs/wiedza-gitara.md`. Chwyty: tylko `dane/akordy.json`.

## Stan prac
- Etapy 0-3 zrobione. Następny: Etap 4 (duże akordy), model Opus. Czekaj na "dalej".
- Opublikowane za zgodą rodzica: https://wiktor-keyflow.github.io/gitara-app/ (publiczne repozytorium `wiktor-keyflow/gitara-app`). Każdy push na `main` sam publikuje nową wersję, jeśli `npm run check` przejdzie.
- **Obrazy dłoni odrzucone przez rodzica: w aplikacji są tylko diagramy.** Nie wracaj do modelu 3D i nie rysuj dłoni (stary generator: commit 9d563e6).
- Kod: `src/main.ts` (przejścia), `ekran-*.ts`, `rozdzialy.ts` (treść stron i przyciski `Akcja`), `slownik.ts` (zapis w tekście: {wyświetlane|hasło}), `obrazki.ts`, `diagram.ts`, `pas.ts` (tekst z akordami, tabulatura, gryf), `dzwiek.ts` (Karplus-Strong), `stroik.ts`, `mikrofon.ts`, `dane.ts` (klucz `gitara-dane`), `porady.ts`.
- Granie: `piosenka.ts` (format), `spis-piosenek.ts`, `bicia.ts` (bicia 1-3), `silnik.ts` (czas, pętla, naliczanie), `planista.ts` (dokładne chwile dźwięków), `walidator.ts`. Są 3 melodie i 4 utwory na małe C i G, źródła i różnice: `docs/piosenki.md`.
- Zatwierdzenie piosenki zapisuje się na tablecie razem ze skrótem treści: zmiana nut, akordów lub tekstu w pliku wymaga ponownego zatwierdzenia.
- Rozdział z pustą listą stron (9-18) pokazuje się jako "wkrótce". Jeszcze nie ma: wgrywania piosenek prywatnych z pliku, ekranu Zmiana chwytów, bić 4-6 i bicia na 3/4 na ekranie Bicie.
- `npm run dev` (podgląd), `npm run check` (typy, piosenki, testy, build), `npm run piosenki`, `npm run galeria`, `npm run ikony`. Ekrany oglądaj przez playwright-core i zainstalowany Chrome.
- Wszystkie 21 chwytów porównane z niezależnymi źródłami (`docs/porownanie-chwytow.md`).
- Sprawdzone przez rodzica na tablecie (Etap 2): uruchamianie, stroik z prawdziwą gitarą, dźwięk, zrozumiałość dotychczas przeczytanych stron. Niepotwierdzone: tryb samolotowy i wygaszanie ekranu.
- Poziomo rysowany gryf w tabulaturze i melodiach: główka po lewej, struna 6 u dołu. Gitara w ilustracjach (widok od przodu): główka po prawej, struna 6 u góry.
- Po każdym etapie zaktualizuj tę sekcję.

## Jak pracujemy
- Pisz po polsku i prosto: rozmówca nie jest programistą i nie zna się na muzyce. Teksty w aplikacji też po polsku.
- Jeden etap naraz. Po etapie ZATRZYMAJ SIĘ: co zrobione, krótka lista do sprawdzenia, czego nie dało się sprawdzić bez tabletu lub gitary, jaki model do następnego etapu. Czekaj na "dalej".
- Nie wiesz - zapytaj. Nie zgaduj, szczególnie chwytów, nut i praw do piosenek.
- W domu nikt nie gra na gitarze, więc nikt nie wychwyci złego chwytu. Każdy nowy chwyt porównaj z co najmniej dwoma niezależnymi źródłami i podaj linki.
- Nie dodawaj funkcji, o które nie proszono. Pomysły zapisuj w `docs/pomysly.md`.
- `C:\Projekty\piano-app` tylko czytaj, niczego tam nie zmieniaj.

## Prawa i prywatność (repozytorium będzie publiczne)
- Ebooki (`docs/*.pdf`) nigdy nie trafiają do gita. Przed commitem sprawdź `git status` i `git check-ignore docs/*.pdf`.
- Z ebooków bierzesz wiedzę, nie treść: żadnych przepisanych zdań, rysunków ani układu stron.
- Nigdy nie zapisuj: imienia dziecka, nazwiska, adresu e-mail, haseł, zdjęć.
- Commity podpisuj adresem noreply GitHuba ustawionym w tym repozytorium (globalny adres w gicie jest prywatny).
- Obraz lub model z internetu tylko z jasną licencją (CC0, CC BY, MIT), z wpisem w `docs/licencje.md` i na ekranie "O aplikacji".
- `INSTRUKCJA.md`, `piosenki-prywatne/` i `szkice/` zostają tylko na komputerze.

## Technologia
- TypeScript + Vite, bez frameworka, testy w Vitest, jak najmniej bibliotek. PWA offline, GitHub Pages przez GitHub Actions.
- `npm run check`: typy, walidacja piosenek, testy (chwyty, diagramy, stroik, treść, silnik), build.
- Ten sam adres github.io co piano-app, więc wspólna pamięć przeglądarki: klucz danych, nazwa pamięci podręcznej i id w manifeście mają przedrostek `gitara-`. Kasuj tylko własne stare wersje. Test pilnuje, że nigdzie nie został klucz `piano-`.
- Bez kont, reklam, śledzenia, zewnętrznych czcionek i skryptów. Postęp tylko na tablecie.
- Dźwięk: synteza Karplus-Strong. Czas licz z zegara AudioContext, nie z setInterval.
- Mikrofon tylko w stroiku i w "Struna po strunie". Aplikacja nie udaje, że ocenia cały akord, rytm lub ułożenie dłoni.
- Tablet: Redmi Pad SE, 1920x1200, Chrome. Ekran poziomo, 16:10; sprawdzaj 1280 i 960 px.

## Zasady dla dziecka
- Jedna strona = jedna myśl: obrazek co najmniej 60% ekranu, najwyżej 3 krótkie zdania, jedno zadanie.
- Zdania krótkie, ale normalne, bez zdrabniania. Trudne słowo wyjaśnij przy pierwszym użyciu.
- Bez punktów karnych, rankingów i odliczania, które straszy. Przyciski min. 56 px.

## Chwyty
- Diagram, opis i dźwięk powstają z `dane/akordy.json`. Nowy chwyt tylko z testem obliczającym dźwięki.
- Tablice: od struny 6 do 1. null = nie graj, 0 = pusta. Strój MIDI: 40 45 50 55 59 64.
- Kolory palców: 1 niebieski, 2 zielony, 3 pomarańczowy, 4 fioletowy (`KOLORY_PALCOW`); numer zawsze widoczny.
- Gitara: klasyczna 7/8, menzura 630 mm, siodełko 48 mm, dziewczynka praworęczna.

## Piosenki
- Jeden plik `piosenki/<id>.json`; dodanie pliku nie może wymagać zmian w kodzie. Format i poziomy: `PROMPT.md`. Czas w ćwierćnutach.
- Melodie zatwierdzone w piano-app można przenieść (`midi = klawisz + 47`). Akordy i tekst wymagają własnego źródła i osobnego zatwierdzenia.
- Akordy, metrum i tekst z ebooka potwierdź w drugim, niezależnym źródle. Bez źródła nie dodawaj, tylko powiedz.
- W repozytorium tylko utwory tradycyjne albo takie, których autor słów i kompozytor zmarli ponad 70 lat temu.
- Nowa piosenka ma status "do-sprawdzenia" i dziecko jej nie widzi. Zatwierdza tylko rodzic.

## Etap jest gotowy, gdy
- `npm run check` przechodzi.
- Każdy nowy ekran i obraz obejrzany przy 1280 i 960 px; nic nie jest ucięte, tekst nie zasłania diagramu.
- `CLAUDE.md` zaktualizowany, zmiany w commicie z krótkim polskim opisem.

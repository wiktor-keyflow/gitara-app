# Ilustrowany podręcznik gry na gitarze

PWA na tablet dla dziewięciolatki, która zaczyna od zera. Pełna specyfikacja: `PROMPT.md` (przed każdym etapem przeczytaj jego opis i opisy ekranów, których dotyczy). Fakty o gitarze: `docs/wiedza-gitara.md`. Chwyty: tylko `dane/akordy.json`.

## Stan prac
- Etapy 0 i 1 zrobione. Następny: Etap 2 (podręcznik na tablecie), model Sonnet. Czekaj na "dalej".
- **Obrazy dłoni odrzucone przez rodzica: w aplikacji są tylko diagramy.** Nie wracaj do modelu 3D i nie rysuj dłoni. Stary generator jest w historii gita (commit 9d563e6).
- Kod: `src/akordy.ts` (dane i kroki "palec po palcu"), `src/diagram.ts` (rysunek SVG, opcja `ile` pokazuje pierwsze palce), `scripts/galeria.ts`. `npm run galeria` tworzy `galeria.html` ze wszystkimi chwytami.
- Dźwięki, palce i diagramy wszystkich 21 chwytów sprawdza test. Ze źródłami zewnętrznymi porównano dotąd małe C, e, C i G (`docs/porownanie-chwytow.md`); pozostałe porównaj, zanim zobaczy je dziecko.
- Próba łokcia wypadła dobrze, rozmiar gitary pasuje.
- Repozytorium jest tylko lokalne. Przed utworzeniem go na GitHubie podaj konto i nazwę i poczekaj na zgodę.
- Poziomo rysowany gryf (tabulatura, melodie): główka po lewej, struna 6 u dołu, struna 1 u góry. Obrót o 90 stopni w prawo daje diagram.
- playwright-core i zainstalowany Chrome służą do oglądania ekranów przy 1280 i 960 px.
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
- `npm run check`: teraz typy i testy (w tym chwyty i diagramy). Od Etapu 2 dołóż build, od Etapu 3 walidację piosenek.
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

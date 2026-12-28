# Ilustrowany podręcznik gry na gitarze

PWA na tablet dla dziewięciolatki, która zaczyna od zera. Pełna specyfikacja: `PROMPT.md` (przed każdym etapem przeczytaj jego opis i opisy ekranów, których dotyczy). Fakty o gitarze: `docs/wiedza-gitara.md`. Chwyty: tylko `dane/akordy.json`.

## Stan prac
- Etap 0 zrobiony. Etap 1 (dłonie): obrazy gotowe, **czekają na akceptację rodzica**. Bez niej nie zaczynaj Etapu 2.
- Generator: `generator/wymiary.ts` (gitara, długość dłoni), `dlon.ts` (model i stawy), `chwyt.ts` (dopasowanie palców), `prawa.ts` (kciuk w dół), `scena.js` i `obrazy.ts` (render), `galeria.ts`, `poprawki.json` (ręczne poprawki chwytów).
- Polecenia: `npm run uloz -- C --dlon=140` (czy dłoń sięga), `npm run obrazy` (wszystko) lub `npm run obrazy -- C G` albo `-- prawa`, `npm run galeria`, potem otwórz `galeria.html`. Nowy chwyt dopisz do `WZORY` w `uloz.ts`.
- Porównanie ze zdjęciami i jego luki: `docs/porownanie-chwytow.md`.
- W widoku "Moimi oczami" uderzenie w dół idzie na ekranie do góry (podłoga jest u góry obrazu). Pamiętaj o tym przy strzałkach bicia.
- Repozytorium jest tylko lokalne. Przed utworzeniem go na GitHubie podaj konto i nazwę i poczekaj na zgodę.
- Po każdym etapie zaktualizuj tę sekcję.

### Czeka na odpowiedź rodzica
1. Wynik próby łokcia.
2. Długość dłoni córki od nadgarstka do czubka palca środkowego, w mm. Do tego czasu generator używa założenia 150 mm; po pomiarze zmień parametr i przelicz obrazy.

### Ustalone
- Widok "Moimi oczami": główka po lewej, struna 6 u dołu, struna 1 u góry (zgoda rodzica, `PROMPT.md` poprawiony). Obrót o 90 stopni w prawo daje diagram ze struną 6 po lewej.

### Sprawdzone w Etapie 0
- Wszystkie 21 chwytów: midi, nazwy dźwięków, palce i skład akordu zgadzają się w niezależnym obliczeniu. `G-maly` i `G7-maly` nie mają kwinty (D), a `C7` nie ma G. To normalne uproszczenia, nie błędy.
- Model dłoni `@webxr-input-profiles/assets` 1.0.20: licencja MIT, 25 stawów, od nadgarstka do czubka palca środkowego 178 mm (przed przeskalowaniem). Siatka jest prosta (2314 trójkątów) i nie ma paznokci, więc może wymagać wygładzenia.
- Render działa: three + playwright-core + zainstalowany Chrome bez okna, zapis do WebP. Blendera i Pythona nie ma i nie są potrzebne.
- `F-latwe` ma palec 1 na dwóch strunach naraz: test "opuszka na strunie" musi to uwzględnić.

## Jak pracujemy
- Pisz po polsku i prosto: rozmówca nie jest programistą i nie zna się na muzyce. Teksty w aplikacji też po polsku.
- Jeden etap naraz. Po etapie ZATRZYMAJ SIĘ: co zrobione, krótka lista do sprawdzenia, czego nie dało się sprawdzić bez tabletu lub gitary, jaki model do następnego etapu. Czekaj na "dalej".
- Nie wiesz - zapytaj. Nie zgaduj, szczególnie chwytów, nut i praw do piosenek.
- W domu nikt nie gra na gitarze, więc nikt nie wychwyci złego chwytu. Każdy nowy chwyt porównaj z co najmniej dwoma niezależnymi zdjęciami lub filmami i podaj linki.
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
- `npm run check`: teraz typy i testy (w tym chwyty i dłonie). Od Etapu 2 dołóż build, od Etapu 3 walidację piosenek.
- Ten sam adres github.io co piano-app, więc wspólna pamięć przeglądarki: klucz danych, nazwa pamięci podręcznej i id w manifeście mają przedrostek `gitara-`. Kasuj tylko własne stare wersje. Test pilnuje, że nigdzie nie został klucz `piano-`.
- Bez kont, reklam, śledzenia, zewnętrznych czcionek i skryptów. Postęp tylko na tablecie.
- Dźwięk: synteza Karplus-Strong. Czas licz z zegara AudioContext, nie z setInterval.
- Mikrofon tylko w stroiku i w "Struna po strunie". Aplikacja nie udaje, że ocenia cały akord, rytm lub ułożenie dłoni.
- Tablet: Redmi Pad SE, 1920x1200, Chrome. Ekran poziomo, 16:10; sprawdzaj 1280 i 960 px.

## Zasady dla dziecka
- Jedna strona = jedna myśl: obrazek co najmniej 60% ekranu, najwyżej 3 krótkie zdania, jedno zadanie.
- Zdania krótkie, ale normalne, bez zdrabniania. Trudne słowo wyjaśnij przy pierwszym użyciu.
- Bez punktów karnych, rankingów i odliczania, które straszy. Przyciski min. 56 px.

## Chwyty i dłonie
- Diagram, obraz dłoni, opis i dźwięk powstają z `dane/akordy.json`. Nowy chwyt tylko z testem obliczającym dźwięki.
- Tablice: od struny 6 do 1. null = nie graj, 0 = pusta. Strój MIDI: 40 45 50 55 59 64.
- Kolory palców: 1 niebieski, 2 zielony, 3 pomarańczowy, 4 fioletowy; numer zawsze widoczny.
- Gitara: klasyczna 7/8, menzura 630 mm, siodełko 48 mm, dziewczynka praworęczna.
- Dłoni nie rysuj ręcznie. Obrazy powstają z modelu 3D na komputerze i trafiają do repozytorium jako WebP; w aplikacji nie ma silnika 3D. Każdy obraz obejrzyj sam.
- Jeśli dłoń dziecka nie sięga naturalnie, nie naciągaj palców: powiedz, który to chwyt, i zaproponuj łatwiejszy.
- Bez akceptacji wyglądu dłoni przez rodzica nie buduj reszty aplikacji.

## Piosenki
- Jeden plik `piosenki/<id>.json`; dodanie pliku nie może wymagać zmian w kodzie. Format i poziomy: `PROMPT.md`. Czas w ćwierćnutach.
- Melodie zatwierdzone w piano-app można przenieść (`midi = klawisz + 47`). Akordy i tekst wymagają własnego źródła i osobnego zatwierdzenia.
- Akordy, metrum i tekst z ebooka potwierdź w drugim, niezależnym źródle. Bez źródła nie dodawaj, tylko powiedz.
- W repozytorium tylko utwory tradycyjne albo takie, których autor słów i kompozytor zmarli ponad 70 lat temu.
- Nowa piosenka ma status "do-sprawdzenia" i dziecko jej nie widzi. Zatwierdza tylko rodzic.

## Etap jest gotowy, gdy
- `npm run check` przechodzi.
- Każdy nowy ekran i obraz obejrzany przy 1280 i 960 px; nic nie jest ucięte, tekst nie zasłania palców.
- `CLAUDE.md` zaktualizowany, zmiany w commicie z krótkim polskim opisem.

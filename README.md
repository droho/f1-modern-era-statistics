# F1 Records Lab v1.11.2

Statyczny eksplorator rekordów kierowców F1 1950–2026. Domyślnie Modern Era (1970–2026); selektor All Time (1950–2026) i zakres własny. Bez serwera, API, logowania, zewnętrznych bibliotek i automatycznych aktualizacji. Otwórz `index.html` bezpośrednio lub opublikuj cały katalog na GitHub Pages (Settings → Pages → Deploy from a branch → main / root).

Źródło: [F1DB v2026.23.0](https://github.com/f1db/f1db/releases/tag/v2026.23.0), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Przetworzone dane: agregaty kierowca–sezon i chronologiczne zdarzenia kierowca–GP. `data.json` jest wersją maszynową, `data.js` identycznym zbiorem dla przeglądarki. Baza SQLite nie jest publikowana. Odtworzenie: `python build_data.py ścieżka/do/f1db.db`. Skrypt jest przypisany do snapshotu 1950–2026; sprawdza agregaty sześciu kategorii w bazie względem danych wyścigowych.

## Metodologia

- Klasyczna: osiągnięcia w wybranych latach; All Time obejmuje Indianapolis 500 (1950–1960), historycznie zaliczane do mistrzostw. Wyniki sprzed wybranego okresu są pomijane, bez wyjątku dla kierowców z przełomu epok.
- Normalizacja sezonów: suma osiągnięć w sezonie × GP referencyjne / liczba rozegranych rund sezonu. Nie uzupełniamy brakujących startów.
- Równoważna kariera: osiągnięcia / starty × N. Minimum grupy odniesienia niezależne od filtra rankingu. Średnia i mediana liczone dla grupy odniesienia, nie zależą od kategorii i wyszukiwania. Można wybrać wszystkich kierowców ze startem, średnią pary lub ręczne N. Ekstrapolacja, nie prognoza; bez łączenia z korektą sezonów.
- Pierwsze N startów: faktyczny dorobek od pierwszego weekendu w wybranym zakresie aż do N-tego startu włącznie; kierowcy z mniejszą liczbą startów nie są klasyfikowani. Wliczamy także pole position z weekendów bez startu, jeżeli miały miejsce przed N-tym startem. Kolumny klasyczne i liczba startów obejmują cały wybrany okres, skuteczność w tym trybie wyłącznie pierwsze N startów. Sortowanie nie zmienia metody.
- Współdzielone samochody: pełne osiągnięcie dla każdego sklasyfikowanego kierowcy; najlepsze klasyfikowane miejsce na GP, bez podwójnego liczenia jednej osoby. Punkty jednolite 25–18–15–12–10–8–6–4–2–1, bez sprintów, bonusów, redukcji i dzielenia za współdzielone samochody. Nie są to oficjalne punkty mistrzostw.
- Remisy wspólne, zaokrąglanie dopiero do prezentacji. Na start = osiągnięcia/start × 100% (punkty: punkty/start); pole position możliwe także bez startu. Ranking pomija wynik zerowy w wybranej metodzie; średnia obejmuje również kierowców bez osiągnięć w danej kategorii. Zmiana pozycji odnosi się do klasycznego rankingu tej samej grupy.
- Pole position, Grand Slamy i najszybsze okrążenia zgodnie z F1DB; pełna historyczna weryfikacja niezależna nie została wykonana.

## v1.2

77 sezonów, 1172 rundy, 794 kierowców z co najmniej jednym startem. Modern Era: 57 sezonów, 988 rund, 394 kierowców. Zachowane wszystkie sumy dziesięciu metryk z v1.1 dla Modern Era. Szerszy widok, większa typografia, przyklejony nagłówek przewijanej tabeli, osobne pola metody i sortowania, dokładność skuteczności do dwóch miejsc, lokalne zapamiętywanie filtrów (jeżeli przeglądarka zezwala), reset, skróty minimum, TOP 10/30/50/wszyscy, niezależne minimum grupy odniesienia. Eksport CSV obejmuje wszystkie wyniki zgodne z wyszukiwaniem, nie tylko widoczne wiersze.

Niezależna strona statystyczna, bez powiązania z Formula One Management.

## v1.3

Zmiana wyłącznie wizualna: favicon, ikona mobilna i dekoracyjna ilustracja hero wygenerowane dla projektu, bez oficjalnych znaków F1. Pliki graficzne zoptymalizowane do PNG i WebP. Wykres na ilustracji ma charakter symboliczny, nie przedstawia danych. Dane, metody obliczeń i zapamiętywanie filtrów bez zmian.

## v1.4

Nazwa wyświetlana F1 Records Lab, adres repozytorium pozostaje bez zmian. Większa grafika nagłówka z maską gradientową, ikony statystyk, normalne przewijanie strony i przyklejony nagłówek tabeli na szerokich ekranach. Na węższych ekranach pozostaje przewijanie poziome tabeli, bez osobnego przewijania pionowego; nagłówek nie jest przyklejony pionowo. Wyróżnienie miejsc 1–3 uwzględnia rzeczywistą pozycję w rankingu (także po wyszukaniu i przy remisach). Dane i obliczenia bez zmian; JavaScript zmieniony tylko w celu oznaczenia pozycji w DOM.

## v1.5

Krótkie podpowiedzi przy filtrach, kontekstowe przykłady wybranej metody, rozwijany przewodnik po wszystkich opcjach, kategoriach i kolumnach. Objaśnienia aktualizują się po zmianie filtrów, bez ingerencji w silnik i dane.

## v1.6

Kompaktowa pomoc na żądanie: ikony informacyjne przy filtrach i kolumnach (najechanie, fokus, kliknięcie lub dotyk), przycisk Pomoc otwierający pełny przewodnik wraz z dynamicznymi przykładami, krótkie podsumowanie metody pod filtrami. Stan przewodnika zapamiętywany lokalnie, jeśli przeglądarka na to pozwala. Bez zmian w danych i silniku obliczeniowym.

## v1.7

Dwie niezależne zakładki: Mistrzostwa (oficjalna klasyfikacja końcowa, tytuły, wicemistrzostwa, TOP 3/5, serie, średnia pozycji, skuteczność, wspólna liczba sezonów i pierwsze N sezonów) oraz Tory (78 obiektów, 10 kategorii, skuteczność i równoważne starty, wszechstronność, porównanie pary oraz lista torów kierowcy z zerowymi wynikami). Sezon kariery oznacza co najmniej 1 GP rozpoczęte, opcjonalny próg procentowego udziału dotyczy wszystkich statystyk mistrzostw. Średnia miejsca tylko z klasyfikowanych sezonów. Serie tytułów w kolejnych latach; serie zwycięstw na torze w kolejnych rundach tego obiektu. Identyfikator toru według F1DB niezależnie od konfiguracji i nazwy GP; typ toru według rundy. Zakładki mają osobny zakres lat inicjowany z głównego rankingu; oryginalny silnik i pliki danych pozostają bez zmian. `python build_extra.py ścieżka/do/f1db.db` generuje `extra-data.js` z tego samego snapshotu, z kontrolą SHA-256, zgodności rekordów wyścigowych i tytułów. Oficjalna klasyfikacja mistrzostw zawiera historyczne zasady punktacji, w tym sprinty; nie przeliczamy tytułów według punktów jednolitych.

W rankingu odsetka torów ze zwycięstwem dodatkowe minimum odwiedzonych obiektów (domyślnie 5, konfigurowalne) ogranicza wpływ bardzo małej próby.

## v1.8

Sortowanie kliknięciem nagłówków liczbowych w Rankingach, Mistrzostwach i Torach; drugie kliknięcie odwraca kolejność, aktywny nagłówek ma strzałkę i aria-sort. Filtr sortowania jest synchronizowany; brakujące wartości pozostają na końcu. Po odwróceniu kolejności pozycje nadal oznaczają miejsce w rankingu od najlepszego wyniku dla danej kolumny. CSV zapisuje kierunek sortowania. Ikony pomocy nie uruchamiają sortowania. Dane i wzory bez zmian.

## v1.9

Profile 78 torów, 160 historycznych konfiguracji z przypisaniami do 1172 GP. W zakładce Tory wybór obiektu pokazuje kartę i rekord zwycięstw w wybranym okresie (niezależnie od wyszukiwania, metody i minimum startów). Domyślna nitka jest ostatnią używaną w wybranym okresie, a gdy tor nie gościł wtedy GP, ostatnią historyczną. Selektor konfiguracji zmienia wyłącznie ilustrację; ranking nadal obejmuje cały obiekt. Miniatury w widoku torów kierowcy przedstawiają ostatnią konfigurację, na której wystartował w wybranym okresie. Długość i liczba zakrętów odpowiadają ostatniemu GP na danej nitce w bazie.

SVG: Jules Roy / F1DB, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [źródło przypięte do v2026.23.0](https://github.com/f1db/f1db/tree/v2026.23.0/src/assets/circuits/white-outline). Oryginalne białe kontury, bez modyfikacji plików. `build_circuits.py` odtwarza metadane; opcjonalne `--fetch-svg` pobiera jednorazowo wszystkie oryginały. Strona korzysta tylko z lokalnych plików, bez zewnętrznych żądań.

## v1.10

Lista torów i typów torów automatycznie ograniczona do rozegranych rund w wybranych sezonach (włącznie z granicami). Wybór pozostaje, jeśli nadal jest dostępny; w przeciwnym razie wraca do wszystkich torów, również w stanie silnika obliczeniowego. Liczba obiektów w opcji „Wszystkie tory” odnosi się do wybranego okresu, niezależnie od kierowców i pozostałych filtrów. Historyczny selektor nitek nadal pozwala oglądać wszystkie konfiguracje wybranego obiektu. Dane, metody i sortowanie bez zmian.

## v1.11

Aktualizacja wizualna Pit Wall / Data Desk: motywy ciemny (domyślny), jasny oraz Auto według preferencji systemu; wybór zapisywany lokalnie niezależnie od resetu filtrów. Wspólne tokeny CSS, kontrastowe tabele z wyróżnieniem aktywnej kolumny, pasek statystyk, grupy filtrów głównych i systemowa typografia. W jasnym motywie pozostaje ciemny nagłówek marki, a nitki torów mają odwróconą kolorystykę CSS (pliki SVG bez zmian). Brak nowych grafik, fontów, bibliotek i żądań zewnętrznych. Dane oraz silniki statystyczne bez zmian.

## v1.11.1

Korekta jasnego motywu: czerwone nagłówki i boczne znaczniki grup filtrów, subtelnie zabarwione tła, wyróżnione pola kategorii i metody, wyraźniejszy fokus, przycisk pomocy i podsumowanie ustawień. Ciemny motyw oraz dane i logika bez zmian.

## v1.11.2

Jasna paleta Racing Red (#C51B2E), Midnight Blue (#263E60), Steel Blue (#E9EEF5) i Titanium (#F4F5F7). Nieprzezroczyste, chłodne tła zamiast różowego zabarwienia; czerwone znaczniki, aktywna nawigacja, paski wyników i fokus. Granatowe nagłówki, stalowoniebieska kolumna sortowania oraz spójne filtry mistrzostw i torów. Motyw ciemny, dane i logika bez zmian.

## v1.11.3

Granatowe nagłówki grup ustawień z czerwonymi numerami. Tryb kompaktowy zwija filtry w Rankingach, Porównaniu, Mistrzostwach i Torach; zachowuje stan filtrów oraz wyniki, a podsumowanie pokazuje aktywne parametry. Preferencja zwijania jest zapamiętywana lokalnie osobno dla głównych filtrów, mistrzostw i torów. Bez zmian danych, sortowania i obliczeń.

## v1.12 (review build)
- PL/EN localization via `i18n.js`, language preference URL > saved choice > browser. Language switching reloads the same app; the statistical data and engine formulas remain unchanged. Theme default Auto; existing preference retained. CSV headers localized (PL/EN), decimal fields use locale without grouping; stable IDs for metrics/methods retained.
- New UI strings should use `F1_T()` and the dictionary; never translate data keys, IDs or statistical formulas.

- Review r2: URL > saved choice > Polish if present in navigator.languages or navigator.language > English. Cache keys updated for changed UI assets.

## v1.12.1 (review build)
- Unified filter grouping, numbered headers, help styling and rank podium accents across all ranking views, including dynamically rebuilt extra panels. Existing controls and calculations remain unchanged.
- Language fallback also checks `Intl.DateTimeFormat().resolvedOptions().locale`; explicit URL and saved choices retain priority.
- All-column result bars intentionally deferred.

- Review r2: country filter in Circuits, derived from F1DB circuit country IDs; countries and circuit/type choices depend on selected years. Invalid selections reset to all. All track calculations use the filtered rounds, with country included in compact summary and track CSV (stable ID). The global top statistics remain the era/year overview.

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## O projektu

Nástroj, který z exportu CAM systému VISI sestaví **seřizovací list** (setup sheet) pro dílnu: hlavičku projektu s logem, blok za každý nástroj s jeho operacemi a součtem časů, políčka na ruční vyplnění a přílohu s obrázky operací. Výstup je určen k tisku / uložení jako PDF, nebo ke stažení jako samostatný HTML soubor.

Celá aplikace je jediný soubor `setup_sheet.html` – čisté HTML + CSS + vanilla JS, bez buildu, bez závislostí, bez serveru. `package.json` slouží jen pro testy (jsdom); aplikace sama žádné závislosti nemá a mít nesmí.

**Spuštění:** otevřít `setup_sheet.html` v prohlížeči a přetáhnout do něj složku `test_data` (ukázková data v uspořádání, v jakém je ukládá VISI).

**Testy:** `npm install` (jednou – zároveň zapne pre-commit hook přes `core.hooksPath=.githooks`), pak `npm test`. Jeden test: `node --test --test-name-pattern="downloaded HTML" test/sheet.test.js`. Testy načtou stránku v jsdom (`test/helpers.js`), zavolají `window.processFiles()` se soubory `{ file, path }` a kontrolují výsledek:
- `test/sheet.test.js` – funkce: pořadí nástrojů, součty časů, obrázky, diakritika, stažené HTML. Při změně ukázkových dat je nutné upravit očekávané hodnoty.
- `test/security.test.js` – bezpečnost stránky i staženého listu (viz níže) a šablony `data_export_report.htm`: jen prostý text bez atributů a odkazů, pole v pořadí, které čte `parseExport()`.

**Ukázka výsledku:** `example/generated_setup_sheet.html` je list sestavený z `test_data/` stejně jako tlačítko *Stáhnout HTML* (`test/build_example.js`). Po každé změně `setup_sheet.html` nebo `test_data/` ji znovu sestav příkazem `npm run example` (po změně skriptu nejdřív `npm run csp-hash`) a commitni spolu se změnou – test v `test/sheet.test.js` porovnává soubor bajt po bajtu a bezpečnostní test ho kontroluje jako stažený list. Soubor je v `.gitattributes` jako `-text` (beze změny konců řádků) a `export-ignore`.

`.githooks/pre-commit` spustí `npm test` před každým commitem a při neúspěchu commit zastaví. jsdom nevynucuje CSP (testy ji kontrolují jen staticky) a nezkouší tisk – po větší změně vzhledu ověř list ručně v Chrome.

**Jazyk kódu:** identifikátory (proměnné, funkce, třídy CSS, `id`, klíče dat), komentáře i testy jsou **anglicky**, aby byl kód srozumitelný. **Česky** zůstávají jen texty, které vidí uživatel: popisky a hlášení v UI, nadpisy a popisky v listu, chybové zprávy zobrazené ve stránce, `alt` obrázků. Názvy souborů a složek jsou také **anglicky** (`setup_sheet.html`, `test_data/`, stažený list `<export>_setup_sheet.html`). Šablona reportu je `data_export_report.htm`, logo `logo.png`. Beze změny zůstávají jen názvy, které určuje VISI (`operation_image<N>.png`, proměnné šablony jako `{Visilogo}`).

README je ve dvou jazycích: `README.md` (česky, hlavní) a `README.en.md` (anglicky). Obě verze drž obsahově stejné – změnu v jedné vždy promítni i do druhé. Názvy tlačítek z UI uvádí anglická verze česky s překladem v závorce. **Styl dokumentace:** věcný a technický, bez hovorových obratů, bez tykání a bez propagačních výzev (např. „dejte hvězdičku“). Právní texty formulovat formálně; vyloučení odpovědnosti vždy s výhradou „v rozsahu, v jakém to právní předpisy připouštějí“ (§ 2898 OZ) a s odkazem na licenci MIT (samotné oznámení podle § 2896 OZ odpovědnost nevylučuje).

## Tok dat

1. **`data_export_report.htm`** je *šablona* reportu ve VISI. Definuje formát exportu: jeden řádek `PRJ|…` (projekt) a pro každou operaci řádek `OP|…` uvnitř `<operation_loop>`. Pořadí polí v šabloně a indexy v `parseExport()` musí sedět – při změně šablony je nutné upravit i parser (a naopak).
2. **VISI podle šablony vygeneruje export** `<projekt>.htm` (jméno souboru dává VISI podle projektu) + složku `<projekt>_files/` s logem `logo.png` a `operation_image<N>.png` (N = pořadové číslo operace v exportu, od 1). **Rozhodnutí uživatele: export se nikam nepřesouvá** – VISI ho ukládá vedle složky `<projekt>_files/` a aplikace s tímto uspořádáním pracuje přímo, bez upozornění (přesun by byl zbytečná práce navíc). Uživatel přetáhne export spolu se složkou, nebo nadřazenou složku. Export přesunutý do složky funguje také. Ukázková data v `test_data/` jsou v uspořádání, jak je VISI uloží (`generated.htm` vedle `generated_files/`); `testDataFiles()` v `test/helpers.js` je předává s touto skutečnou cestou, `sampleFiles()` jako by byl export přesunutý do složky. Kód nesmí spoléhat na pevné jméno exportu – export se pozná podle řádků `OP|`. Logo a obrázky hledá `find()` uvnitř `processFiles()` v pořadí: složka `<export>_files/` vedle exportu → stejná složka jako export → jakákoli složka `<export>_files/` → jakýkoli soubor stejného jména.
3. **`setup_sheet.html`** export načte a seřizovací list sestaví. Skript je rozdělen do číslovaných částí (1–8), přehled je v komentáři na začátku `<script>`.

## Klíčová pravidla v `setup_sheet.html`

- **Kódování:** VISI ukládá ve `windows-1250`. `decodeText()` zkouší BOM → striktní UTF-8 → fallback windows-1250. Ukázkový export je ve windows-1250, takže v terminálu se diakritika zobrazí rozbitě – to je v pořádku.
- **Seskupení:** operace se seskupují podle nástroje s klíčem `T|Kód|Průměr`, nástroje se řadí podle čísla T; čísla operací (`no`) zůstávají podle pořadí v exportu a slouží zároveň k párování s `operation_image<no>.png`.
- **Čísla a časy:** `parseNumber()` přijímá jen desetinnou tečku, `roundHalfEven()` zaokrouhluje polovinu k sudému číslu. `sumTimes()` sčítá časy `hh:mm:ss` nástroje, při nečitelném čase vrátí `-`.
- **Dva bloky CSS:** první `<style>` je ovládací panel (při tisku skrytý); `<style id="sheet-css">` je vzhled samotného listu a `downloadSheet()` ho kopíruje do staženého HTML. Styly listu proto patří jen do `#sheet-css` a všechny selektory musí začínat `.sheet`.
- **Přetažení (drag & drop):** stránka se otevírá z `file://`, kde Chrome/Edge nedovolí `webkitGetAsEntry()` → `entry.file()` / `readEntries()`. Přetažený soubor se proto bere z `getAsFile()`, složka přes `getAsFileSystemHandle()` a staré rozhraní je jen záloha. Vše z `dataTransfer` se musí převzít synchronně před prvním `await`. Testy přetažení jsou na konci `test/sheet.test.js`.
- **Verze VISI:** ověřeno s VISI 2025.4 (uvedeno v README).
- **Skrytí údajů:** zaškrtávací pole `#hidePrivate` v ovládacím panelu; `buildSheet(…, hidePrivate)` pak nechá prázdné řádky *Název projektu*, *Jméno autora* a *Adresář projektu*. `current` drží data načteného exportu a `showSheet()` při změně volby list sestaví znovu – náhled, tisk i stažení se řídí volbou. Jméno exportu dává VISI podle projektu, proto se stažený list při zapnuté volbě jmenuje `anonymized_setup_sheet.html`.
- **Prázdný list:** tlačítko `#blankSheet` s počtem `#blankCount` (1–`MAX_BLANK_TOOLS`) volá `createBlankSheet()` → `buildBlankSheet()`: jen prázdné bloky nástrojů (`toolInfo({})` + `opsTable()` s `BLANK_OP_ROWS` prázdnými řádky), třída `.sheet.blank`, bez celkového času a obrázků; se zaškrtnutým `#blankHeader` začíná prázdným úvodem z `sheetIntro()` (hlavička projektu bez loga, čísla programů, poznámka, TK/TC/TP); stahuje se jako `blank_setup_sheet.html`. Pod náhledem (mimo `#output`, takže se netiskne ani nestahuje) je u prázdného listu tlačítko `#addBlankTool` → `addBlankTool()`: připojí na konec listu další blok bez nového sestavení (vyplněné hodnoty zůstanou), do `MAX_BLANK_TOOLS` (`current.blank = { count, withHeader }`), a přepíše `#blankCount`. `current` je obecný: `build(hidePrivate)`, `name(hidePrivate)`, `hasPrivate`; `showSheet()` podle něj list sestaví a zobrazí tlačítka.
- **Vyplnění v náhledu:** list z exportu i prázdný list lze před tiskem doplnit nebo opravit přímo v náhledu (podrobný popis v komentáři *FILLING IN* v části 5). `showSheet()` dá buňkám hodnot (`EDITABLE`: `td` kromě `.title`/`.logo` a hlavička bloku nástroje) `contenteditable="plaintext-only"` přes `setEditable()`; popisky `th` a příloha s obrázky se nemění. Tři delegované handlery na `#output` (`focusin`/`focusout` odeberou a vrátí NBSP prázdné buňky, `input` ukládá text do `current.edits` podle pořadí buňky); `applyEdits()` je po novém sestavení (volba skrytí údajů) vrátí, buňky `.private` nechá při skrytí prázdné. `downloadSheet()` atribut na dobu serializace odebere – stažený list je statický a vyplněný text v něm je jako text. Konce řádků zachovává `white-space: pre-wrap` v `#sheet-css`.
- Stažený soubor má jméno `<export>_setup_sheet.html` (při skrytí údajů `anonymized_setup_sheet.html`, prázdný list `blank_setup_sheet.html`); soubory s tímto suffixem se při dalším načtení ignorují.

## Bezpečnost (povinné u každé změny)

Uživatel požaduje, aby `setup_sheet.html` ani stažený list **nikdy nemohly ohrozit počítač, na kterém se otevřou**. Export z VISI se bere jako nedůvěryhodný vstup. Po každé změně `setup_sheet.html` spusť `npm test` a výsledek bezpečnostních testů uveď v odpovědi. Pravidla (hlídá je `test/security.test.js`):

- **CSP:** stránka `default-src 'none'; script-src 'sha256-…'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'`, stažený list totéž **bez skriptů**. Skript je povolen jen otiskem SHA-256 (žádné `'unsafe-inline'`): **po každé změně skriptu spusť `npm run csp-hash`** (`test/csp_hash.js`), jinak prohlížeč skript nespustí; test otisk porovnává. Otisk se počítá z textu s konci řádků LF – stejně jako prohlížeč, takže nezávisí na CRLF/LF v pracovní kopii. Meta CSP musí být v `<head>` před prvním `<style>`/`<script>`. Neoslabovat.
- **Limity:** `MAX_FILES` (100 souborů), `MAX_SIZE` (50 MB na čtený soubor), `MAX_IMAGE` (10 MB na obrázek), `MAX_IMAGES_TOTAL` (100 MB všech obrázků listu), `MAX_DIRS` (200 procházených složek). Překročení hlásí `LimitError`; `readDroppedFolder()` ho musí poslat dál, ne zaměnit za hlášku o nečitelné složce. Regulární výrazy nad daty z exportu musí běžet v lineárním čase (žádné ReDoS – viz `parseNumber()`).
- **Žádná síť ani externí zdroje:** žádné `http(s)://`, CDN, fonty, `fetch`/`XMLHttpRequest`/`WebSocket`/`import()`, žádné `@import`/`url()` v CSS.
- **Data jen jako text:** prvky vznikají výhradně přes `el()` s pevným názvem značky z povoleného seznamu; zakázané je `innerHTML`, `insertAdjacentHTML`, `document.write`, `DOMParser`, `eval`, `new Function`, atributy `onXxx`, `javascript:`. `outerHTML` se smí jen číst, jen v `downloadSheet()`.
- **Úpravy v náhledu** jen přes `contenteditable="plaintext-only"` (prohlížeč přijme jen čistý text, při vložení zahodí HTML a obrázky; prohlížeč, který hodnotu nezná, buňku nechá needitovatelnou). Nikdy `contenteditable="true"`, nikdy čtení textu od uživatele jako HTML; stažený list `contenteditable` neobsahuje.
- **Obrázky** jen jako `data:image/png;base64` přes `pngDataUrl()` (kontrola podpisu PNG a limitů `MAX_IMAGE` a `MAX_IMAGES_TOTAL`); SVG ani jiné formáty ne.
- **Nic se neukládá:** žádné `localStorage`, cookies ani zápis přes File System Access API (`createWritable`, `show*Picker`); `getAsFileSystemHandle()` se smí použít jen ke čtení přetažené složky. Jediný zápis je stažení listu na pokyn uživatele (`blob:` odkaz v `downloadSheet()`).

Když bezpečnostní test po změně selže, oprav kód, ne test. Uvolnit pravidlo v testu lze jen na výslovný pokyn uživatele s vysvětlením rizika.

## Citlivé údaje (povinné u každé změny)

Repozitář je určený ke zveřejnění na GitHubu. Nesmí obsahovat **žádné citlivé informace o firmě ani o lidech**. Platí to pro kód, dokumentaci, šablonu `data_export_report.htm` i soubory vygenerované z VISI (`test_data/`).

Co se nesmí objevit:
- **osobní jména** (kromě autora `lifeisavictory`),
- **názvy firem a jejich loga**: firmy, pro které nebo ve kterých se nástroj používá, zákazníci, dodavatelé, výrobci nástrojů a strojů v názvech nástrojů a loga v obrázcích (i logo výrobce VISI, exportované jako `logo.png`),
- **identifikační a kontaktní údaje**: IČO, DIČ, bankovní účty, telefony, e-maily, adresy,
- **licenční a sériová čísla**, údaje o licenci nebo dongle VISI,
- **interní údaje**: cesty na firemní disky a servery, názvy počítačů, skutečné názvy zakázek, čísla dílů a výkresů, skutečné stroje a postprocesory,
- **skutečná geometrie dílů zákazníka** v obrázcích.

Povolené výjimky:
- autor `lifeisavictory`,
- věta o Hexagonu jako výrobci VISI v README,
- Anthropic a Claude v oddílu o AI,
- veřejné služby v README (shields.io, capsule-render, GitHub),
- `example.com` v testech,
- výchozí cesta `C:\VISI2025.4\WORKF\`,
- e-mail v údajích commitu (rozhodnutí uživatele).

Postup:
1. **Na konci každé změny** prohledej všechny soubory z `git ls-files`.
   - Soubory `*.htm` z VISI čti v kódování windows-1250 (`iconv -f windows-1250 -t utf-8`).
   - U nových nebo změněných PNG zkontroluj metadata (`tEXt`/`iTXt`/`zTXt`/`eXIf`) i to, co je na obrázku vidět.
   - Zkontroluj i jméno a e-mail autora commitu.
2. **Nález nahraď neutrální hodnotou**: jméno `lifeisavictory`, firmu obecným textem, logo neutrálním obrázkem. Pak uprav očekávané hodnoty v testech a spusť `npm test`.
3. **Když si nejsi jistý**, jestli je údaj citlivý, zeptej se uživatele a nic nezveřejňuj.

## Závěrečná kontrola (na konci každého úkolu)

Před ohlášením hotové práce vždy proveď obě kontroly a výsledek uveď v odpovědi:
1. **Bezpečnost aplikace:** spusť `npm test` (všechny testy včetně `test/security.test.js`) a ověř, že prošly. Platí pravidla v oddílu *Bezpečnost*.
2. **Citlivé údaje:** prohledej repozitář podle oddílu *Citlivé údaje*.

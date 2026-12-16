<div align="center">

🇨🇿 **Česky** | 🇬🇧 [English](user-guide.en.md)

</div>

# 📘 Návod k použití – Seřizovací list z CAM VISI

> [!CAUTION]
> **Vygenerovaný seřizovací list je před použitím nutné zkontrolovat a porovnat s projektem ve VISI, zejména čísla nástrojů, rozměry a časy.**
>
> Software je poskytován bezúplatně, „tak, jak je“, bez záruky jakéhokoli druhu, za podmínek [licence MIT](../LICENSE). Odpovědnost za nakládání se staženými soubory a s vytvořenými seřizovacími listy, zejména za jejich kontrolu, použití při seřízení stroje a obrábění a za zpřístupnění dat z exportu třetím osobám, nese uživatel. Autor neodpovídá za škodu ani jinou újmu vzniklou v souvislosti s jejich použitím, a to v rozsahu, v jakém to právní předpisy připouštějí.

Návod popisuje práci s aplikací `setup_sheet.html`. Aplikace se ovládá z horního pruhu s menu **List z reportu**, **Prázdný list**, **Editace listu** a **Spojení listů**; každá položka zobrazí vlastní panel. Vše se zpracuje jen v otevřeném prohlížeči, nic se neodesílá ani neukládá mimo stažený soubor. Přehled ovládacích prvků, voleb, limitů a formátů je v [referenci](reference.md), ostatní dokumenty v [rozcestníku dokumentace](README.md).

| | | |
|---|---|---|
| 1. [Postup – list z reportu](#list-z-reportu) | 5. [Editace listu](#editace-listu) | 9. [Instalace a požadavky](#instalace) |
| 2. [Vyplnění v náhledu](#vyplneni) | 6. [Spojení listů](#spojeni-listu) | 10. [Řešení potíží](#reseni-potizi) |
| 3. [Tisk a uložení](#tisk-a-ulozeni) | 7. [Neuložený list](#neulozeny-list) |  |
| 4. [Prázdný list](#prazdny-list) | 8. [Bezpečnost a ochrana dat](#bezpecnost) |  |

## <a id="list-z-reportu"></a>1. Postup – list z reportu

Aplikaci nejprve stáhněte a připravte podle kapitoly [Instalace a požadavky](#instalace).

VISI ukládá export `<projekt>.htm` vedle složky `<projekt>_files` s logem a obrázky operací. Soubory není nutné přesouvat.

```text
<projekt>.htm               ← export z VISI
<projekt>_files/
├── logo.png
├── operation_image1.png
└── …
```

| Krok | Postup |
|:---:|---|
| 1️⃣ | Ve VISI vygenerujte report podle šablony `data_export_report.htm`. |
| 2️⃣ | Otevřete `setup_sheet.html` v prohlížeči. Výchozí položka menu je **List z reportu**. |
| 3️⃣ | Označte soubor `<projekt>.htm` a složku `<projekt>_files` a přetáhněte je najednou do okna aplikace. Lze přetáhnout i nadřazenou složku nebo použít tlačítka **Vybrat soubory…** a **Vybrat složku…**. Bez složky s obrázky vznikne list bez loga a bez přílohy s obrázky. |
| 4️⃣ | Zkontrolujte hlášení nad náhledem: počet nástrojů, operací a obrázků. Zelené hlášení potvrzuje úspěch, žluté upozorňuje, že se část nepovedla (např. chybí logo nebo obrázky), červené oznamuje chybu. |
| 5️⃣ | Případně doplňte hodnoty v náhledu (kapitola [2](#vyplneni)) a list vytiskněte nebo stáhněte (kapitola [3](#tisk-a-ulozeni)). |

Nástroje jsou v listu seřazeny podle čísla T; operace téhož nástroje tvoří jeden blok s celkovým časem. Kódování exportu (windows-1250 nebo UTF-8) se rozpozná automaticky.

## <a id="vyplneni"></a>2. Vyplnění v náhledu

Hodnoty lze před tiskem doplnit nebo opravit kliknutím do buňky v náhledu, například čísla programů, poznámku, TK/TC/TP, materiál nástroje, zápis seřizovny nebo parametry nástroje.

- Buňky přijímají jen prostý text; při vložení ze schránky se formátování, odkazy a obrázky nepřevezmou.
- Popisky polí, čísla operací a příloha s obrázky se nemění.
- Opravená hodnota nahradí hodnotu z exportu; původní hodnota se do staženého listu neukládá.

## <a id="tisk-a-ulozeni"></a>3. Tisk a uložení

Pod nadpisem **Hotový list** jsou dvě karty se stejnými volbami: název projektu, adresář projektu a jméno autora; obrázky operací (jen u listu s přílohou obrázků); časy (sloupec *Čas posuvu*, celkový čas nástroje a celkový čas listu).

| Karta | Tlačítko | Volby | Účinek |
|---|---|---|---|
| 🖨️ Tisk | **Tisk / uložit jako PDF** | **Vynechat z tisku** | Údaje se hned skryjí v náhledu a nevytisknou se; stažený soubor je obsahuje. |
| 💾 Uložení | **Stáhnout HTML** | **Vynechat ze souboru** | Údaje se ze staženého souboru odstraní úplně, i z dat pro **Editaci listu** a **Spojení listů**; náhled se nemění. |

- Zaškrtnuté volby platí pro načtené listy v rámci zvolené položky menu; při přepnutí na jinou položku menu se zruší.
- Stažený soubor `<projekt>_setup_sheet.html` obsahuje i obrázky a lze ho archivovat nebo předat bez dalších souborů. Otevřít ho lze v prohlížeči nebo v **Editaci listu**.
- Soubor uložený bez názvu projektu se jmenuje `anonymized_setup_sheet.html`, prázdný list `blank_setup_sheet.html`, spojený list `merged_setup_sheet.html`.
- Soubor uložený bez časů nebo bez obrázků je ztratí natrvalo: nevrátí je ani **Editace listu** a ve **Spojení listů** se časy nesečtou.
- Na konci staženého souboru jsou data listu jako čitelný text (JSON) pro pozdější editaci; obsahují jen to, co je v listu vidět.
- Poslední řádek listu uvádí verzi aplikace, ve které list vznikl, například *Vytvořeno aplikací Seřizovací list, verze 2.0.0.* Řádek se tiskne i ukládá a slouží k dohledání verze při případných potížích. Spojený list v něm uvádí i verze, ve kterých vznikly spojené listy.

## <a id="prazdny-list"></a>4. Prázdný list

Slouží pro nástroje přidané ručně na stroji, bez exportu z VISI.

| Krok | Postup |
|:---:|---|
| 1️⃣ | V menu zvolte **Prázdný list**, zadejte počet nástrojů (1–30) a případně zaškrtněte **s prázdnou hlavičkou** (hlavička projektu, čísla programů, poznámka a TK/TC/TP). |
| 2️⃣ | Klikněte na **Vytvořit prázdný list**. Každý blok má buňku pro číslo T, název nástroje, parametry a šest řádků operací. |
| 3️⃣ | Tlačítkem **+ Přidat prázdný nástroj** pod náhledem přidáte další blok; vyplněné hodnoty zůstanou. |
| 4️⃣ | List vyplňte v náhledu, vytiskněte nebo stáhněte. |

Hlavička bloku (popisek T, číslo T, název) má stejnou podobu jako v listu z reportu, takže ručně vyplněný list lze spojit s listy z reportu.

## <a id="editace-listu"></a>5. Editace listu

Dříve stažený seřizovací list lze otevřít znovu, opravit a znovu vytisknout nebo stáhnout.

| Krok | Postup |
|:---:|---|
| 1️⃣ | V menu zvolte **Editace listu**. |
| 2️⃣ | Přetáhněte soubor `…_setup_sheet.html` do okna nebo použijte tlačítko **Vybrat list…**. |
| 3️⃣ | List se zobrazí se všemi hodnotami a obrázky. Opravte hodnoty kliknutím do buňky a list vytiskněte nebo znovu stáhněte. |

Otevřít lze jen list se stejným formátem dat, jaký používá aktuální verze aplikace (od verze 2.0.0); list ze starší verze je nutné sestavit znovu z reportu. Hlášení po otevření uvádí verzi, ve které list vznikl; list zobrazený a znovu stažený nese verzi, která ho stáhla. Soubor se čte jako nedůvěryhodný: použijí se jen uložená data a obrázky PNG, nic z něj se nespustí.

## <a id="spojeni-listu"></a>6. Spojení listů

Několik stažených listů (nejvýše 20; z reportu, prázdných i již spojených) lze spojit do jednoho, například programy OP10 a OP20 téhož dílu.

| Krok | Postup |
|:---:|---|
| 1️⃣ | V menu zvolte **Spojení listů**. |
| 2️⃣ | Přetáhněte listy `…_setup_sheet.html` nebo složku s nimi, případně použijte **Vybrat listy…** nebo **Vybrat složku…**. |
| 3️⃣ | Zkontrolujte tabulku **Párování nástrojů**. Aplikace navrhne spojit nástroje se stejným číslem T. Rozbalovacím seznamem v prvním sloupci lze nástroj přesunout do jiného bloku nebo do samostatného (např. stejný nástroj je v jednom programu na T 1 a ve druhém na T 5). Hodnoty, které se v bloku liší, jsou zvýrazněné. Bloky si ponechávají svá čísla: blok, ze kterého byly přesunuty všechny nástroje, zůstane v seznamu s označením *prázdný*, takže lze nástroje vrátit zpět; samostatný blok dostane další volné číslo. |
| 4️⃣ | Klikněte na **Sestavit spojený list**. Po změně párování se list odstraní a je nutné ho sestavit znovu. |

- **Číslování operací:** listy se očíslují v abecedním pořadí podle cesty a operace mají označení *číslo listu / původní číslo*, např. `2/1` je operace 1 druhého listu. Řádek **Spojené listy** pod poznámkou uvádí, který list má které číslo (název listu a čísla programů). Již spojený list se při dalším spojení zařadí na začátek a svá čísla si ponechá.
- **Převzaté hodnoty:** odlišné parametry nástrojů v bloku se uvedou všechny oddělené lomítkem (čísla se porovnávají číselně, 20 = 20.000). Převezme se materiál, zápis seřizovny, čísla programů, poznámka a TK/TC/TP ze všech listů; údaje hlavičky, které se liší, se uvedou oddělené čárkou.
- **Časy:** celkový čas nástroje se spočítá znovu z operací bloku; celkový čas listu je součtem celkových časů spojovaných listů.
- **Obrázky:** logo se použije z prvního listu, který ho má; operace listu bez obrázků se do přílohy nezařadí.

## <a id="neulozeny-list"></a>7. Neuložený list

Rozpracovaný list existuje jen v otevřené stránce, dokud se nestáhne tlačítkem **Stáhnout HTML**. Aplikace před jeho ztrátou upozorní:

- při zavření nebo obnovení stránky se zeptá prohlížeč (vlastním textem; Chrome a Edge se ptají jen tehdy, pokud se se stránkou předtím pracovalo),
- při přepnutí položky menu, načtení jiných souborů nebo vytvoření nového prázdného listu se pod menu zobrazí upozornění s tlačítky **Pokračovat bez uložení** a **Zpět k listu**.

Po stažení se do další změny neupozorňuje. List právě otevřený v **Editaci listu** a nevyplněný prázdný list se za neuložené nepovažují.

## <a id="bezpecnost"></a>8. Bezpečnost a ochrana dat

Aplikace i stažený seřizovací list jsou navrženy tak, aby nemohly ohrozit počítač, na kterém se otevřou, a aby data z VISI neopustila počítač bez vědomí uživatele.

| Oblast | Co platí |
|---|---|
| 🌐 **Bez sítě** | Aplikace nic neodesílá a nic nenačítá z internetu; prohlížeč to zakazuje pravidly přímo ve stránce (Content-Security-Policy). Funguje i bez připojení. |
| 💾 **Bez ukládání** | Aplikace nepoužívá cookies ani úložiště prohlížeče. Jediným zápisem na disk je stažení listu tlačítkem **Stáhnout HTML**. |
| 🔤 **Data jen jako text** | Obsah exportu a stažených listů se zobrazuje jen jako text; případný kód v datech se nespustí. Přijímají se jen obrázky PNG do 10 MB (všechny dohromady do 100 MB). |
| ✏️ **Cizí listy** | List otevřený v **Editaci listu** nebo **Spojení listů** se bere jako nedůvěryhodný: použijí se jen uložená data a obrázky, data neočekávaného tvaru aplikace odmítne s hlášením. Soubor HTML neznámého původu proto otevírejte v **Editaci listu**, ne přímo v prohlížeči. |
| 📄 **Stažený list** | Neobsahuje skripty ani odkazy a slouží jen k zobrazení a tisku. Na jeho konci jsou data listu jako čitelný text, takže je lze zkontrolovat v libovolném textovém editoru. |
| 🕶️ **Předání mimo firmu** | Před předáním zaškrtněte v kartě uložení **Vynechat ze souboru** název projektu, adresář projektu a jméno autora (název projektu bývá číslo zakázky, adresář obsahuje uživatelské jméno nebo název serveru). Údaje se odstraní ze souboru i z jeho dat a soubor dostane neutrální název. Volba **Vynechat z tisku** je skryje jen v náhledu a v tisku. |
| 🔍 **Kontrola** | Před předáním a před použitím u stroje list vždy zkontrolujte; aplikace nenahrazuje kontrolu podle projektu ve VISI. |

## <a id="instalace"></a>9. Instalace a požadavky

| Požadavek | Poznámka |
|---|---|
| 🏭 **CAM systém VISI** | Ověřeno s verzí **VISI 2025.4**; kompatibilita s jinými verzemi nebyla ověřena. Report se vytváří podle šablony `data_export_report.htm`, kterou neměňte: aplikace čte pole v pořadí, které šablona určuje. |
| 🌐 **Prohlížeč** | Aktuální verze Chrome, Edge nebo Firefox. Připojení k internetu není potřeba. |

| Krok | Postup |
|:---:|---|
| 1️⃣ | Na hlavní stránce repozitáře na GitHubu klikněte na zelené tlačítko **Code** (nad seznamem souborů vpravo). |
| 2️⃣ | V rozbalené nabídce zvolte **Download ZIP**. Prohlížeč stáhne soubor `SETUP-SHEET-main.zip`. |
| 3️⃣ | Archiv rozbalte do libovolné složky (například `Dokumenty\SETUP-SHEET`). Aplikace se neinstaluje. |
| 4️⃣ | Ve VISI použijte šablonu `data_export_report.htm` a `setup_sheet.html` otevřete v prohlížeči (kapitola [Postup](#list-z-reportu)). |

| Soubor v archivu | Účel |
|---|---|
| 🧾 `setup_sheet.html` | Aplikace pro sestavení seřizovacího listu |
| 📄 `data_export_report.htm` | Šablona reportu pro VISI; určuje rozsah exportovaných dat |
| 📖 `Dokumentace.html` | Dokumentace – vstupní stránka; otevřete ji v prohlížeči |
| 📁 `docs/` | Tento návod, reference, záznam změn a bezpečnostní pravidla jako stránky HTML (česky a anglicky) |
| 📜 `LICENSE` | Licence MIT |

Číslo verze aplikace je v horním pruhu vedle nadpisu; změny jednotlivých verzí popisuje [záznam změn](../CHANGELOG.md). Novou verzi aplikace získáte opětovným stažením archivu. Dříve stažené seřizovací listy se tím nemění; list stažený výrazně starší verzí nemusí jít otevřít v **Editaci listu** a je nutné ho sestavit znovu z reportu.

## <a id="reseni-potizi"></a>10. Řešení potíží

| Hlášení nebo potíž | Řešení |
|---|---|
| Prohlížeč nedovolí přetáhnout složku | Použijte tlačítko **Vybrat složku…**. |
| „Mezi předanými soubory není žádný s řádky OP\|…“ | Export nebyl vytvořen šablonou `data_export_report.htm`, nebo byl přetažen jiný soubor. Stažený seřizovací list se otevírá v **Editaci listu**. |
| Chybí logo nebo obrázky operací | Přetáhněte spolu s exportem i složku `<projekt>_files`. |
| List ze starší verze aplikace nelze otevřít | Sestavte list znovu z reportu v **List z reportu**. |
| Spojený list by měl více než 5000 operací | Spojte méně listů najednou. |
| Stránka po aktualizaci vypadá postaru | Obnovte ji klávesami Ctrl+F5. |

<img src="https://capsule-render.vercel.app/api?type=waving&color=2B5288&height=120&section=header&text=Se%C5%99izovac%C3%AD%20list&fontSize=36&fontColor=ffffff&fontAlignY=55&desc=VISI%20%E2%86%92%20HTML%20%7C%20bez%20instalace%20%7C%20bez%20s%C3%ADt%C4%9B&descSize=16&descAlignY=80&descAlign=50" alt="Header" width="100%"/>

<div align="center">

🇨🇿 **Česky** | 🇬🇧 [English](README.en.md)

</div>

# 🛠️ Seřizovací list z exportu VISI

> [!CAUTION]
> **Vygenerovaný seřizovací list je před použitím nutné zkontrolovat a porovnat s projektem ve VISI, zejména čísla nástrojů, rozměry a časy.**
>
> Software je poskytován bezúplatně, „tak, jak je“, bez záruky jakéhokoli druhu, za podmínek [licence MIT](LICENSE). Odpovědnost za nakládání se staženými soubory a s vytvořenými seřizovacími listy, zejména za jejich kontrolu, použití při seřízení stroje a obrábění a za zpřístupnění dat z exportu třetím osobám, nese uživatel. Autor neodpovídá za škodu ani jinou újmu vzniklou v souvislosti s jejich použitím, a to v rozsahu, v jakém to právní předpisy připouštějí.

### Webová aplikace pro sestavení seřizovacího listu z exportu CAM systému VISI

![VISI](https://img.shields.io/badge/VISI-2025.4-2B5288?style=for-the-badge)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-3DA639?style=for-the-badge)](LICENSE)
![Claude Code](https://img.shields.io/badge/Vytvo%C5%99eno_s-Claude_Code-D97757?style=for-the-badge&logo=claude&logoColor=white)

<table>
<tr><th colspan="3">📑 Obsah</th></tr>
<tr>
<td valign="top">
📌 <a href="#o-projektu">O projektu</a><br>
📋 <a href="#obsah-listu">Obsah seřizovacího listu</a><br>
✅ <a href="#pozadavky">Požadavky</a><br>
⬇️ <a href="#stazeni">Stažení</a>
</td>
<td valign="top">
🚀 <a href="#postup">Postup</a><br>
🔒 <a href="#bezpecnost">Bezpečnost a ochrana dat</a><br>
🛠️ <a href="#technologie">Technologie</a>
</td>
<td valign="top">
🤖 <a href="#ai">Transparentnost — AI a vývoj</a><br>
📜 <a href="#licence">Licence</a><br>
👤 <a href="#autor">Autor</a>
</td>
</tr>
</table>

## <a id="o-projektu"></a>📌 O projektu

</br>

Aplikace zpracuje export CAM systému **VISI** a sestaví z něj **seřizovací list** pro seřízení stroje. Výstup lze vytisknout, uložit jako PDF nebo stáhnout jako samostatný soubor HTML.

Aplikace je tvořena jedním souborem HTML a běží výhradně v prohlížeči. Nevyžaduje instalaci ani server a nekomunikuje po síti.

## <a id="obsah-listu"></a>📋 Obsah seřizovacího listu

</br>

| Část | Obsah |
|---|---|
| 🏷️ **Hlavička projektu** | Název projektu, autor, datum, adresář projektu, postprocesor, popis stroje, nástrojová knihovna, logo |
| ✍️ **Pole pro ruční vyplnění** | Čísla programů, poznámka, TK / TC / TP |
| 🔩 **Blok nástroje** | Parametry nástroje (označení, průměr, poloměr zaoblení rohu, délka, vyložení, užitečná délka), celkový čas operací a tabulka operací (typ operace, chlazení, otáčky, posuv, přídavek na boku a na dně, Min Z, čas, popis). Nástroje jsou řazeny podle čísla T. |
| ⏱️ **Celkový čas** | Celkový čas projektu podle VISI |
| 🖼️ **Příloha s obrázky** | Obrázky operací ve dvou sloupcích; příloha začíná vždy na nové stránce |

Ukázka výsledku sestavená z testovacích dat: [`example/generated_setup_sheet.html`](example/generated_setup_sheet.html), spojený list z `test_data_merge/`: [`example/merged_setup_sheet.html`](example/merged_setup_sheet.html). GitHub zobrazuje soubor HTML jako zdrojový text; pro zobrazení listu je nutné soubor stáhnout (*Download raw file*) a otevřít v prohlížeči.

## <a id="pozadavky"></a>✅ Požadavky

</br>

| Požadavek | Poznámka |
|---|---|
| 🏭 **CAM systém VISI** | **Testováno s verzí VISI 2025.4.** Kompatibilita s jinými verzemi nebyla ověřena. Při změně pořadí polí v exportu je nutné upravit šablonu i funkci `parseExport()`. |
| 🌐 **Prohlížeč** | Aktuální verze Chrome, Edge nebo Firefox |

Soubory potřebné ke spuštění:

| Soubor | Účel |
|---|---|
| 📄 `data_export_report.htm` | Šablona reportu pro VISI; určuje rozsah exportovaných dat |
| 🧾 `setup_sheet.html` | Aplikace pro sestavení seřizovacího listu z exportu |

## <a id="stazeni"></a>⬇️ Stažení

</br>

Aktuální verze aplikace se stahuje jako archiv ZIP z hlavní větve `main` repozitáře:

| Krok | Postup |
|:---:|---|
| 1️⃣ | Na hlavní stránce repozitáře na GitHubu klikněte na zelené tlačítko **Code** (nad seznamem souborů vpravo). |
| 2️⃣ | V rozbalené nabídce zvolte **Download ZIP**. Prohlížeč stáhne soubor `SETUP-SHEET-main.zip`. |
| 3️⃣ | Archiv rozbalte do libovolné složky (například `Dokumenty\SETUP-SHEET`). Aplikace se neinstaluje a nepotřebuje připojení k internetu. |
| 4️⃣ | Ve VISI použijte šablonu `data_export_report.htm` a soubor `setup_sheet.html` otevřete v prohlížeči (viz Postup). |

Archiv obsahuje jen soubory potřebné k používání: `setup_sheet.html`, `data_export_report.htm`, README a licenci `LICENSE`. Testy, testovací data a ukázky výsledku zůstávají pouze v repozitáři (`export-ignore` v `.gitattributes`). Novou verzi získáte opětovným stažením archivu; dříve stažené seřizovací listy se tím nemění.

## <a id="postup"></a>🚀 Postup

</br>

> [!NOTE]
> VISI ukládá export `<projekt>.htm` vedle složky `<projekt>_files` s logem a obrázky operací. Aplikace s tímto uspořádáním pracuje přímo, soubory není nutné přesouvat.
>
> ```text
> <projekt>.htm               ← export z VISI
> <projekt>_files/
> ├── logo.png
> ├── operation_image1.png
> ├── operation_image2.png
> └── …
> ```

| Krok | Postup |
|:---:|---|
| 1️⃣ | **Ve VISI vygenerujte report** podle šablony `data_export_report.htm`. |
| 2️⃣ | **Otevřete soubor `setup_sheet.html`** v prohlížeči. V horním pruhu (zůstává viditelný i při posouvání stránky) je nadpis a menu s položkami **List z reportu** (výchozí), **Prázdný list**, **Editace listu** a **Spojení listů**; každá položka zobrazí vlastní panel. Přepnutím na jinou položku se zobrazený list, načtená data i vyplněné hodnoty zahodí. |
| 3️⃣ | **Označte soubor `<projekt>.htm` a složku `<projekt>_files` a přetáhněte je najednou do okna aplikace.** Lze přetáhnout i nadřazenou složku, ve které obojí leží, nebo ji vybrat tlačítkem *Vybrat složku…*. Pokud prohlížeč přetažení složky nepovolí, aplikace zobrazí hlášení; v takovém případě použijte tlačítko. |
| 4️⃣ | **Zkontrolujte stavová hlášení** nad náhledem: počet nalezených nástrojů, operací a obrázků a upozornění na chybějící soubory. Zelené hlášení potvrzuje úspěch, žluté upozorňuje, že se část nepovedla (např. chybí logo nebo obrázky), červené oznamuje chybu (soubory nelze načíst nebo zpracování selhalo). |
| 5️⃣ | Pro tisk použijte tlačítko **Tisk / uložit jako PDF**, pro uložení tlačítko **Stáhnout HTML**. Stažený soubor `<projekt>_setup_sheet.html` obsahuje obrázky v textové podobě a lze jej archivovat nebo předat bez dalších souborů. Každé tlačítko má vlastní kartu se stejnými volbami: **název projektu, adresář projektu a jméno autora**, **obrázky operací** (jen u listu s přílohou obrázků) a **časy** (sloupec **Čas posuvu**, celkový čas každého nástroje a celkový čas listu). Volby **Vynechat z tisku** v kartě tisku platí pro náhled, tisk a PDF: údaje se hned skryjí v náhledu, ve staženém souboru zůstávají. Volby **Vynechat ze souboru** v kartě stažení platí pro stažený soubor: údaje se z něj odstraní úplně, i z dat pro **Editaci listu** a **Spojení listů**, takže je nevrátí ani pozdější otevření listu; náhled se nemění. Při uložení bez názvu projektu dostane stažený soubor neutrální název `anonymized_setup_sheet.html`. U prázdného listu se volby nezobrazují. |

**Editace listu:** dříve stažený seřizovací list lze v menu **Editace listu** přetáhnout nebo vybrat tlačítkem **Vybrat list…**. List se zobrazí v náhledu se všemi hodnotami, ručně vyplněnými údaji a obrázky; hodnoty lze opravit kliknutím do buňky a list znovu vytisknout nebo stáhnout. U prázdného listu lze přidávat další bloky nástrojů. Stažený list k tomu nese obsah listu jako čitelná data (JSON) v komentáři HTML na konci souboru: hlavičku, poznámky a nástroje s operacemi, jeden řádek na nástroj a na operaci, takže je lze zkontrolovat v libovolném textovém editoru. Data obsahují jen to, co je v listu vidět: opravená hodnota nahradí hodnotu z exportu a původní hodnota se neukládá. Obrázky se do dat nekopírují, převezmou se z listu. Při zapnuté volbě skrytí údajů se skryté údaje do dat neukládají. Otevřít lze pouze list stažený aktuální verzí aplikace; list ze starší verze je nutné sestavit znovu.

**Neuložený list:** aplikace nic neukládá do prohlížeče ani do počítače; rozpracovaný list existuje jen v otevřené stránce, dokud se nestáhne tlačítkem **Stáhnout HTML**. Je-li zobrazený list z reportu, jsou-li načtené listy ke spojení nebo byla-li v listu změněna nějaká hodnota a list od té doby nebyl stažen, aplikace před jeho ztrátou upozorní: při zavření nebo obnovení stránky a při přechodu na jinou adresu se zeptá prohlížeč (vlastním textem), při přepnutí položky menu, načtení jiných souborů nebo vytvoření nového prázdného listu se pod menu zobrazí upozornění s tlačítky **Pokračovat bez uložení** a **Zpět k listu**. Po stažení listu se do další změny neupozorňuje; list právě otevřený v **Editaci listu** a nevyplněný prázdný list se za neuložené nepovažují.

**Spojení listů:** v menu **Spojení listů** lze přetáhnout nebo tlačítkem **Vybrat listy…** vybrat několik dříve stažených seřizovacích listů `…_setup_sheet.html` (nejvýše 20; z listu z reportu, z prázdného listu i ze spojeného listu), případně složku, ve které leží. Vznikne z nich jeden společný seřizovací list. Listy se čtou stejně jako v **Editaci listu**: převezmou se data a obrázky, které listy obsahují, včetně ručně vyplněných a opravených hodnot. U ručně vyplněného prázdného listu se nástroj pozná podle buňky s číslem T; prázdné bloky se vynechají. Listy se očíslují v abecedním pořadí podle cesty a operace se ve spojeném listu označují **číslem listu a původním číslem operace**, například `2/1` je operace 1 z druhého listu; stejná čísla operací z různých programů se tak nezamění. Stejné označení se použije v tabulce operací, v příloze s obrázky i v tabulce párování. Pod poznámkou je řádek **Spojené listy** s legendou (například `1 = ABCD2026_OP10 (O1010), 2 = ABCD2026_OP20 (O1020)`: název listu a čísla programů z listu); při zapnuté volbě skrytí údajů se názvy listů v legendě nezobrazí. Při dalším spojení se již spojený list zařadí na začátek a čísla `1/…`, `2/…` si ponechá; další listy následují za ním. Po načtení se zobrazí tabulka **Párování nástrojů** se všemi nástroji všech listů (jen na obrazovce, netiskne se); nad ní je seznam spojovaných souborů s počtem nástrojů a operací a sloupec **Soubor** u každého nástroje uvádí, ze kterého listu pochází. Aplikace navrhne spojit nástroje se stejným číslem T; v rozbalovacím seznamu u každého nástroje lze nástroj přesunout do jiného bloku nebo do samostatného (například když je stejný nástroj v jednom programu na T 1 a ve druhém na T 5). Hodnoty, které se v bloku liší, jsou zvýrazněné a v listu se uvedou všechny oddělené lomítkem (čísla se porovnávají číselně, 20 = 20.000). List vznikne tlačítkem **Sestavit spojený list**; po změně párování se zobrazený list odstraní a sestaví se znovu tlačítkem. Do spojeného listu se převezme i materiál nástroje a zápis seřizovny každého bloku a čísla programů, poznámka a pole TK/TC/TP ze všech listů (shodné hodnoty jednou). Údaje hlavičky projektu, které se v listech liší, se uvedou všechny oddělené čárkou; celkový čas je součtem celkových časů listů. Logo se použije z prvního listu, který ho obsahuje. Operace listu bez obrázků se do přílohy nezařadí; v blocích nástrojů zůstávají. Stažený soubor má název `merged_setup_sheet.html`.

**Prázdný list pro ručně přidané nástroje:** bez načtení exportu lze v menu **Prázdný list** zadat počet nástrojů (1–30, výchozí 1) a použít tlačítko **Vytvořit prázdný list**. Vznikne list s prázdnými bloky nástrojů (parametry a šest řádků operací) k ručnímu vyplnění, bez celkového času a obrázků. Hlavička bloku má popisek „T“, samostatnou buňku pro číslo T a buňku pro název nástroje, takže číslo T je i u ručně přidaného nástroje samostatný údaj. Stejnou podobu má hlavička bloku i v listu z reportu a ve spojeném listu, takže ručně vytvořené listy a listy z reportu mají jednotnou formu a lze je spojovat. Hlavička projektu, čísla programů, poznámka a pole TK/TC/TP se vloží prázdné pouze při zaškrtnutí volby **s prázdnou hlavičkou**. Pod náhledem prázdného listu je tlačítko **+ Přidat prázdný nástroj**, které na konec listu přidá další blok nástroje (každé stisknutí jeden, nejvýše do 30); tlačítko se netiskne a není součástí staženého listu.

**Vyplnění před tiskem:** hodnoty v listu z exportu i v prázdném listu lze doplnit nebo opravit přímo v náhledu kliknutím do buňky (například poznámku, čísla programů, zápis seřizovny nebo parametry ručně přidaného nástroje). Popisky polí a příloha s obrázky se nemění. Buňky přijímají pouze prostý text; při vložení ze schránky se formátování, odkazy a obrázky nepřevezmou. Vyplněné hodnoty se promítnou do tisku i do staženého souboru, stažený list již upravovat nelze. Při zapnutí volby skrytí údajů zůstanou vyplněné hodnoty zachovány, skryté řádky zůstávají prázdné. Načtením jiného exportu, vytvořením nového prázdného listu nebo přepnutím na jinou položku menu se vyplněné hodnoty zahodí. Tisk a stažení fungují stejně jako u běžného listu; stažený soubor má název `blank_setup_sheet.html`.

Podporované kódování exportu: windows-1250 (výchozí kódování VISI v české verzi Windows) a UTF-8. Kódování se rozpozná automaticky.

## <a id="bezpecnost"></a>🔒 Bezpečnost a ochrana dat

</br>

Export z VISI je zpracováván jako nedůvěryhodný vstup. Aplikace ani stažený seřizovací list nesmí ohrozit počítač, na kterém jsou otevřeny.

| Pravidlo | Technické zajištění |
|---|---|
| 🚫 **Bez síťové komunikace** | `Content-Security-Policy` v obou souborech blokuje veškerou síťovou komunikaci i načítání externích zdrojů. Data z exportu neopouštějí počítač. |
| 🔐 **Jen vlastní skript** | CSP aplikace povoluje pouze skript se shodným otiskem SHA-256. Jakýkoli jiný skript, například vložený z dat, prohlížeč odmítne. |
| 🔤 **Data pouze jako text** | Obsah exportu se do stránky vkládá výhradně jako text, nikoli jako HTML. Kód obsažený v exportu se nespustí. |
| 🖼️ **Obrázky** | Přijímají se pouze soubory PNG (kontrola signatury souboru) do velikosti 10 MB, všechny obrázky listu dohromady do 100 MB. Obrázky jsou vloženy přímo do seřizovacího listu. |
| 🧯 **Odolnost proti zahlcení** | Počet načítaných souborů (500), počet spojovaných listů (20), velikost souboru exportu (50 MB) a počet procházených podsložek (200) jsou omezeny. Čtení čísel z exportu probíhá v lineárním čase, takže ani podvržená dlouhá hodnota stránku nezablokuje. |
| 📄 **Stažený list** | Neobsahuje skripty ani odkazy; slouží pouze k zobrazení a tisku. Data pro pozdější editaci jsou v komentáři HTML jako čitelný JSON se znaky `<` a `>` zapsanými jako `\u003c` a `\u003e`, takže komentář nelze předčasně ukončit a data neobsahují žádné HTML. |
| ✏️ **Editace staženého listu** | Otevíraný list se zpracovává jako nedůvěryhodný vstup: HTML se nerozebírá, čtou se jen data v komentáři a obrázky podle pevného vzoru. Data procházejí kontrolou typů, délek a počtů, obrázky znovu kontrolou PNG a limitů. Do stránky se vkládá pouze text. |
| 📝 **Šablona reportu** | `data_export_report.htm` obsahuje pouze prostý text a proměnné VISI, bez skriptů, odkazů a atributů. |
| 🕶️ **Skrytí interních údajů** | Volba **Vynechat ze souboru – název projektu, adresář projektu a jméno autora** odstraní ze staženého listu i z jeho dat název projektu (často skutečné číslo zakázky nebo dílu), cestu k projektu (často obsahuje uživatelské jméno nebo název serveru) a jméno autora. Název staženého souboru, který jinak vychází z názvu projektu, se nahradí neutrálním `anonymized_setup_sheet.html`. Stejná volba v části **Vynechat z tisku** údaje skryje jen v náhledu a v tisku. |
| 💾 **Žádné ukládání dat** | Aplikace nepoužívá cookies ani úložiště prohlížeče. Jediným zápisem na disk je stažení listu na pokyn uživatele. |

Dodržení pravidel ověřují automatické testy v `test/security.test.js`, které se spouštějí před každým commitem.

<details>
<summary>Rozsah bezpečnostních testů</summary>

</br>

| Test | Ověřovaná vlastnost |
|---|---|
| 🛡️ **CSP aplikace** | Pravidla CSP odpovídají specifikaci, skript je povolen pouze otiskem SHA-256 a pravidla se uplatní před načtením stylů a skriptu |
| 🌐 **Externí zdroje** | Stránka neobsahuje internetové adresy, externí soubory, rizikové značky (`iframe`, `form`, `svg` aj.) ani obsluhy událostí typu `onclick` |
| 🧑‍💻 **Kód skriptu** | Skript nekomunikuje po síti, nespouští text jako kód, neukládá data v prohlížeči a nepřistupuje k disku ani ke schránce |
| 🧱 **Tvorba prvků** | Prvky stránky vznikají pouze z povoleného seznamu značek; jediným odkazem je tlačítko pro stažení |
| 📑 **Ukázkový export** | Náhled i stažený soubor splňují všechna pravidla |
| ☠️ **Podvržený export** | Škodlivý kód v datech, v názvu souboru a v podvržených obrázcích se nespustí a zobrazí se pouze jako text |
| ✏️ **Podvržený list k editaci** | Kód v uložených datech se zobrazí pouze jako text, obrázek SVG místo PNG se nepoužije, data neočekávaného tvaru se odmítnou s hlášením |
| 🐘 **Příliš velký obrázek** | Obrázek nad 10 MB je odmítnut i v případě, že má signaturu PNG; obrázky nad 100 MB dohromady zastaví zpracování s hlášením |
| ⏱️ **Dlouhé hodnoty v exportu** | Číslo o 200 000 číslicích se zpracuje bez zablokování stránky (ochrana proti ReDoS) |
| 📂 **Hluboko vnořená složka** | Složka s více než 200 podsložkami zastaví zpracování se srozumitelným hlášením (v `test/sheet.test.js`) |

</details>

## <a id="technologie"></a>🛠️ Technologie

</br>

| 🎨 Aplikace | 🧪 Testy |
|:---:|:---:|
| ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) | ![Node.js](https://img.shields.io/badge/Node.js_22+-5FA04E?style=flat-square&logo=nodedotjs&logoColor=white) |
| ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) | ![jsdom](https://img.shields.io/badge/jsdom-F7DF1E?style=flat-square&logo=javascript&logoColor=black) |
| ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black) | ![node:test](https://img.shields.io/badge/node:test-339933?style=flat-square&logo=nodedotjs&logoColor=white) |

Aplikace nemá žádné závislosti a nevyžaduje sestavení. Node.js je potřeba pouze pro spuštění testů.

<details>
<summary>Vývoj – testy a struktura projektu</summary>

</br>

```sh
git clone https://github.com/lifeisavictory/SETUP-SHEET.git
cd SETUP-SHEET
npm install     # instalace jsdom pro testy a aktivace pre-commit hooku
npm test        # spuštění funkčních a bezpečnostních testů
npm run example # nové sestavení ukázek výsledku v example/
npm run csp-hash # přepočet otisku skriptu v CSP po změně skriptu v setup_sheet.html
```

| Cesta | Obsah |
|---|---|
| 🧾 `setup_sheet.html` | Celá aplikace (HTML, CSS, JavaScript) |
| 📄 `data_export_report.htm` | Šablona reportu pro VISI |
| 📁 `test_data/` | Testovací data: ukázkový export `generated.htm` a složka `generated_files/` s logem a obrázky, v uspořádání, v jakém je ukládá VISI |
| 📁 `test_data_merge/` | Testovací data pro **Spojení listů**: dva stažené seřizovací listy `ABCD2026_OP10_setup_sheet.html` (20 nástrojů) a `ABCD2026_OP20_setup_sheet.html` (30 nástrojů, z toho 20 shodných s prvním) s obrázky a ručně vyplněnými hodnotami. Shodné nástroje mají záměrné odchylky (jiný zápis průměru a označení, jiné vyložení, výstružník na jiném čísle T a na jeho místě jiný nástroj); obrázky operací jsou zástupné |
| 🧾 `example/generated_setup_sheet.html` | Ukázka výsledku: seřizovací list sestavený z testovacích dat |
| 🧾 `example/merged_setup_sheet.html` | Ukázka výsledku: spojený list sestavený z `test_data_merge/` (párování podle návrhu) |
| 🧪 `test/sheet.test.js` | Funkční testy (nástroje, časy, obrázky, přetažení souborů, stažený list, aktuálnost ukázky výsledku) |
| ⚙️ `test/build_example.js` | Sestavení ukázky výsledku (`npm run example`) |
| ⚙️ `test/csp_hash.js` | Výpočet otisku skriptu pro CSP (`npm run csp-hash`) |
| 🔒 `test/security.test.js` | Bezpečnostní testy |
| 🪝 `.githooks/pre-commit` | Spouští testy před každým commitem; při chybě commit zastaví |
| 🤖 `CLAUDE.md` | Pokyny pro AI asistenta Claude Code |

Změna pořadí polí v šabloně `data_export_report.htm` vyžaduje odpovídající úpravu funkce `parseExport()` v `setup_sheet.html`; shodu ověřuje test v `test/security.test.js`.

Ukázku výsledku je po každé změně `setup_sheet.html` nebo testovacích dat nutné znovu sestavit příkazem `npm run example`; test v `test/sheet.test.js` jinak selže a pre-commit hook commit zastaví. Po každé změně skriptu v `setup_sheet.html` je dále nutné přepočítat otisk v CSP příkazem `npm run csp-hash`; se zastaralým otiskem prohlížeč skript nespustí a test v `test/security.test.js` selže.

Archiv ZIP stažený z GitHubu (*Download ZIP*) obsahuje pouze soubory potřebné ke spuštění, bez testů, ukázkových dat a ukázky výsledku (nastavení v `.gitattributes`).

Zdrojový kód, komentáře a testy jsou v angličtině; uživatelské rozhraní a seřizovací list jsou v češtině.

</details>

## <a id="ai"></a>🤖 Transparentnost — AI a vývoj

</br>

**Veškerý kód projektu vytvořil AI asistent [Claude Code](https://claude.com/claude-code) společnosti Anthropic pod vedením a s kontrolou autora.** Týká se to kódu aplikace, šablony, testů i dokumentace včetně tohoto README.

| Autor | Podíl na vývoji |
|---|---|
| **lifeisavictory** | ✅ Zadání a požadavky, ukázková data z VISI, rozhodnutí o postupu (uložení exportu do složky s obrázky, bezpečnostní požadavky, licence), kontrola a schválení všech změn |
| **AI Claude Code** | 🤖 Návrh a implementace kódu, testů a dokumentace, bezpečnostní kontrola, ověření změn automatickými testy |

Commity vytvořené za účasti AI obsahují v popisu řádek `Co-Authored-By: Claude`. Pokyny, podle kterých AI v projektu pracuje, jsou v souboru [`CLAUDE.md`](CLAUDE.md).

| Upozornění | |
|---|---|
| ⚠️ **Možné chyby** | Kód vytvořený AI může obsahovat chyby stejně jako kód napsaný člověkem. Vytvořený seřizovací list je proto nutné vždy zkontrolovat (viz upozornění pod nadpisem). |
| 🔌 **Bez AI za běhu** | Aplikace AI nevyužívá. Při jejím používání nejsou žádná data odesílána, a to ani AI službám. |

Upozornění je uvedeno také na začátku zdrojového kódu `setup_sheet.html`.

## <a id="licence"></a>📜 Licence

</br>

[MIT](LICENSE) © 2026 lifeisavictory

VISI je produkt společnosti Hexagon. Tento projekt není s výrobcem VISI nijak spojen.

## <a id="autor"></a>👤 Autor

</br>

<div align="center">

**lifeisavictory**

[![GitHub](https://img.shields.io/badge/GitHub-lifeisavictory-181717?style=for-the-badge&logo=github)](https://github.com/lifeisavictory)

</div>

<img src="https://capsule-render.vercel.app/api?type=waving&color=2B5288&height=80&section=footer" alt="Footer" width="100%"/>

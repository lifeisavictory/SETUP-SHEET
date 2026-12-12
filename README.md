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

## 📌 O projektu

</br>

Aplikace zpracuje export CAM systému **VISI** a sestaví z něj **seřizovací list** pro seřízení stroje. Výstup lze vytisknout, uložit jako PDF nebo stáhnout jako samostatný soubor HTML.

Aplikace je tvořena jedním souborem HTML a běží výhradně v prohlížeči. Nevyžaduje instalaci ani server a nekomunikuje po síti.

## 📋 Obsah seřizovacího listu

</br>

| Část | Obsah |
|---|---|
| 🏷️ **Hlavička projektu** | Název projektu, autor, datum, adresář projektu, postprocesor, popis stroje, nástrojová knihovna, logo |
| ✍️ **Pole pro ruční vyplnění** | Čísla programů, poznámka, TK / TC / TP |
| 🔩 **Blok nástroje** | Parametry nástroje (označení, průměr, poloměr zaoblení rohu, délka, vyložení, užitečná délka), celkový čas operací a tabulka operací (typ operace, chlazení, otáčky, posuv, přídavek na boku a na dně, Min Z, čas, popis). Nástroje jsou řazeny podle čísla T. |
| ⏱️ **Celkový čas** | Celkový čas projektu podle VISI |
| 🖼️ **Příloha s obrázky** | Obrázky operací ve dvou sloupcích; příloha začíná vždy na nové stránce |

Ukázka výsledku sestavená z testovacích dat: [`example/generated_setup_sheet.html`](example/generated_setup_sheet.html). GitHub zobrazuje soubor HTML jako zdrojový text; pro zobrazení listu je nutné soubor stáhnout (*Download raw file*) a otevřít v prohlížeči.

## ✅ Požadavky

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

## 🚀 Postup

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
| 2️⃣ | **Otevřete soubor `setup_sheet.html`** v prohlížeči. |
| 3️⃣ | **Označte soubor `<projekt>.htm` a složku `<projekt>_files` a přetáhněte je najednou do okna aplikace.** Lze přetáhnout i nadřazenou složku, ve které obojí leží, nebo ji vybrat tlačítkem *Vybrat složku…*. Pokud prohlížeč přetažení složky nepovolí, aplikace zobrazí hlášení; v takovém případě použijte tlačítko. |
| 4️⃣ | **Zkontrolujte stavová hlášení** nad náhledem: počet nalezených nástrojů, operací a obrázků a upozornění na chybějící soubory. Zelené hlášení potvrzuje úspěch, žluté upozorňuje, že se část nepovedla (např. chybí logo nebo obrázky), červené oznamuje chybu (soubory nelze načíst nebo zpracování selhalo). |
| 5️⃣ | Pro tisk použijte tlačítko **Tisk / uložit jako PDF**, pro uložení tlačítko **Stáhnout HTML**. Stažený soubor `<projekt>_setup_sheet.html` obsahuje obrázky v textové podobě a lze jej archivovat nebo předat bez dalších souborů. Před předáním listu mimo firmu lze zaškrtnout volbu **Skrýt název projektu, adresář projektu a jméno autora**; tyto údaje se pak nezobrazí v náhledu, v tisku ani ve staženém souboru a stažený soubor dostane neutrální název `anonymized_setup_sheet.html`. |

**Prázdný list pro ručně přidané nástroje:** bez načtení exportu lze pod oblastí pro přetažení zadat počet nástrojů (1–30, výchozí 1) a použít tlačítko **Vytvořit prázdný list**. Vznikne list s prázdnými bloky nástrojů (parametry a šest řádků operací) k ručnímu vyplnění, bez celkového času a obrázků. Hlavička projektu, čísla programů, poznámka a pole TK/TC/TP se vloží prázdné pouze při zaškrtnutí volby **s prázdnou hlavičkou**. Pod náhledem prázdného listu je tlačítko **+ Přidat prázdný nástroj**, které na konec listu přidá další blok nástroje (každé stisknutí jeden, nejvýše do 30); tlačítko se netiskne a není součástí staženého listu.

**Vyplnění před tiskem:** hodnoty v listu z exportu i v prázdném listu lze doplnit nebo opravit přímo v náhledu kliknutím do buňky (například poznámku, čísla programů, zápis seřizovny nebo parametry ručně přidaného nástroje). Popisky polí a příloha s obrázky se nemění. Buňky přijímají pouze prostý text; při vložení ze schránky se formátování, odkazy a obrázky nepřevezmou. Vyplněné hodnoty se promítnou do tisku i do staženého souboru, stažený list již upravovat nelze. Při zapnutí volby skrytí údajů zůstanou vyplněné hodnoty zachovány, skryté řádky zůstávají prázdné. Načtením jiného exportu nebo vytvořením nového prázdného listu se vyplněné hodnoty zahodí. Tisk a stažení fungují stejně jako u běžného listu; stažený soubor má název `blank_setup_sheet.html`.

Podporované kódování exportu: windows-1250 (výchozí kódování VISI v české verzi Windows) a UTF-8. Kódování se rozpozná automaticky.

## 🔒 Bezpečnost a ochrana dat

</br>

Export z VISI je zpracováván jako nedůvěryhodný vstup. Aplikace ani stažený seřizovací list nesmí ohrozit počítač, na kterém jsou otevřeny.

| Pravidlo | Technické zajištění |
|---|---|
| 🚫 **Bez síťové komunikace** | `Content-Security-Policy` v obou souborech blokuje veškerou síťovou komunikaci i načítání externích zdrojů. Data z exportu neopouštějí počítač. |
| 🔐 **Jen vlastní skript** | CSP aplikace povoluje pouze skript se shodným otiskem SHA-256. Jakýkoli jiný skript, například vložený z dat, prohlížeč odmítne. |
| 🔤 **Data pouze jako text** | Obsah exportu se do stránky vkládá výhradně jako text, nikoli jako HTML. Kód obsažený v exportu se nespustí. |
| 🖼️ **Obrázky** | Přijímají se pouze soubory PNG (kontrola signatury souboru) do velikosti 10 MB, všechny obrázky listu dohromady do 100 MB. Obrázky jsou vloženy přímo do seřizovacího listu. |
| 🧯 **Odolnost proti zahlcení** | Počet načítaných souborů (100), velikost souboru exportu (50 MB) a počet procházených podsložek (200) jsou omezeny. Čtení čísel z exportu probíhá v lineárním čase, takže ani podvržená dlouhá hodnota stránku nezablokuje. |
| 📄 **Stažený list** | Neobsahuje skripty ani odkazy; slouží pouze k zobrazení a tisku. |
| 📝 **Šablona reportu** | `data_export_report.htm` obsahuje pouze prostý text a proměnné VISI, bez skriptů, odkazů a atributů. |
| 🕶️ **Skrytí interních údajů** | Volba **Skrýt název projektu, adresář projektu a jméno autora** odstraní z listu název projektu (často skutečné číslo zakázky nebo dílu), cestu k projektu (často obsahuje uživatelské jméno nebo název serveru) a jméno autora. Název staženého souboru, který jinak vychází z názvu projektu, se nahradí neutrálním `anonymized_setup_sheet.html`. |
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
| 🐘 **Příliš velký obrázek** | Obrázek nad 10 MB je odmítnut i v případě, že má signaturu PNG; obrázky nad 100 MB dohromady zastaví zpracování s hlášením |
| ⏱️ **Dlouhé hodnoty v exportu** | Číslo o 200 000 číslicích se zpracuje bez zablokování stránky (ochrana proti ReDoS) |
| 📂 **Hluboko vnořená složka** | Složka s více než 200 podsložkami zastaví zpracování se srozumitelným hlášením (v `test/sheet.test.js`) |

</details>

## 🛠️ Technologie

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
npm run example # nové sestavení ukázky výsledku example/generated_setup_sheet.html
npm run csp-hash # přepočet otisku skriptu v CSP po změně skriptu v setup_sheet.html
```

| Cesta | Obsah |
|---|---|
| 🧾 `setup_sheet.html` | Celá aplikace (HTML, CSS, JavaScript) |
| 📄 `data_export_report.htm` | Šablona reportu pro VISI |
| 📁 `test_data/` | Testovací data: ukázkový export `generated.htm` a složka `generated_files/` s logem a obrázky, v uspořádání, v jakém je ukládá VISI |
| 🧾 `example/generated_setup_sheet.html` | Ukázka výsledku: seřizovací list sestavený z testovacích dat |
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

## 🤖 Transparentnost — AI a vývoj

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

## 📜 Licence

</br>

[MIT](LICENSE) © 2026 lifeisavictory

VISI je produkt společnosti Hexagon. Tento projekt není s výrobcem VISI nijak spojen.

## 👤 Autor

</br>

<div align="center">

**lifeisavictory**

[![GitHub](https://img.shields.io/badge/GitHub-lifeisavictory-181717?style=for-the-badge&logo=github)](https://github.com/lifeisavictory)

</div>

<img src="https://capsule-render.vercel.app/api?type=waving&color=2B5288&height=80&section=footer" alt="Footer" width="100%"/>

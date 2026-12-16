<img src="https://capsule-render.vercel.app/api?type=waving&color=2B5288&height=120&section=header&text=Se%C5%99izovac%C3%AD%20list%20z%20CAM%20VISI&fontSize=36&fontColor=ffffff&fontAlignY=55&desc=VISI%20%E2%86%92%20HTML%20%7C%20bez%20instalace%20%7C%20bez%20s%C3%ADt%C4%9B&descSize=16&descAlignY=80&descAlign=50" alt="Header" width="100%"/>

<div align="center">

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-3DA639?style=for-the-badge)](LICENSE)
![Claude Code](https://img.shields.io/badge/Vytvo%C5%99eno_s-Claude_Code-D97757?style=for-the-badge&logo=claude&logoColor=white)

🇨🇿 **Česky** | 🇬🇧 [English](README.en.md)

</div>

> [!CAUTION]
> **Vygenerovaný seřizovací list je před použitím nutné zkontrolovat a porovnat s projektem ve VISI, zejména čísla nástrojů, rozměry a časy.**
>
> Software je poskytován bezúplatně, „tak, jak je“, bez záruky jakéhokoli druhu, za podmínek [licence MIT](LICENSE). Odpovědnost za nakládání se staženými soubory a s vytvořenými seřizovacími listy, zejména za jejich kontrolu, použití při seřízení stroje a obrábění a za zpřístupnění dat z exportu třetím osobám, nese uživatel. Autor neodpovídá za škodu ani jinou újmu vzniklou v souvislosti s jejich použitím, a to v rozsahu, v jakém to právní předpisy připouštějí.

<div align="center">
<table>
<tr><th colspan="3">📑 Obsah</th></tr>
<tr>
<td valign="top">
📌 <a href="#o-projektu">O projektu</a><br>
📘 <a href="#dokumentace">Dokumentace</a><br>
🔒 <a href="#bezpecnost">Bezpečnost a ochrana dat</a>
</td>
<td valign="top">
🛠️ <a href="#technologie">Technologie</a><br>
🤖 <a href="#ai">Transparentnost — AI a vývoj</a>
</td>
<td valign="top">
📜 <a href="#licence">Licence</a><br>
👤 <a href="#autor">Autor</a>
</td>
</tr>
</table>
</div>

## <a id="o-projektu"></a>📌 O projektu

</br>

Aplikace zpracuje export CAM systému **VISI** (report operací a nástrojů, ve VISI označovaný jako *tool sheet*) a sestaví z něj **seřizovací list** (*setup sheet*) pro seřízení stroje. Výstup lze vytisknout, uložit jako PDF nebo stáhnout jako samostatný soubor HTML.

Aplikace je tvořena jedním souborem HTML a běží výhradně v prohlížeči. Nevyžaduje instalaci ani server a nekomunikuje po síti.

Ukázka výsledku sestavená z testovacích dat: [`example/generated_setup_sheet.html`](example/generated_setup_sheet.html), spojený list z `test_data_merge/`: [`example/merged_setup_sheet.html`](example/merged_setup_sheet.html). GitHub zobrazuje soubor HTML jako zdrojový text; pro zobrazení listu je nutné soubor stáhnout (*Download raw file*) a otevřít v prohlížeči.

## <a id="dokumentace"></a>📘 Dokumentace

</br>

<div align="center">

| 📘 [Návod k použití](docs/user-guide.md) | 📚 [Reference](docs/reference.md) | 📝 [Záznam změn](CHANGELOG.md) | 🛡️ [Bezpečnostní pravidla](SECURITY.md) |
|:---:|:---:|:---:|:---:|
| postup, funkce, tisk a uložení, instalace, řešení potíží | ovládací prvky, volby, limity, šablona, formát dat | změny aplikace | hlášení bezpečnostních chyb |

Přehled dokumentace: [docs/README.md](docs/README.md). Celá dokumentace je česky i anglicky; v archivu ZIP je jako stránky HTML pro prohlížeč (vstupní stránka `Dokumentace.html`).

</div>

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
npm run docs    # nové sestavení dokumentace HTML (Dokumentace.html, docs/*.html) z Markdownu
npm run csp-hash # přepočet otisku skriptu v CSP po změně skriptu v setup_sheet.html
```

| Cesta | Obsah |
|---|---|
| 🧾 `setup_sheet.html` | Celá aplikace (HTML, CSS, JavaScript) |
| 📄 `data_export_report.htm` | Šablona reportu pro VISI |
| 📖 `docs/` | Dokumentace (česky a anglicky): rozcestník `README.md`, návod `user-guide.md`, reference `reference.md`. Stránky HTML pro archiv ZIP (`Dokumentace.html`, `docs/*.html`) z nich vytváří `npm run docs`; soubory Markdown jsou jen na GitHubu. Výjimkou je místní deník `docs/session-log.md`, který do repozitáře nepatří |
| 📝 `CHANGELOG.md`, `CHANGELOG.en.md` | Záznam změn podle Keep a Changelog |
| 🛡️ `SECURITY.md` | Bezpečnostní pravidla a hlášení chyb |
| 📁 `test_data/` | Testovací data: ukázkový export `generated.htm` a složka `generated_files/` s logem a obrázky, v uspořádání, v jakém je ukládá VISI |
| 📁 `test_data_merge/` | Testovací data pro **Spojení listů**: dva stažené seřizovací listy `ABCD2026_OP10_setup_sheet.html` (20 nástrojů) a `ABCD2026_OP20_setup_sheet.html` (30 nástrojů, z toho 20 shodných s prvním) s obrázky a ručně vyplněnými hodnotami. Shodné nástroje mají záměrné odchylky (jiný zápis průměru a označení, jiné vyložení, výstružník na jiném čísle T a na jeho místě jiný nástroj); obrázky operací jsou zástupné |
| 🧾 `example/generated_setup_sheet.html` | Ukázka výsledku: seřizovací list sestavený z testovacích dat |
| 🧾 `example/merged_setup_sheet.html` | Ukázka výsledku: spojený list sestavený z `test_data_merge/` (párování podle návrhu) |
| 🧪 `test/sheet.test.js` | Funkční testy (nástroje, časy, obrázky, přetažení souborů, stažený list, aktuálnost ukázky výsledku) |
| ⚙️ `test/build_example.js` | Sestavení ukázky výsledku (`npm run example`) |
| ⚙️ `test/build_docs.js` | Sestavení dokumentace HTML z Markdownu (`npm run docs`) |
| ⚙️ `test/csp_hash.js` | Výpočet otisku skriptu pro CSP (`npm run csp-hash`) |
| 🔒 `test/security.test.js` | Bezpečnostní testy |
| 🪝 `.githooks/pre-commit` | Spouští testy před každým commitem; při chybě commit zastaví |
| 🤖 `CLAUDE.md` | Pokyny pro AI asistenta Claude Code |

Změna pořadí polí v šabloně `data_export_report.htm` vyžaduje odpovídající úpravu funkce `parseExport()` v `setup_sheet.html`; shodu ověřuje test v `test/security.test.js`.

Ukázku výsledku je po každé změně `setup_sheet.html` nebo testovacích dat nutné znovu sestavit příkazem `npm run example`; test v `test/sheet.test.js` jinak selže a pre-commit hook commit zastaví. Po každé změně skriptu v `setup_sheet.html` je dále nutné přepočítat otisk v CSP příkazem `npm run csp-hash`; se zastaralým otiskem prohlížeč skript nespustí a test v `test/security.test.js` selže.

Archiv ZIP stažený z GitHubu (*Download ZIP*) obsahuje pouze soubory potřebné ke spuštění a dokumentaci jako stránky HTML, bez souborů Markdown, testů, ukázkových dat a ukázky výsledku (nastavení v `.gitattributes`).

Zdrojový kód, komentáře a testy jsou v angličtině; uživatelské rozhraní a seřizovací list jsou v češtině.

</details>

## <a id="ai"></a>🤖 Transparentnost — AI a vývoj

</br>

**Veškerý kód projektu vytvořil AI asistent [Claude Code](https://claude.com/claude-code) společnosti Anthropic pod vedením a s kontrolou autora.** Týká se to kódu aplikace, šablony, testů i dokumentace včetně tohoto README.

| Autor | Podíl na vývoji |
|---|---|
| **lifeisavictory** | ✅ Zadání a požadavky, ukázková data z VISI, rozhodnutí o postupu (uložení exportu do složky s obrázky, bezpečnostní požadavky, licence), kontrola a schválení všech změn |
| **AI Claude Code** | 🤖 Návrh a implementace kódu, testů a dokumentace, bezpečnostní kontrola, ověření změn automatickými testy |

| Upozornění | |
|---|---|
| ⚠️ **Možné chyby** | Kód vytvořený AI může obsahovat chyby stejně jako kód napsaný člověkem. Vytvořený seřizovací list je proto nutné vždy zkontrolovat (viz upozornění pod nadpisem). |
| 🔌 **Bez AI za běhu** | Aplikace AI nevyužívá. Při jejím používání nejsou žádná data odesílána, a to ani AI službám. |

Upozornění je uvedeno také na začátku zdrojového kódu `setup_sheet.html`.

## <a id="licence"></a>📜 Licence

</br>

[MIT](LICENSE) © 2026 lifeisavictory

Při dalším použití, úpravě nebo šíření softwaru nebo jeho podstatné části je podle licence nutné zachovat oznámení o autorských právech a text licence. Oznámení uvádí autora a odkaz na původní projekt:

```text
Copyright (c) 2026 lifeisavictory (https://github.com/lifeisavictory/SETUP-SHEET)
```

VISI je produkt společnosti Hexagon. Tento projekt není s výrobcem VISI nijak spojen.

## <a id="autor"></a>👤 Autor

</br>

<div align="center">

**lifeisavictory**

[![GitHub](https://img.shields.io/badge/GitHub-lifeisavictory-181717?style=for-the-badge&logo=github)](https://github.com/lifeisavictory)

</div>

<img src="https://capsule-render.vercel.app/api?type=waving&color=2B5288&height=80&section=footer" alt="Footer" width="100%"/>

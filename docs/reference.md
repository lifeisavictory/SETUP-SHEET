<div align="center">

🇨🇿 **Česky** | 🇬🇧 [English](reference.en.md)

</div>

# 📚 Reference – Seřizovací list z CAM VISI

Přehled ovládacích prvků, voleb, souborů, limitů a formátů aplikace `setup_sheet.html`. Postup práce popisuje [návod k použití](user-guide.md), přehled dokumentace je v [rozcestníku](README.md).

| | | |
|---|---|---|
| 1. [Ovládací prvky](#ovladaci-prvky) | 4. [Názvy souborů](#nazvy-souboru) | 7. [Data ve staženém listu](#data) |
| 2. [Volby tisku a uložení](#volby) | 5. [Limity](#limity) | 8. [Kódování](#kodovani) |
| 3. [Obsah seřizovacího listu](#obsah-listu) | 6. [Šablona reportu](#sablona) | |

## <a id="ovladaci-prvky"></a>1. Ovládací prvky

| Prvek | Kde | Funkce |
|---|---|---|
| **verze X.Y.Z** | horní pruh, vedle nadpisu | Číslo verze aplikace podle [záznamu změn](../CHANGELOG.md). |
| **List z reportu** | menu | Výchozí položka: sestavení listu z exportu VISI (přetažením nebo tlačítky **Vybrat soubory…** a **Vybrat složku…**). |
| **Prázdný list** | menu | Prázdné bloky nástrojů k ručnímu vyplnění: počet 1–30, volba **s prázdnou hlavičkou**, tlačítko **Vytvořit prázdný list**. |
| **Editace listu** | menu | Otevření dříve staženého listu (přetažením nebo tlačítkem **Vybrat list…**). |
| **Spojení listů** | menu | Spojení více stažených listů (přetažením nebo tlačítky **Vybrat listy…** a **Vybrat složku…**). |
| **Párování nástrojů** | Spojení listů | Tabulka nástrojů všech listů s rozbalovacím seznamem bloku (čísla bloků se po přesunu nemění, prázdný blok zůstává v seznamu); tlačítko **Sestavit spojený list**. Netiskne se. |
| **Hotový list** | pod panelem | Karty s tlačítky **Tisk / uložit jako PDF** a **Stáhnout HTML** a s volbami **Vynechat z tisku** a **Vynechat ze souboru**. |
| **+ Přidat prázdný nástroj** | pod náhledem prázdného listu | Přidá na konec listu další blok nástroje; netiskne se. |
| **Pokračovat bez uložení** / **Zpět k listu** | pod menu | Upozornění před ztrátou neuloženého listu. |
| Buňky náhledu | náhled | Kliknutím lze doplnit nebo opravit hodnotu (jen prostý text); popisky, čísla operací a příloha s obrázky se nemění. |

## <a id="volby"></a>2. Volby tisku a uložení

| Volba | Vynechat z tisku (náhled, tisk, PDF) | Vynechat ze souboru (stažený list) | Nabízí se |
|---|---|---|---|
| název projektu, adresář projektu a jméno autora | buňky jsou prázdné, v legendě spojeného listu chybí názvy listů | údaje se ze souboru i z jeho dat odstraní, soubor se jmenuje `anonymized_setup_sheet.html` | list z reportu, spojený list |
| obrázky operací | příloha s obrázky se skryje | příloha se ze souboru odstraní, data mají `images: false` | list s přílohou obrázků |
| časy | sloupec *Čas posuvu* a celkový čas nástroje zůstanou prázdné, celkový čas listu se vynechá | časy se ze souboru i z dat odstraní (prázdné buňky, popisky zůstávají) | list z reportu, spojený list |

Volby platí do přepnutí na jinou položku menu, pak se zruší. Volby **Vynechat z tisku** stažený soubor nemění; volby **Vynechat ze souboru** nemění náhled. Co se vynechá ze souboru, nevrátí ani **Editace listu** ani **Spojení listů**.

## <a id="obsah-listu"></a>3. Obsah seřizovacího listu

| Část | Obsah |
|---|---|
| 🏷️ Hlavička projektu | název projektu, autor, datum, adresář projektu, postprocesor, popis stroje, nástrojová knihovna, logo |
| ✍️ Pole pro ruční vyplnění | čísla programů, poznámka, TK / TC / TP; ve spojeném listu navíc řádek **Spojené listy** (legenda) |
| 🔩 Blok nástroje | hlavička (popisek T, číslo T, název), parametry (označení, průměr, poloměr zaoblení rohu, délka, vyložení, užitečná délka), materiál nástroje, celkový čas, zápis seřizovny a tabulka operací (číslo, operace, chlazení, otáčky, posuv, přídavek bok a dno, Min Z, čas posuvu, popis) |
| ⏱️ Celkový čas | celkový čas projektu podle VISI (ve spojeném listu součet listů) |
| 🔖 Verze aplikace | poslední řádek před přílohou: *Vytvořeno aplikací Seřizovací list, verze X.Y.Z.*; ve spojeném listu i verze spojených listů (např. *Spojené listy vytvořeny ve verzi 2.0.0 (listy 1, 2).*); tiskne se vždy |
| 🖼️ Příloha s obrázky | obrázky operací ve dvou sloupcích, vždy od nové stránky |

Nástroje jsou seřazeny podle čísla T. Číslo operace odpovídá pořadí v exportu (ve spojeném listu *číslo listu / původní číslo*, např. `2/1`) a páruje operaci s obrázkem `operation_image<číslo>.png`.

## <a id="nazvy-souboru"></a>4. Názvy souborů

| Soubor | Vznik |
|---|---|
| `<projekt>.htm` + `<projekt>_files/` | export z VISI (`logo.png`, `operation_image<N>.png`) |
| `<projekt>_setup_sheet.html` | stažený list z reportu |
| `anonymized_setup_sheet.html` | stažený list s volbou **Vynechat ze souboru** – název projektu… |
| `blank_setup_sheet.html` | stažený prázdný list |
| `merged_setup_sheet.html` | stažený spojený list |

Soubory končící `_setup_sheet.html` aplikace v **List z reportu** nepovažuje za export.

## <a id="limity"></a>5. Limity

| Limit | Hodnota |
|---|---|
| Počet načítaných souborů | 500 |
| Velikost čteného souboru | 50 MB |
| Velikost jednoho obrázku (jen PNG) | 10 MB |
| Všechny obrázky listu dohromady | 100 MB |
| Procházené podsložky přetažené složky | 200 |
| Spojované listy najednou | 20 |
| Operace v listu (i ve spojeném) | 5000 |
| Délka jednoho textu v datech listu | 5000 znaků |
| Bloky prázdného listu / řádky operací v bloku | 30 / 6 |

Překročení limitu aplikace ohlásí a list nesestaví.

## <a id="sablona"></a>6. Šablona reportu

Šablona `data_export_report.htm` určuje řádek projektu `PRJ|…` a pro každou operaci řádek `OP|…`. Pořadí polí musí odpovídat aplikaci; šablonu proto neměňte.

| Řádek PRJ | Proměnná VISI | V listu |
|---|---|---|
| 1 | `Prj_Remark` | Název projektu |
| 2 | `Prj_Author` | Jméno autora |
| 3 | `Prj_CreationDate` | Datum |
| 4 | `Prj_Wkf_Path` | Adresář projektu |
| 5 | `NCM_PostProcessorName` | Postprocesor |
| 6 | `NCM_MachineDescription` | Popis stroje |
| 7 | `Prj_ToolsListRemark` | Nástrojová knihovna |
| 8 | `Prj_GEN_Feed_Time` | Celkový čas |
| 9 | `Visilogo` | cesta k logu (jen pro nalezení souboru, do listu se nezapisuje) |

| Řádek OP | Proměnná VISI | V listu |
|---|---|---|
| 1 | `Tool_StorePos` | číslo T |
| 2 | `Tool_SubType_String` | typ nástroje (nezobrazuje se) |
| 3 | `Tool_InternalCode1` | Int.označ.1 a název nástroje |
| 4 | `Tool_Diameter` | Průměr |
| 5 | `Tool_CornerRadius` | Poloměr zaoblení rohu |
| 6 | `Tool_Length` | Délka nástroje |
| 7 | `ToolHld_Presetting` | Vyložení |
| 8 | `Tool_UsableLength` | Užitečná délka |
| 9 | `GEN_OpType` | Operace |
| 10 | `Cc_Coolant_Name` | Chlazení |
| 11 | `Cc_SpindleSpeed` | Otáčky |
| 12 | `Cc_Feedrates1` | Posuv |
| 13 | `GEN_SideAllowance` | Přídavek bok |
| 14 | `GEN_BottomAllowance` | Přídavek dno |
| 15 | `GEN_MinZ` | Min Z |
| 16 | `Tp_FeedTime` | Čas posuvu |
| 17 | `Operation_Remark` | popis operace (nepovinný) |

Čísla se čtou jen s desetinnou tečkou; operace se seskupují do nástrojů podle čísla T, označení a průměru.

## <a id="data"></a>7. Data ve staženém listu

Na konci staženého listu je komentář HTML `<!-- SETUP-SHEET-DATA v3 … -->` s obsahem listu jako čitelným JSON (jeden řádek na hlavičku, nástroj a operaci). **Editace listu** a **Spojení listů** čtou jen tato data a obrázky; HTML listu se nečte.

| Klíč | Obsah |
|---|---|
| `v`, `app`, `kind` | verze formátu (3), verze aplikace, která soubor vytvořila (`X.Y.Z`, mezi vydáními ve vývojové větvi `X.Y.Z+dev`), a druh listu: `report`, `merged`, `blank` |
| `name`, `logo`, `images` | začátek názvu souboru, zda list má logo a přílohu s obrázky (ne u prázdného listu) |
| `sources` | jen spojený list: `{ sheet, name, programs, app }` pro legendu **Spojené listy** a verze spojených listů |
| `header` | `project`, `author`, `date`, `folder`, `postprocessor`, `machine`, `library`, `totalTime` (u prázdného listu jen s hlavičkou) |
| `notes` | `programs`, `note`, `tk`, `tc`, `tp` |
| `tools[]` | `t`, `name`, `code`, `diameter`, `radius`, `length`, `overhang`, `usableLength`, `material`, `totalTime`, `memo`, `ops[]` |
| `ops[]` | `no` (číslo operace; ve spojeném listu text `list/číslo`, v prázdném listu text prvního sloupce), `operation`, `coolant`, `spindleSpeed`, `feedRate`, `sideAllowance`, `bottomAllowance`, `minZ`, `time`, `description`, případně `noImage` |

Data obsahují jen to, co list ukazuje: opravená hodnota nahradí hodnotu z exportu, původní hodnoty se neukládají. Znaky `<` a `>` jsou zapsané jako `<` a `>`. Obrázky se do dat nekopírují; jsou v listu jako `<img … alt="Operace N">` a `alt="Logo"`. List se starší verzí dat (`v1`, `v2` – aplikace do verze 1.1.0) aplikace odmítne s hlášením.

## <a id="kodovani"></a>8. Kódování

Export se čte v kódování podle značky BOM, jinak jako UTF-8 a při neplatném UTF-8 jako windows-1250 (výchozí kódování VISI v české verzi Windows). Stažený list je vždy v UTF-8.

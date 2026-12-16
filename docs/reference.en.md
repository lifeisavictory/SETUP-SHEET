<div align="center">

🇨🇿 [Česky](reference.md) | 🇬🇧 **English**

</div>

# 📚 Reference – Setup Sheet from CAM VISI

An overview of the controls, options, files, limits and formats of the `setup_sheet.html` application. The way of working is described in the [user guide](user-guide.en.md); the documentation overview is in the [index](README.en.md). The user interface is in Czech; its labels are given in Czech with a translation in parentheses.

| | | |
|---|---|---|
| 1. [Controls](#controls) | 4. [File names](#file-names) | 7. [Data in the downloaded sheet](#data) |
| 2. [Print and save options](#options) | 5. [Limits](#limits) | 8. [Encoding](#encoding) |
| 3. [Setup sheet contents](#sheet-contents) | 6. [Report template](#template) | |

## <a id="controls"></a>1. Controls

| Control | Where | Function |
|---|---|---|
| **verze X.Y.Z** (version X.Y.Z) | top bar, next to the title | Version number of the application according to the [changelog](../CHANGELOG.en.md). |
| **List z reportu** (Sheet from a report) | menu | Default item: builds a sheet from a VISI export (by dragging or with the **Vybrat soubory…** (Select files…) and **Vybrat složku…** (Select folder…) buttons). |
| **Prázdný list** (Empty sheet) | menu | Empty tool blocks to fill in by hand: count 1–30, option **s prázdnou hlavičkou** (with an empty header), button **Vytvořit prázdný list** (Create empty sheet). |
| **Editace listu** (Sheet editing) | menu | Opens a sheet downloaded earlier (by dragging or with the **Vybrat list…** (Select sheet…) button). |
| **Spojení listů** (Merging sheets) | menu | Merges several downloaded sheets (by dragging or with the **Vybrat listy…** (Select sheets…) and **Vybrat složku…** (Select folder…) buttons). |
| **Párování nástrojů** (Tool pairing) | Merging sheets | Table of the tools of all sheets with a drop-down list of the block (block numbers do not change after a move, an empty block stays in the list); button **Sestavit spojený list** (Build merged sheet). Not printed. |
| **Hotový list** (Finished sheet) | under the panel | Cards with the **Tisk / uložit jako PDF** (Print / save as PDF) and **Stáhnout HTML** (Download HTML) buttons and the **Vynechat z tisku** (Leave out of the print) and **Vynechat ze souboru** (Leave out of the file) options. |
| **+ Přidat prázdný nástroj** (+ Add empty tool) | under the preview of an empty sheet | Adds another tool block at the end of the sheet; not printed. |
| **Pokračovat bez uložení** (Continue without saving) / **Zpět k listu** (Back to the sheet) | under the menu | Warning before an unsaved sheet is lost. |
| Preview cells | preview | A click allows a value to be completed or corrected (plain text only); labels, operation numbers and the image appendix cannot be changed. |

## <a id="options"></a>2. Print and save options

| Option | Vynechat z tisku (Leave out of the print: preview, print, PDF) | Vynechat ze souboru (Leave out of the file: downloaded sheet) | Offered for |
|---|---|---|---|
| project name, project folder and author name | the cells are empty; the legend of a merged sheet has no sheet names | the details are removed from the file and its data; the file is named `anonymized_setup_sheet.html` | sheet from a report, merged sheet |
| operation images | the image appendix is hidden | the appendix is removed from the file; the data have `images: false` | sheet with an image appendix |
| times | the *Čas posuvu* (Feed time) column and the tool totals stay empty, the sheet total is left out | the times are removed from the file and the data (empty cells, the labels stay) | sheet from a report, merged sheet |

The options apply until another menu item is chosen; then they are cleared. The **Vynechat z tisku** (Leave out of the print) options do not change the downloaded file; the **Vynechat ze souboru** (Leave out of the file) options do not change the preview. What is left out of the file is not brought back by **Editace listu** (Sheet editing) or **Spojení listů** (Merging sheets).

## <a id="sheet-contents"></a>3. Setup sheet contents

| Part | Content |
|---|---|
| 🏷️ Project header | project name, author, date, project folder, post-processor, machine description, tool library, logo |
| ✍️ Fields for manual entry | program numbers, note, TK / TC / TP; in a merged sheet also the **Spojené listy** (Merged sheets) row (legend) |
| 🔩 Tool block | header (label T, T number, name), parameters (code, diameter, corner radius, length, overhang, usable length), tool material, total time, setup shop record and the table of operations (number, operation, coolant, spindle speed, feed rate, side and bottom allowance, Min Z, feed time, description) |
| ⏱️ Total time | total project time according to VISI (in a merged sheet the sum of the sheets) |
| 🔖 Application version | the last line before the appendix: *Vytvořeno aplikací Seřizovací list, verze X.Y.Z.* (Made by the Setup sheet application, version X.Y.Z.); in a merged sheet also the versions of the merged sheets (e.g. *Spojené listy vytvořeny ve verzi 2.0.0 (listy 1, 2).*); always printed |
| 🖼️ Image appendix | operation images in two columns, always starting on a new page |

Tools are sorted by T number. The operation number follows the order in the export (in a merged sheet *sheet number / original number*, e.g. `2/1`) and pairs the operation with the `operation_image<number>.png` image.

## <a id="file-names"></a>4. File names

| File | Origin |
|---|---|
| `<project>.htm` + `<project>_files/` | VISI export (`logo.png`, `operation_image<N>.png`) |
| `<project>_setup_sheet.html` | downloaded sheet from a report |
| `anonymized_setup_sheet.html` | downloaded sheet with **Vynechat ze souboru** (Leave out of the file) – project name… |
| `blank_setup_sheet.html` | downloaded empty sheet |
| `merged_setup_sheet.html` | downloaded merged sheet |

Files ending in `_setup_sheet.html` are not taken as an export in **List z reportu** (Sheet from a report).

## <a id="limits"></a>5. Limits

| Limit | Value |
|---|---|
| Number of files loaded | 500 |
| Size of a file read | 50 MB |
| Size of one image (PNG only) | 10 MB |
| All images of a sheet together | 100 MB |
| Subfolders walked in a dragged folder | 200 |
| Sheets merged at once | 20 |
| Operations in a sheet (merged as well) | 5000 |
| Length of one text in the sheet data | 5000 characters |
| Blocks of an empty sheet / operation rows per block | 30 / 6 |

When a limit is exceeded, the application reports it and does not build the sheet.

## <a id="template"></a>6. Report template

The `data_export_report.htm` template defines the project line `PRJ|…` and, for each operation, an `OP|…` line. The order of the fields must match the application; the template should therefore not be changed.

| PRJ field | VISI variable | In the sheet |
|---|---|---|
| 1 | `Prj_Remark` | Název projektu (Project name) |
| 2 | `Prj_Author` | Jméno autora (Author name) |
| 3 | `Prj_CreationDate` | Datum (Date) |
| 4 | `Prj_Wkf_Path` | Adresář projektu (Project folder) |
| 5 | `NCM_PostProcessorName` | Postprocesor (Post-processor) |
| 6 | `NCM_MachineDescription` | Popis stroje (Machine description) |
| 7 | `Prj_ToolsListRemark` | Nástrojová knihovna (Tool library) |
| 8 | `Prj_GEN_Feed_Time` | Celkový čas (Total time) |
| 9 | `Visilogo` | path of the logo (only for finding the file, not written into the sheet) |

| OP field | VISI variable | In the sheet |
|---|---|---|
| 1 | `Tool_StorePos` | T number |
| 2 | `Tool_SubType_String` | tool type (not shown) |
| 3 | `Tool_InternalCode1` | Int.označ.1 (code) and tool name |
| 4 | `Tool_Diameter` | Průměr (Diameter) |
| 5 | `Tool_CornerRadius` | Poloměr zaoblení rohu (Corner radius) |
| 6 | `Tool_Length` | Délka nástroje (Tool length) |
| 7 | `ToolHld_Presetting` | Vyložení (Overhang) |
| 8 | `Tool_UsableLength` | Užitečná délka (Usable length) |
| 9 | `GEN_OpType` | Operace (Operation) |
| 10 | `Cc_Coolant_Name` | Chlazení (Coolant) |
| 11 | `Cc_SpindleSpeed` | Otáčky (Spindle speed) |
| 12 | `Cc_Feedrates1` | Posuv (Feed rate) |
| 13 | `GEN_SideAllowance` | Přídavek bok (Side allowance) |
| 14 | `GEN_BottomAllowance` | Přídavek dno (Bottom allowance) |
| 15 | `GEN_MinZ` | Min Z |
| 16 | `Tp_FeedTime` | Čas posuvu (Feed time) |
| 17 | `Operation_Remark` | operation description (optional) |

Numbers are read with a decimal point only; operations are grouped into tools by T number, code and diameter.

## <a id="data"></a>7. Data in the downloaded sheet

At the end of a downloaded sheet, the HTML comment `<!-- SETUP-SHEET-DATA v3 … -->` holds the content of the sheet as readable JSON (one line for the header, each tool and each operation). **Editace listu** (Sheet editing) and **Spojení listů** (Merging sheets) read only these data and the images; the HTML of the sheet is not read.

| Key | Content |
|---|---|
| `v`, `app`, `kind` | format version (3), version of the application that made the file (`X.Y.Z`, between releases in the development branch `X.Y.Z+dev`) and kind of sheet: `report`, `merged`, `blank` |
| `name`, `logo`, `images` | start of the file name, whether the sheet has a logo and an image appendix (not for an empty sheet) |
| `sources` | merged sheet only: `{ sheet, name, programs, app }` for the **Spojené listy** (Merged sheets) legend and the versions of the merged sheets |
| `header` | `project`, `author`, `date`, `folder`, `postprocessor`, `machine`, `library`, `totalTime` (an empty sheet only with the header) |
| `notes` | `programs`, `note`, `tk`, `tc`, `tp` |
| `tools[]` | `t`, `name`, `code`, `diameter`, `radius`, `length`, `overhang`, `usableLength`, `material`, `totalTime`, `memo`, `ops[]` |
| `ops[]` | `no` (operation number; in a merged sheet the text `sheet/number`, in an empty sheet the text of the first column), `operation`, `coolant`, `spindleSpeed`, `feedRate`, `sideAllowance`, `bottomAllowance`, `minZ`, `time`, `description`, possibly `noImage` |

The data contain only what the sheet shows: a corrected value replaces the value from the export; original values are not stored. The characters `<` and `>` are written as `<` and `>`. Images are not copied into the data; they are in the sheet as `<img … alt="Operace N">` and `alt="Logo"`. A sheet with an older data version (`v1`, `v2` – the application up to version 1.1.0) is refused with a message.

## <a id="encoding"></a>8. Encoding

The export is read in the encoding given by a BOM, otherwise as UTF-8 and, if it is not valid UTF-8, as windows-1250 (the default VISI encoding on Czech Windows). The downloaded sheet is always UTF-8.

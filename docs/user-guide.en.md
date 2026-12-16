<div align="center">

🇨🇿 [Česky](user-guide.md) | 🇬🇧 **English**

</div>

# 📘 User guide – Setup Sheet from CAM VISI

> [!CAUTION]
> **The generated setup sheet must be checked against the project in VISI before use, in particular tool numbers, dimensions and times.**
>
> The software is provided free of charge, "as is", without warranty of any kind, under the terms of the [MIT License](../LICENSE). The user is responsible for the handling of downloaded files and generated setup sheets, in particular for checking them, for their use in machine setup and machining, and for disclosing export data to third parties. To the extent permitted by applicable law, the author shall not be liable for any damage or other harm arising in connection with their use.

This guide describes working with the `setup_sheet.html` application. The application is controlled from the top bar with the menu **List z reportu** (Sheet from a report), **Prázdný list** (Empty sheet), **Editace listu** (Sheet editing) and **Spojení listů** (Merging sheets); each item shows its own panel. The user interface and the sheet are in Czech; their labels are given in Czech here with a translation in parentheses. Everything is processed in the open browser only; nothing is sent or stored outside the downloaded file. An overview of the controls, options, limits and formats is in the [reference](reference.en.md), the other documents in the [documentation index](README.en.md).

| | | |
|---|---|---|
| 1. [Procedure – sheet from a report](#sheet-from-a-report) | 5. [Sheet editing](#sheet-editing) | 9. [Installation and requirements](#installation) |
| 2. [Filling in on screen](#filling-in) | 6. [Merging sheets](#merging-sheets) | 10. [Troubleshooting](#troubleshooting) |
| 3. [Printing and saving](#printing-and-saving) | 7. [Unsaved sheet](#unsaved-sheet) |  |
| 4. [Empty sheet](#empty-sheet) | 8. [Security and data protection](#security) |  |

## <a id="sheet-from-a-report"></a>1. Procedure – sheet from a report

First download and prepare the application as described in the chapter [Installation and requirements](#installation).

VISI saves the `<project>.htm` export next to the `<project>_files` folder with the logo and operation images. The files do not need to be moved.

```text
<project>.htm               ← VISI export
<project>_files/
├── logo.png
├── operation_image1.png
└── …
```

| Step | Procedure |
|:---:|---|
| 1️⃣ | Generate a report in VISI using the `data_export_report.htm` template. |
| 2️⃣ | Open `setup_sheet.html` in a browser. The default menu item is **List z reportu** (Sheet from a report). |
| 3️⃣ | Select the `<project>.htm` file and the `<project>_files` folder and drag them into the application window together. The parent folder can be dragged as well, or the **Vybrat soubory…** (Select files…) and **Vybrat složku…** (Select folder…) buttons can be used. Without the image folder, the sheet has no logo and no image appendix. |
| 4️⃣ | Check the status messages above the preview: the number of tools, operations and images. A green message confirms success, a yellow one warns that a part did not work (e.g. the logo or images are missing), a red one reports an error. |
| 5️⃣ | If needed, fill in values in the preview (chapter [2](#filling-in)) and print or download the sheet (chapter [3](#printing-and-saving)). |

Tools are sorted by T number; the operations of one tool form one block with a total time. The export encoding (windows-1250 or UTF-8) is detected automatically.

## <a id="filling-in"></a>2. Filling in on screen

Values can be completed or corrected before printing by clicking into a cell of the preview, for example program numbers, the note, TK/TC/TP, the tool material, the setup shop record or tool parameters.

- Cells accept plain text only; when pasting from the clipboard, formatting, links and images are not taken over.
- Field labels, operation numbers and the image appendix cannot be changed.
- A corrected value replaces the value from the export; the original value is not stored in the downloaded sheet.

## <a id="printing-and-saving"></a>3. Printing and saving

Under the **Hotový list** (Finished sheet) heading there are two cards with the same options: project name, project folder and author name; operation images (only for a sheet with the image appendix); times (the *Čas posuvu* (Feed time) column, the total time of each tool and the total time of the sheet).

| Card | Button | Options | Effect |
|---|---|---|---|
| 🖨️ Print | **Tisk / uložit jako PDF** (Print / save as PDF) | **Vynechat z tisku** (Leave out of the print) | The details are hidden in the preview at once and are not printed; the downloaded file contains them. |
| 💾 Saving | **Stáhnout HTML** (Download HTML) | **Vynechat ze souboru** (Leave out of the file) | The details are removed from the downloaded file completely, including the data for **Editace listu** (Sheet editing) and **Spojení listů** (Merging sheets); the preview does not change. |

- Ticked options apply to the sheets loaded within the chosen menu item; they are cleared when another menu item is chosen.
- The downloaded file `<project>_setup_sheet.html` contains the images as well and can be archived or passed on without further files. It can be opened in a browser or in **Editace listu** (Sheet editing).
- A file saved without the project name is named `anonymized_setup_sheet.html`, an empty sheet `blank_setup_sheet.html`, a merged sheet `merged_setup_sheet.html`.
- A file saved without times or images loses them for good: **Editace listu** (Sheet editing) does not bring them back and **Spojení listů** (Merging sheets) does not add up the times.
- At the end of the downloaded file, the sheet data are stored as readable text (JSON) for later editing; they contain only what is visible in the sheet.
- The last line of the sheet states the version of the application that made it, for example *Vytvořeno aplikací Seřizovací list, verze 2.0.0.* (Made by the Setup sheet application, version 2.0.0.). The line is printed and saved and serves to trace the version if problems arise. A merged sheet also states the versions that made the merged sheets.

## <a id="empty-sheet"></a>4. Empty sheet

For tools added by hand on the machine, without a VISI export.

| Step | Procedure |
|:---:|---|
| 1️⃣ | Choose **Prázdný list** (Empty sheet) in the menu, enter the number of tools (1–30) and optionally tick **s prázdnou hlavičkou** (with an empty header: project header, program numbers, note and TK/TC/TP). |
| 2️⃣ | Click **Vytvořit prázdný list** (Create empty sheet). Each block has a cell for the T number, the tool name, the parameters and six operation rows. |
| 3️⃣ | The **+ Přidat prázdný nástroj** (+ Add empty tool) button under the preview adds another block; filled-in values stay. |
| 4️⃣ | Fill in the sheet in the preview, print or download it. |

The tool block header (label T, T number, name) has the same form as in a sheet from a report, so a sheet filled in by hand can be merged with sheets from a report.

## <a id="sheet-editing"></a>5. Sheet editing

A setup sheet downloaded earlier can be opened again, corrected and printed or downloaded again.

| Step | Procedure |
|:---:|---|
| 1️⃣ | Choose **Editace listu** (Sheet editing) in the menu. |
| 2️⃣ | Drag the `…_setup_sheet.html` file into the window or use the **Vybrat list…** (Select sheet…) button. |
| 3️⃣ | The sheet is shown with all values and images. Correct the values by clicking into a cell and print or download the sheet again. |

Only a sheet with the data format of the current version of the application (from version 2.0.0) can be opened; a sheet from an older version has to be built again from the report. The message after opening states the version that made the sheet; the sheet shown and downloaded again carries the version that downloaded it. The file is read as untrusted: only the stored data and PNG images are used, nothing in it is run.

## <a id="merging-sheets"></a>6. Merging sheets

Several downloaded sheets (up to 20; from a report, empty or already merged) can be merged into one, for example the programs OP10 and OP20 of the same part.

| Step | Procedure |
|:---:|---|
| 1️⃣ | Choose **Spojení listů** (Merging sheets) in the menu. |
| 2️⃣ | Drag the `…_setup_sheet.html` sheets or a folder containing them, or use **Vybrat listy…** (Select sheets…) or **Vybrat složku…** (Select folder…). |
| 3️⃣ | Check the **Párování nástrojů** (Tool pairing) table. The application suggests joining tools with the same T number. The drop-down list in the first column moves a tool to another block or to a block of its own (e.g. the same tool is T 1 in one program and T 5 in the other). Values that differ within a block are highlighted. The blocks keep their numbers: a block from which all tools have been moved stays in the list marked *prázdný* (empty), so the tools can be moved back; a block of its own gets the next free number. |
| 4️⃣ | Click **Sestavit spojený list** (Build merged sheet). When the pairing is changed, the sheet is removed and has to be built again. |

- **Operation numbers:** the sheets are numbered in alphabetical order of their paths and each operation is labelled *sheet number / original number*, e.g. `2/1` is operation 1 of the second sheet. The **Spojené listy** (Merged sheets) row under the note states which sheet has which number (sheet name and program numbers). A merged sheet merged again goes first and keeps its numbers.
- **Values taken over:** differing tool parameters within a block are all listed, separated by a slash (numbers are compared as numbers, 20 = 20.000). The material, setup shop record, program numbers, note and TK/TC/TP of all sheets are taken over; header details that differ are listed separated by commas.
- **Times:** the total time of a tool is calculated again from the operations of the block; the total time of the sheet is the sum of the total times of the merged sheets.
- **Images:** the logo is taken from the first sheet that has one; the operations of a sheet without images are left out of the appendix.

## <a id="unsaved-sheet"></a>7. Unsaved sheet

A sheet in progress exists only in the open page until it is downloaded with the **Stáhnout HTML** (Download HTML) button. The application warns before it is lost:

- when the page is closed or reloaded, the browser asks (with its own text; Chrome and Edge ask only if the page has been worked with before),
- when another menu item is chosen, other files are loaded or a new empty sheet is created, a warning with the buttons **Pokračovat bez uložení** (Continue without saving) and **Zpět k listu** (Back to the sheet) is shown under the menu.

After the download, no warning is shown until the next change. A sheet just opened in **Editace listu** (Sheet editing) and an empty sheet not filled in are not considered unsaved.

## <a id="security"></a>8. Security and data protection

The application and the downloaded setup sheet are designed so that they cannot endanger the computer on which they are opened and so that the VISI data do not leave the computer without the user's knowledge.

| Area | What applies |
|---|---|
| 🌐 **No network** | The application sends nothing and loads nothing from the internet; the browser forbids it by rules within the page itself (Content-Security-Policy). It also works offline. |
| 💾 **No storage** | The application uses no cookies and no browser storage. The only write to the disk is downloading the sheet with the **Stáhnout HTML** (Download HTML) button. |
| 🔤 **Data as text only** | The content of exports and downloaded sheets is displayed as text only; any code in the data is not run. Only PNG images up to 10 MB are accepted (all together up to 100 MB). |
| ✏️ **Sheets from others** | A sheet opened in **Editace listu** (Sheet editing) or **Spojení listů** (Merging sheets) is treated as untrusted: only the stored data and images are used, and data of an unexpected shape are refused with a message. An HTML file of unknown origin should therefore be opened in **Editace listu** (Sheet editing), not directly in the browser. |
| 📄 **Downloaded sheet** | It contains no scripts or links and is intended for viewing and printing only. At its end, the sheet data are stored as readable text, so they can be checked in any text editor. |
| 🕶️ **Passing a sheet outside the company** | Before passing a sheet on, tick project name, project folder and author name under **Vynechat ze souboru** (Leave out of the file) in the saving card (the project name is often an order number, the folder contains a user name or a server name). The details are removed from the file and its data, and the file gets a neutral name. The **Vynechat z tisku** (Leave out of the print) option hides them in the preview and the printout only. |
| 🔍 **Checking** | Always check the sheet before passing it on and before using it at the machine; the application does not replace checking against the project in VISI. |

## <a id="installation"></a>9. Installation and requirements

| Requirement | Note |
|---|---|
| 🏭 **VISI CAM system** | Verified with **VISI 2025.4**; compatibility with other versions has not been verified. The report is created with the `data_export_report.htm` template, which should not be changed: the application reads the fields in the order the template defines. |
| 🌐 **Browser** | Current version of Chrome, Edge or Firefox. No internet connection is needed. |

| Step | Procedure |
|:---:|---|
| 1️⃣ | On the main page of the repository on GitHub, click the green **Code** button (above the file list, on the right). |
| 2️⃣ | In the menu that opens, choose **Download ZIP**. The browser downloads the file `SETUP-SHEET-main.zip`. |
| 3️⃣ | Extract the archive into any folder (for example `Documents\SETUP-SHEET`). The application is not installed. |
| 4️⃣ | In VISI, use the `data_export_report.htm` template and open `setup_sheet.html` in a browser (chapter [Procedure](#sheet-from-a-report)). |

| File in the archive | Purpose |
|---|---|
| 🧾 `setup_sheet.html` | Application that builds the setup sheet |
| 📄 `data_export_report.htm` | Report template for VISI; defines the scope of exported data |
| 📖 `Dokumentace.html` | Documentation – entry page (Czech, with a link to English); open it in a browser |
| 📁 `docs/` | This guide, the reference, the changelog and the security policy as HTML pages (Czech and English) |
| 📜 `LICENSE` | MIT licence |

The version number of the application is in the top bar next to the title; the changes of each version are described in the [changelog](../CHANGELOG.en.md). A new version of the application is obtained by downloading the archive again. Setup sheets downloaded earlier are not affected; a sheet downloaded by a considerably older version may not open in **Editace listu** (Sheet editing) and has to be built again from the report.

## <a id="troubleshooting"></a>10. Troubleshooting

| Message or problem | Solution |
|---|---|
| The browser does not allow dragging a folder | Use the **Vybrat složku…** (Select folder…) button. |
| "Mezi předanými soubory není žádný s řádky OP\|…" (none of the files has OP\|… lines) | The export was not created with the `data_export_report.htm` template, or another file was dragged. A downloaded setup sheet is opened in **Editace listu** (Sheet editing). |
| The logo or operation images are missing | Drag the `<project>_files` folder together with the export. |
| A sheet from an older version of the application cannot be opened | Build the sheet again from the report in **List z reportu** (Sheet from a report). |
| The merged sheet would have more than 5000 operations | Merge fewer sheets at once. |
| After an update, the page looks the same as before | Reload it with Ctrl+F5. |

<img src="https://capsule-render.vercel.app/api?type=waving&color=2B5288&height=120&section=header&text=Setup%20Sheet&fontSize=36&fontColor=ffffff&fontAlignY=55&desc=VISI%20%E2%86%92%20HTML%20%7C%20no%20installation%20%7C%20offline&descSize=16&descAlignY=80&descAlign=50" alt="Header" width="100%"/>

<div align="center">

🇨🇿 [Česky](README.md) | 🇬🇧 **English**

</div>

# 🛠️ Setup Sheet from a VISI Export

> [!CAUTION]
> **The generated setup sheet must be checked against the project in VISI before use, in particular tool numbers, dimensions and times.**
>
> The software is provided free of charge, "as is", without warranty of any kind, under the terms of the [MIT License](LICENSE). The user is responsible for the handling of downloaded files and generated setup sheets, in particular for checking them, for their use in machine setup and machining, and for disclosing export data to third parties. To the extent permitted by applicable law, the author shall not be liable for any damage or other harm arising in connection with their use.

### Web application for building a setup sheet from a VISI CAM export

![VISI](https://img.shields.io/badge/VISI-2025.4-2B5288?style=for-the-badge)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[![License MIT](https://img.shields.io/badge/license-MIT-3DA639?style=for-the-badge)](LICENSE)
![Claude Code](https://img.shields.io/badge/Built_with-Claude_Code-D97757?style=for-the-badge&logo=claude&logoColor=white)

<table>
<tr><th colspan="3">📑 Contents</th></tr>
<tr>
<td valign="top">
📌 <a href="#about">About</a><br>
📋 <a href="#contents">Setup sheet contents</a><br>
✅ <a href="#requirements">Requirements</a><br>
⬇️ <a href="#download">Download</a>
</td>
<td valign="top">
🚀 <a href="#procedure">Procedure</a><br>
🔒 <a href="#security">Security and data protection</a><br>
🛠️ <a href="#technology">Technology</a>
</td>
<td valign="top">
🤖 <a href="#ai">Transparency — AI and development</a><br>
📜 <a href="#license">License</a><br>
👤 <a href="#author">Author</a>
</td>
</tr>
</table>

## <a id="about"></a>📌 About

</br>

The application processes an export from the **VISI** CAM system and builds a **setup sheet** for machine setup. The output can be printed, saved as PDF or downloaded as a standalone HTML file.

The application consists of a single HTML file and runs entirely in the browser. It requires no installation or server and does not communicate over the network.

The user interface and the generated sheet are in Czech.

## <a id="contents"></a>📋 Setup sheet contents

</br>

| Section | Content |
|---|---|
| 🏷️ **Project header** | Project name, author, date, project folder, post-processor, machine description, tool library, logo |
| ✍️ **Fields for manual entry** | Program numbers, note, TK / TC / TP |
| 🔩 **Tool block** | Tool parameters (code, diameter, corner radius, length, overhang, usable length), total operation time and a table of operations (operation type, coolant, spindle speed, feed rate, side and bottom stock allowance, Min Z, time, description). Tools are sorted by T number. |
| ⏱️ **Total time** | Total project time according to VISI |
| 🖼️ **Image appendix** | Operation images in two columns; the appendix always starts on a new page |

Example result built from the test data: [`example/generated_setup_sheet.html`](example/generated_setup_sheet.html), merged sheet from `test_data_merge/`: [`example/merged_setup_sheet.html`](example/merged_setup_sheet.html). GitHub displays HTML files as source text; to view the sheet, download the file (*Download raw file*) and open it in a browser.

## <a id="requirements"></a>✅ Requirements

</br>

| Requirement | Note |
|---|---|
| 🏭 **VISI CAM system** | **Tested with VISI 2025.4.** Compatibility with other versions has not been verified. If the field order of the export changes, both the template and the `parseExport()` function must be updated. |
| 🌐 **Browser** | Current version of Chrome, Edge or Firefox |

Files required to run the application:

| File | Purpose |
|---|---|
| 📄 `data_export_report.htm` | Report template for VISI; defines the scope of exported data |
| 🧾 `setup_sheet.html` | Application that builds the setup sheet from the export |

## <a id="download"></a>⬇️ Download

</br>

The current version of the application is downloaded as a ZIP archive of the repository's main branch `main`:

| Step | Procedure |
|:---:|---|
| 1️⃣ | On the main page of the repository on GitHub, click the green **Code** button (above the file list, on the right). |
| 2️⃣ | In the menu that opens, choose **Download ZIP**. The browser downloads the file `SETUP-SHEET-main.zip`. |
| 3️⃣ | Extract the archive into any folder (for example `Documents\SETUP-SHEET`). The application is not installed and needs no internet connection. |
| 4️⃣ | In VISI, use the `data_export_report.htm` template and open `setup_sheet.html` in a browser (see Procedure). |

The archive contains only the files needed for use: `setup_sheet.html`, `data_export_report.htm`, the READMEs and the `LICENSE` licence. Tests, test data and example results remain in the repository only (`export-ignore` in `.gitattributes`). A new version is obtained by downloading the archive again; setup sheets downloaded earlier are not affected.

## <a id="procedure"></a>🚀 Procedure

</br>

> [!NOTE]
> VISI saves the `<project>.htm` export next to the `<project>_files` folder with the logo and operation images. The application works with this layout directly; no files need to be moved.
>
> ```text
> <project>.htm               ← VISI export
> <project>_files/
> ├── logo.png
> ├── operation_image1.png
> ├── operation_image2.png
> └── …
> ```

| Step | Procedure |
|:---:|---|
| 1️⃣ | **Generate a report in VISI** using the `data_export_report.htm` template. |
| 2️⃣ | **Open `setup_sheet.html`** in the browser. The top bar (it stays visible while the page is scrolled) holds the title and a menu with the items **List z reportu** (Sheet from a report, default), **Prázdný list** (Empty sheet), **Editace listu** (Sheet editing) and **Spojení listů** (Merging sheets); each item shows its own panel. Switching to another item discards the shown sheet, the loaded data and the filled-in values. |
| 3️⃣ | **Select the `<project>.htm` file and the `<project>_files` folder and drag them into the application window together.** The parent folder containing both can be dragged instead, or selected with the *Vybrat složku…* (Select folder…) button. If the browser does not allow dropping a folder, the application displays a message; in that case use the button. |
| 4️⃣ | **Check the status messages** above the preview: the number of tools, operations and images found, and warnings about missing files. A green message confirms success, a yellow one warns that part did not work (e.g. the logo or images are missing), a red one reports an error (files cannot be read or processing failed). |
| 5️⃣ | Use **Tisk / uložit jako PDF** (Print / save as PDF) to print, or **Stáhnout HTML** (Download HTML) to save. The downloaded file `<project>_setup_sheet.html` contains the images embedded as text and can be archived or distributed without further files. Each button has a card of its own with the same options: **název projektu, adresář projektu a jméno autora** (project name, project folder and author name), **obrázky operací** (operation images; only for a sheet with the image appendix) and **časy** (times: the **Čas posuvu** (Feed time) column, the total time of each tool and the total time of the sheet). The **Vynechat z tisku** (Leave out of the print) options in the print card apply to the preview, the printout and the PDF: the details are hidden in the preview at once and stay in the downloaded file. The **Vynechat ze souboru** (Leave out of the file) options in the download card apply to the downloaded file: the details are removed from it completely, including the data for **Editace listu** (Sheet editing) and **Spojení listů** (Merging sheets), so opening the sheet later does not bring them back; the preview does not change. When saved without the project name, the downloaded file gets the neutral name `anonymized_setup_sheet.html`. No options are shown for an empty sheet. |

**Sheet editing:** a setup sheet downloaded earlier can be dropped into the **Editace listu** (Sheet editing) menu item or selected with the **Vybrat list…** (Select sheet…) button. The sheet is shown in the preview with all values, details filled in by hand and images; the values can be corrected by clicking into a cell and the sheet can be printed or downloaded again. More tool blocks can be added to an empty sheet. For this purpose, the downloaded sheet carries its content as readable data (JSON) in an HTML comment at the end of the file: the header, the notes and the tools with their operations, one line per tool and per operation, so that they can be checked in any text editor. The data contain only what is visible in the sheet: a corrected value replaces the value from the export and the original value is not stored. Images are not copied into the data, they are taken from the sheet. With the option to hide details switched on, the hidden details are not stored in the data. Only a sheet downloaded by the current version of the application can be opened; a sheet from an older version has to be built again.

**Unsaved sheet:** the application stores nothing in the browser or on the computer; a sheet in progress exists only in the open page until it is downloaded with the **Stáhnout HTML** (Download HTML) button. When a sheet from a report is shown, sheets to merge are loaded or a value in the sheet has been changed and the sheet has not been downloaded since, the application warns before it is lost: when the page is closed or reloaded or another address is opened, the browser asks (with its own text); when another menu item is chosen, other files are loaded or a new empty sheet is created, a warning with the buttons **Pokračovat bez uložení** (Continue without saving) and **Zpět k listu** (Back to the sheet) is shown under the menu. After the sheet is downloaded, no warning is shown until the next change; a sheet just opened in **Editace listu** (Sheet editing) and an empty sheet not filled in are not considered unsaved.

**Merging sheets:** in the **Spojení listů** (Merging sheets) menu item, several setup sheets downloaded earlier (`…_setup_sheet.html`, up to 20; sheets from a report, empty sheets and merged sheets) can be dropped or selected with the **Vybrat listy…** (Select sheets…) button, or the folder containing them. The result is one common setup sheet. The sheets are read as in **Editace listu** (Sheet editing): the data and images they contain are taken over, including values filled in and corrected by hand. For an empty sheet filled in by hand, a tool is identified by its T number cell; empty blocks are left out. The sheets are numbered in alphabetical order of their paths and in the merged sheet each operation is labelled with **the sheet number and its original operation number**, for example `2/1` is operation 1 of the second sheet; the same operation numbers from different programs are therefore not confused. The same label is used in the operations table, in the image appendix and in the pairing table. Under the note, a **Spojené listy** (Merged sheets) row holds the legend (for example `1 = ABCD2026_OP10 (O1010), 2 = ABCD2026_OP20 (O1020)`: the sheet name and the program numbers from the sheet); with the option to hide details switched on, the sheet names are left out of the legend. When merged again, a merged sheet goes first and keeps its numbers `1/…`, `2/…`; the other sheets follow it. After loading, a **Párování nástrojů** (Tool pairing) table lists all tools of all sheets (on screen only, not printed); above it, a list names the files being merged with their numbers of tools and operations, and the **Soubor** (File) column shows which sheet each tool comes from. The application suggests joining tools with the same T number; a drop-down list next to each tool moves it to another block or to a block of its own (for example when the same tool is T 1 in one program and T 5 in the other). Values that differ within a block are highlighted and the sheet lists all of them separated by a slash (numbers are compared as numbers, 20 = 20.000). The sheet is built with the **Sestavit spojený list** (Build merged sheet) button; when the pairing is changed, the shown sheet is removed and is built again with the button. The merged sheet also takes over the tool material and the setup shop record of each block, and the program numbers, note and TK/TC/TP fields of all sheets (equal values once). Project header details that differ between the sheets are all listed, separated by commas; the total time is the sum of the total times of the sheets. The logo is taken from the first sheet that contains one. The operations of a sheet without images are left out of the image appendix; they stay in the tool blocks. The downloaded file is named `merged_setup_sheet.html`.

**Empty sheet for tools added by hand:** without loading an export, enter the number of tools (1–30, default 1) in the **Prázdný list** (Empty sheet) menu item and use the **Vytvořit prázdný list** (Create empty sheet) button. The result is a sheet with empty tool blocks (parameters and six operation rows) to be filled in by hand, without total time and images. The head row of a block has a cell of its own for the T number and one for the tool name, so the T number of a tool added by hand is a separate value as well. The tool block header has the same form in a sheet from a report and in a merged sheet, so sheets created by hand and sheets from a report share one form and can be merged. The project header, program numbers, note and TK/TC/TP fields are added, empty, only when the **s prázdnou hlavičkou** (with empty header) option is ticked. Below the preview of an empty sheet, the **+ Přidat prázdný nástroj** (Add empty tool) button appends one more tool block to the end of the sheet per click, up to 30; the button is not printed and is not part of the downloaded sheet.

**Filling in before printing:** the values in a sheet built from an export and in an empty sheet can be completed or corrected directly in the preview by clicking into a cell (for example the note, program numbers, setup shop record or the parameters of a tool added by hand). Field labels and the image appendix cannot be changed. The cells accept plain text only; when pasting from the clipboard, formatting, links and images are not taken over. The filled-in values appear in the print and in the downloaded file; the downloaded sheet can no longer be edited. When the option to hide details is switched on, the filled-in values are kept and the hidden rows stay empty. Loading another export, creating a new empty sheet or switching to another menu item discards the filled-in values. Printing and downloading work as for a regular sheet; the downloaded file is named `blank_setup_sheet.html`.

Supported export encodings: windows-1250 (VISI default on Czech Windows) and UTF-8. The encoding is detected automatically.

## <a id="security"></a>🔒 Security and data protection

</br>

The VISI export is processed as untrusted input. Neither the application nor the downloaded setup sheet may compromise the computer on which they are opened.

| Rule | Technical implementation |
|---|---|
| 🚫 **No network communication** | A `Content-Security-Policy` in both files blocks all network communication and loading of external resources. Export data does not leave the computer. |
| 🔐 **Own script only** | The application CSP allows only the script with a matching SHA-256 hash. Any other script, for example one inserted from the data, is refused by the browser. |
| 🔤 **Data as text only** | Export content is inserted into the page exclusively as text, never as HTML. Code contained in the export is not executed. |
| 🖼️ **Images** | Only PNG files (file signature check) up to 10 MB are accepted, all images of a sheet together up to 100 MB. Images are embedded directly in the setup sheet. |
| 🧯 **Resistance to overload** | The number of files read (500), the number of merged sheets (20), the size of the export file (50 MB) and the number of subfolders walked (200) are limited. Numbers from the export are read in linear time, so even a crafted long value does not freeze the page. |
| 📄 **Downloaded sheet** | Contains no scripts or links; intended for viewing and printing only. The data for later editing are readable JSON in an HTML comment, with the characters `<` and `>` written as `\u003c` and `\u003e`, so the comment cannot be ended early and the data contain no HTML. |
| ✏️ **Editing a downloaded sheet** | The opened sheet is processed as untrusted input: the HTML is not parsed, only the data in the comment and the images are read by a fixed pattern. The data are checked for types, lengths and counts, the images again for PNG and the limits. Only text is inserted into the page. |
| 📝 **Report template** | `data_export_report.htm` contains only plain text and VISI variables, without scripts, links or attributes. |
| 🕶️ **Hiding internal details** | The option **Vynechat ze souboru – název projektu, adresář projektu a jméno autora** (Leave out of the file – project name, project folder and author name) removes from the downloaded sheet and its data the project name (often a real order or part number), the project path (often containing a user name or a server name) and the author name from the sheet. The name of the downloaded file, otherwise derived from the project name, is replaced by the neutral `anonymized_setup_sheet.html`. The same option under **Vynechat z tisku** (Leave out of the print) hides the details in the preview and the printout only. |
| 💾 **No data storage** | The application uses no cookies and no browser storage. The only write to disk is the download of the sheet at the user's request. |

Compliance with these rules is verified by automated tests in `test/security.test.js`, which run before every commit.

<details>
<summary>Scope of the security tests</summary>

</br>

| Test | Verified property |
|---|---|
| 🛡️ **Application CSP** | The CSP rules match the specification, the script is allowed only by its SHA-256 hash, and the rules take effect before styles and script are loaded |
| 🌐 **External resources** | The page contains no internet addresses, external files, risky tags (`iframe`, `form`, `svg` etc.) or `onclick`-type event handlers |
| 🧑‍💻 **Script code** | The script does not communicate over the network, execute text as code, store data in the browser or access the disk or clipboard |
| 🧱 **Element creation** | Page elements are created only from an allow-list of tags; the only link is the download button |
| 📑 **Sample export** | The preview and the downloaded file comply with all rules |
| ☠️ **Malicious export** | Malicious code in the data, in the file name and in fake images is not executed and is displayed as text only |
| ✏️ **Crafted sheet for editing** | Code in the stored data is displayed as text only, an SVG image in place of a PNG is not used, data of an unexpected shape are refused with a message |
| 🐘 **Oversized image** | An image over 10 MB is rejected even if it carries a PNG signature; images over 100 MB in total stop processing with a message |
| ⏱️ **Long values in the export** | A number with 200,000 digits is processed without freezing the page (ReDoS protection) |
| 📂 **Deeply nested folder** | A folder with more than 200 subfolders stops processing with a clear message (in `test/sheet.test.js`) |

</details>

## <a id="technology"></a>🛠️ Technology

</br>

| 🎨 Application | 🧪 Tests |
|:---:|:---:|
| ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) | ![Node.js](https://img.shields.io/badge/Node.js_22+-5FA04E?style=flat-square&logo=nodedotjs&logoColor=white) |
| ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) | ![jsdom](https://img.shields.io/badge/jsdom-F7DF1E?style=flat-square&logo=javascript&logoColor=black) |
| ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black) | ![node:test](https://img.shields.io/badge/node:test-339933?style=flat-square&logo=nodedotjs&logoColor=white) |

The application has no dependencies and requires no build step. Node.js is required only to run the tests.

<details>
<summary>Development – tests and project structure</summary>

</br>

```sh
git clone https://github.com/lifeisavictory/SETUP-SHEET.git
cd SETUP-SHEET
npm install     # installs jsdom for the tests and enables the pre-commit hook
npm test        # runs the functional and security tests
npm run example # rebuilds the example results in example/
npm run csp-hash # recomputes the script hash in the CSP after a change of the script in setup_sheet.html
```

| Path | Content |
|---|---|
| 🧾 `setup_sheet.html` | The complete application (HTML, CSS, JavaScript) |
| 📄 `data_export_report.htm` | Report template for VISI |
| 📁 `test_data/` | Test data: sample export `generated.htm` and the `generated_files/` folder with logo and images, in the layout VISI writes them |
| 📁 `test_data_merge/` | Test data for **Spojení listů** (Merging sheets): two downloaded setup sheets `ABCD2026_OP10_setup_sheet.html` (20 tools) and `ABCD2026_OP20_setup_sheet.html` (30 tools, 20 of them the same as in the first) with images and values filled in by hand. The shared tools have deliberate deviations (diameter and name written differently, a different overhang, the reamer on another T number with another tool in its place); the operation images are placeholders |
| 🧾 `example/generated_setup_sheet.html` | Example result: setup sheet built from the test data |
| 🧾 `example/merged_setup_sheet.html` | Example result: merged sheet built from `test_data_merge/` (pairing as suggested) |
| 🧪 `test/sheet.test.js` | Functional tests (tools, times, images, drag & drop, downloaded sheet, example result up to date) |
| ⚙️ `test/build_example.js` | Builds the example result (`npm run example`) |
| ⚙️ `test/csp_hash.js` | Computes the script hash for the CSP (`npm run csp-hash`) |
| 🔒 `test/security.test.js` | Security tests |
| 🪝 `.githooks/pre-commit` | Runs the tests before every commit; stops the commit on failure |
| 🤖 `CLAUDE.md` | Instructions for the Claude Code AI assistant |

A change of the field order in the `data_export_report.htm` template requires a corresponding change of the `parseExport()` function in `setup_sheet.html`; a test in `test/security.test.js` checks that they match.

The example result must be rebuilt with `npm run example` after every change of `setup_sheet.html` or of the test data; otherwise the test in `test/sheet.test.js` fails and the pre-commit hook stops the commit. After every change of the script in `setup_sheet.html`, the hash in the CSP must also be recomputed with `npm run csp-hash`; with an outdated hash the browser does not run the script and the test in `test/security.test.js` fails.

The ZIP archive downloaded from GitHub (*Download ZIP*) contains only the files required to run the application, without tests, sample data and the example result (configured in `.gitattributes`).

Source code, comments and tests are in English; the user interface and the setup sheet are in Czech.

</details>

## <a id="ai"></a>🤖 Transparency — AI and development

</br>

**All code in this project was created by the AI assistant [Claude Code](https://claude.com/claude-code) by Anthropic under the direction and review of the author.** This applies to the application code, the template, the tests and the documentation, including this README.

| Author | Contribution |
|---|---|
| **lifeisavictory** | ✅ Requirements and specification, sample data from VISI, decisions on the procedure (storing the export in the images folder, security requirements, licence), review and approval of all changes |
| **AI Claude Code** | 🤖 Design and implementation of code, tests and documentation, security review, verification of changes by automated tests |

Commits created with AI involvement contain a `Co-Authored-By: Claude` line in their message. The instructions the AI follows in this project are in [`CLAUDE.md`](CLAUDE.md).

| Notice | |
|---|---|
| ⚠️ **Possible errors** | AI-generated code may contain errors, as may code written by a human. The generated setup sheet must therefore always be checked (see the notice below the title). |
| 🔌 **No AI at runtime** | The application does not use AI. No data is transmitted during its use, including to AI services. |

The notice is also included at the beginning of the source code of `setup_sheet.html`.

## <a id="license"></a>📜 License

</br>

[MIT](LICENSE) © 2026 lifeisavictory

VISI is a product of Hexagon. This project is not affiliated with the manufacturer of VISI.

## <a id="author"></a>👤 Author

</br>

<div align="center">

**lifeisavictory**

[![GitHub](https://img.shields.io/badge/GitHub-lifeisavictory-181717?style=for-the-badge&logo=github)](https://github.com/lifeisavictory)

</div>

<img src="https://capsule-render.vercel.app/api?type=waving&color=2B5288&height=80&section=footer" alt="Footer" width="100%"/>

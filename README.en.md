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

## 📌 About

</br>

The application processes an export from the **VISI** CAM system and builds a **setup sheet** for machine setup. The output can be printed, saved as PDF or downloaded as a standalone HTML file.

The application consists of a single HTML file and runs entirely in the browser. It requires no installation or server and does not communicate over the network.

The user interface and the generated sheet are in Czech.

## 📋 Setup sheet contents

</br>

| Section | Content |
|---|---|
| 🏷️ **Project header** | Project name, author, date, project folder, post-processor, machine description, tool library, logo |
| ✍️ **Fields for manual entry** | Program numbers, note, TK / TC / TP |
| 🔩 **Tool block** | Tool parameters (code, diameter, corner radius, length, overhang, usable length), total operation time and a table of operations (operation type, coolant, spindle speed, feed rate, side and bottom stock allowance, Min Z, time, description). Tools are sorted by T number. |
| ⏱️ **Total time** | Total project time according to VISI |
| 🖼️ **Image appendix** | Operation images in two columns; the appendix always starts on a new page |

Example result built from the test data: [`example/generated_setup_sheet.html`](example/generated_setup_sheet.html). GitHub displays HTML files as source text; to view the sheet, download the file (*Download raw file*) and open it in a browser.

## ✅ Requirements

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

## 🚀 Procedure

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
| 2️⃣ | **Open `setup_sheet.html`** in the browser. |
| 3️⃣ | **Select the `<project>.htm` file and the `<project>_files` folder and drag them into the application window together.** The parent folder containing both can be dragged instead, or selected with the *Vybrat složku…* (Select folder…) button. If the browser does not allow dropping a folder, the application displays a message; in that case use the button. |
| 4️⃣ | **Check the status messages** above the preview: the number of tools, operations and images found, and warnings about missing files. A green message confirms success, a yellow one warns that part did not work (e.g. the logo or images are missing), a red one reports an error (files cannot be read or processing failed). |
| 5️⃣ | Use **Tisk / uložit jako PDF** (Print / save as PDF) to print, or **Stáhnout HTML** (Download HTML) to save. The downloaded file `<project>_setup_sheet.html` contains the images embedded as text and can be archived or distributed without further files. Before a sheet is passed outside the company, the option **Skrýt název projektu, adresář projektu a jméno autora** (Hide project name, project folder and author name) can be ticked; these details are then left out of the preview, the printout and the downloaded file, and the downloaded file gets the neutral name `anonymized_setup_sheet.html`. |

**Empty sheet for tools added by hand:** without loading an export, enter the number of tools (1–30, default 1) below the drop area and use the **Vytvořit prázdný list** (Create empty sheet) button. The result is a sheet with empty tool blocks (parameters and six operation rows) to be filled in by hand, without total time and images. The project header, program numbers, note and TK/TC/TP fields are added, empty, only when the **s prázdnou hlavičkou** (with empty header) option is ticked. Below the preview of an empty sheet, the **+ Přidat prázdný nástroj** (Add empty tool) button appends one more tool block to the end of the sheet per click, up to 30; the button is not printed and is not part of the downloaded sheet.

**Filling in before printing:** the values in a sheet built from an export and in an empty sheet can be completed or corrected directly in the preview by clicking into a cell (for example the note, program numbers, setup shop record or the parameters of a tool added by hand). Field labels and the image appendix cannot be changed. The cells accept plain text only; when pasting from the clipboard, formatting, links and images are not taken over. The filled-in values appear in the print and in the downloaded file; the downloaded sheet can no longer be edited. When the option to hide details is switched on, the filled-in values are kept and the hidden rows stay empty. Loading another export or creating a new empty sheet discards the filled-in values. Printing and downloading work as for a regular sheet; the downloaded file is named `blank_setup_sheet.html`.

Supported export encodings: windows-1250 (VISI default on Czech Windows) and UTF-8. The encoding is detected automatically.

## 🔒 Security and data protection

</br>

The VISI export is processed as untrusted input. Neither the application nor the downloaded setup sheet may compromise the computer on which they are opened.

| Rule | Technical implementation |
|---|---|
| 🚫 **No network communication** | A `Content-Security-Policy` in both files blocks all network communication and loading of external resources. Export data does not leave the computer. |
| 🔐 **Own script only** | The application CSP allows only the script with a matching SHA-256 hash. Any other script, for example one inserted from the data, is refused by the browser. |
| 🔤 **Data as text only** | Export content is inserted into the page exclusively as text, never as HTML. Code contained in the export is not executed. |
| 🖼️ **Images** | Only PNG files (file signature check) up to 10 MB are accepted, all images of a sheet together up to 100 MB. Images are embedded directly in the setup sheet. |
| 🧯 **Resistance to overload** | The number of files read (100), the size of the export file (50 MB) and the number of subfolders walked (200) are limited. Numbers from the export are read in linear time, so even a crafted long value does not freeze the page. |
| 📄 **Downloaded sheet** | Contains no scripts or links; intended for viewing and printing only. |
| 📝 **Report template** | `data_export_report.htm` contains only plain text and VISI variables, without scripts, links or attributes. |
| 🕶️ **Hiding internal details** | The option **Skrýt název projektu, adresář projektu a jméno autora** (Hide project name, project folder and author name) removes the project name (often a real order or part number), the project path (often containing a user name or a server name) and the author name from the sheet. The name of the downloaded file, otherwise derived from the project name, is replaced by the neutral `anonymized_setup_sheet.html`. |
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
| 🐘 **Oversized image** | An image over 10 MB is rejected even if it carries a PNG signature; images over 100 MB in total stop processing with a message |
| ⏱️ **Long values in the export** | A number with 200,000 digits is processed without freezing the page (ReDoS protection) |
| 📂 **Deeply nested folder** | A folder with more than 200 subfolders stops processing with a clear message (in `test/sheet.test.js`) |

</details>

## 🛠️ Technology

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
npm run example # rebuilds the example result example/generated_setup_sheet.html
npm run csp-hash # recomputes the script hash in the CSP after a change of the script in setup_sheet.html
```

| Path | Content |
|---|---|
| 🧾 `setup_sheet.html` | The complete application (HTML, CSS, JavaScript) |
| 📄 `data_export_report.htm` | Report template for VISI |
| 📁 `test_data/` | Test data: sample export `generated.htm` and the `generated_files/` folder with logo and images, in the layout VISI writes them |
| 🧾 `example/generated_setup_sheet.html` | Example result: setup sheet built from the test data |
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

## 🤖 Transparency — AI and development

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

## 📜 License

</br>

[MIT](LICENSE) © 2026 lifeisavictory

VISI is a product of Hexagon. This project is not affiliated with the manufacturer of VISI.

## 👤 Author

</br>

<div align="center">

**lifeisavictory**

[![GitHub](https://img.shields.io/badge/GitHub-lifeisavictory-181717?style=for-the-badge&logo=github)](https://github.com/lifeisavictory)

</div>

<img src="https://capsule-render.vercel.app/api?type=waving&color=2B5288&height=80&section=footer" alt="Footer" width="100%"/>

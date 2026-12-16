<img src="https://capsule-render.vercel.app/api?type=waving&color=2B5288&height=120&section=header&text=Setup%20Sheet%20from%20CAM%20VISI&fontSize=36&fontColor=ffffff&fontAlignY=55&desc=VISI%20%E2%86%92%20HTML%20%7C%20no%20installation%20%7C%20offline&descSize=16&descAlignY=80&descAlign=50" alt="Header" width="100%"/>

<div align="center">

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[![License MIT](https://img.shields.io/badge/license-MIT-3DA639?style=for-the-badge)](LICENSE)
![Claude Code](https://img.shields.io/badge/Built_with-Claude_Code-D97757?style=for-the-badge&logo=claude&logoColor=white)

🇨🇿 [Česky](README.md) | 🇬🇧 **English**

</div>

> [!CAUTION]
> **The generated setup sheet must be checked against the project in VISI before use, in particular tool numbers, dimensions and times.**
>
> The software is provided free of charge, "as is", without warranty of any kind, under the terms of the [MIT License](LICENSE). The user is responsible for the handling of downloaded files and generated setup sheets, in particular for checking them, for their use in machine setup and machining, and for disclosing export data to third parties. To the extent permitted by applicable law, the author shall not be liable for any damage or other harm arising in connection with their use.

<div align="center">
<table>
<tr><th colspan="3">📑 Contents</th></tr>
<tr>
<td valign="top">
📌 <a href="#about">About</a><br>
📘 <a href="#documentation">Documentation</a><br>
🔒 <a href="#security">Security and data protection</a>
</td>
<td valign="top">
🛠️ <a href="#technology">Technology</a><br>
🤖 <a href="#ai">Transparency — AI and development</a>
</td>
<td valign="top">
📜 <a href="#license">License</a><br>
👤 <a href="#author">Author</a>
</td>
</tr>
</table>
</div>

## <a id="about"></a>📌 About

</br>

The application processes an export from the **VISI** CAM system (the report of operations and tools, called a *tool sheet* in VISI) and builds a **setup sheet** for machine setup. The output can be printed, saved as PDF or downloaded as a standalone HTML file.

The application consists of a single HTML file and runs entirely in the browser. It requires no installation or server and does not communicate over the network.

Example result built from the test data: [`example/generated_setup_sheet.html`](example/generated_setup_sheet.html), merged sheet from `test_data_merge/`: [`example/merged_setup_sheet.html`](example/merged_setup_sheet.html). GitHub displays HTML files as source text; to view the sheet, download the file (*Download raw file*) and open it in a browser.

The user interface and the generated sheet are in Czech.

## <a id="documentation"></a>📘 Documentation

</br>

<div align="center">

| 📘 [User guide](docs/user-guide.en.md) | 📚 [Reference](docs/reference.en.md) | 📝 [Changelog](CHANGELOG.en.md) | 🛡️ [Security policy](SECURITY.md) |
|:---:|:---:|:---:|:---:|
| procedure, features, printing and saving, installation, troubleshooting | controls, options, limits, template, data format | changes of the application | reporting security issues |

Documentation overview: [docs/README.en.md](docs/README.en.md). All documentation is in Czech and English; in the ZIP archive it is included as HTML pages for the browser (entry page `Dokumentace.html`).

</div>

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
npm run docs    # rebuilds the HTML documentation (Dokumentace.html, docs/*.html) from Markdown
npm run csp-hash # recomputes the script hash in the CSP after a change of the script in setup_sheet.html
```

| Path | Content |
|---|---|
| 🧾 `setup_sheet.html` | The complete application (HTML, CSS, JavaScript) |
| 📄 `data_export_report.htm` | Report template for VISI |
| 📖 `docs/` | Documentation (Czech and English): index `README.md`, guide `user-guide.md`, reference `reference.md`. The HTML pages for the ZIP archive (`Dokumentace.html`, `docs/*.html`) are built from them by `npm run docs`; the Markdown files are on GitHub only. The exception is the local log `docs/session-log.md`, which does not belong in the repository |
| 📝 `CHANGELOG.md`, `CHANGELOG.en.md` | Changelog following Keep a Changelog |
| 🛡️ `SECURITY.md` | Security policy and reporting issues |
| 📁 `test_data/` | Test data: sample export `generated.htm` and the `generated_files/` folder with logo and images, in the layout VISI writes them |
| 📁 `test_data_merge/` | Test data for **Spojení listů** (Merging sheets): two downloaded setup sheets `ABCD2026_OP10_setup_sheet.html` (20 tools) and `ABCD2026_OP20_setup_sheet.html` (30 tools, 20 of them the same as in the first) with images and values filled in by hand. The shared tools have deliberate deviations (diameter and name written differently, a different overhang, the reamer on another T number with another tool in its place); the operation images are placeholders |
| 🧾 `example/generated_setup_sheet.html` | Example result: setup sheet built from the test data |
| 🧾 `example/merged_setup_sheet.html` | Example result: merged sheet built from `test_data_merge/` (pairing as suggested) |
| 🧪 `test/sheet.test.js` | Functional tests (tools, times, images, drag & drop, downloaded sheet, example result up to date) |
| ⚙️ `test/build_example.js` | Builds the example result (`npm run example`) |
| ⚙️ `test/build_docs.js` | Builds the HTML documentation from Markdown (`npm run docs`) |
| ⚙️ `test/csp_hash.js` | Computes the script hash for the CSP (`npm run csp-hash`) |
| 🔒 `test/security.test.js` | Security tests |
| 🪝 `.githooks/pre-commit` | Runs the tests before every commit; stops the commit on failure |
| 🤖 `CLAUDE.md` | Instructions for the Claude Code AI assistant |

A change of the field order in the `data_export_report.htm` template requires a corresponding change of the `parseExport()` function in `setup_sheet.html`; a test in `test/security.test.js` checks that they match.

The example result must be rebuilt with `npm run example` after every change of `setup_sheet.html` or of the test data; otherwise the test in `test/sheet.test.js` fails and the pre-commit hook stops the commit. After every change of the script in `setup_sheet.html`, the hash in the CSP must also be recomputed with `npm run csp-hash`; with an outdated hash the browser does not run the script and the test in `test/security.test.js` fails.

The ZIP archive downloaded from GitHub (*Download ZIP*) contains only the files required to run the application and the documentation as HTML pages, without the Markdown files, tests, sample data and the example result (configured in `.gitattributes`).

Source code, comments and tests are in English; the user interface and the setup sheet are in Czech.

</details>

## <a id="ai"></a>🤖 Transparency — AI and development

</br>

**All code in this project was created by the AI assistant [Claude Code](https://claude.com/claude-code) by Anthropic under the direction and review of the author.** This applies to the application code, the template, the tests and the documentation, including this README.

| Author | Contribution |
|---|---|
| **lifeisavictory** | ✅ Requirements and specification, sample data from VISI, decisions on the procedure (storing the export in the images folder, security requirements, licence), review and approval of all changes |
| **AI Claude Code** | 🤖 Design and implementation of code, tests and documentation, security review, verification of changes by automated tests |

| Notice | |
|---|---|
| ⚠️ **Possible errors** | AI-generated code may contain errors, as may code written by a human. The generated setup sheet must therefore always be checked (see the notice below the title). |
| 🔌 **No AI at runtime** | The application does not use AI. No data is transmitted during its use, including to AI services. |

The notice is also included at the beginning of the source code of `setup_sheet.html`.

## <a id="license"></a>📜 License

</br>

[MIT](LICENSE) © 2026 lifeisavictory

Under the licence, any further use, modification or distribution of the software or of a substantial portion of it must keep the copyright notice and the licence text. The notice names the author and links to the original project:

```text
Copyright (c) 2026 lifeisavictory (https://github.com/lifeisavictory/SETUP-SHEET)
```

VISI is a product of Hexagon. This project is not affiliated with the manufacturer of VISI.

## <a id="author"></a>👤 Author

</br>

<div align="center">

**lifeisavictory**

[![GitHub](https://img.shields.io/badge/GitHub-lifeisavictory-181717?style=for-the-badge&logo=github)](https://github.com/lifeisavictory)

</div>

<img src="https://capsule-render.vercel.app/api?type=waving&color=2B5288&height=80&section=footer" alt="Footer" width="100%"/>

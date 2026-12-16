<div align="center">

🇨🇿 [Česky](CHANGELOG.md) | 🇬🇧 **English**

</div>

# 📝 Changelog

Notable changes of the application and the documentation. The format is based on [Keep a Changelog](https://keepachangelog.com/en/); the newest changes are at the top. Each release has a version number and the date on which the changes were merged into the main branch `main` (and so into the ZIP archive). The version number has the form *major.minor.patch* following the principles of Semantic Versioning:

- **major** is increased with an incompatible change: the application does not open sheets downloaded by the previous version, or a new report template has to be used in the VISI CAM system,
- **minor** is increased with a new feature compatible with the previous version,
- **patch** is increased with bug fixes and documentation changes only.

Changes in the development branch `dev` that are not yet in `main` are recorded under **Unreleased**. Earlier changes are in the commit history.

## [Unreleased]

No changes yet.

## [2.0.0] - 2026-12-16

### Added

- The last line of the setup sheet states the version of the application that made it; it is printed and saved. A merged sheet also states the versions of the merged sheets. **Editace listu** (Sheet editing) reports the version that made an opened sheet.

### Changed

- **Incompatible change:** the data in a downloaded sheet have the format `v3` with the application version (`app`). Sheets downloaded by versions 1.0.0 and 1.1.0 (format `v2`) cannot be opened in **Editace listu** (Sheet editing) or **Spojení listů** (Merging sheets); they have to be built again from the report.
- Between releases, the application in the development branch carries the version `X.Y.Z+dev` (the last release plus unreleased changes).
- The README states that the input is the VISI report called a *tool sheet* and the output a setup sheet.

## [1.1.0] - 2026-12-16

### Added

- Version number of the application in the top bar next to the title.

### Changed

- Releases have a version number (*major.minor.patch*) and a date; the release of 2026-12-16 is version 1.0.0.

### Fixed

- **Párování nástrojů** (Tool pairing): moving tools to another block no longer renumbers the other blocks. A block from which all tools have been moved stays in the drop-down list marked *prázdný* (empty), so the tools can be moved back.

## [1.0.0] - 2026-12-16

### Added

- Top bar with the menu **List z reportu** (Sheet from a report), **Prázdný list** (Empty sheet), **Editace listu** (Sheet editing) and **Spojení listů** (Merging sheets).
- **Editace listu** (Sheet editing): a sheet downloaded earlier can be opened, corrected and printed or downloaded again.
- **Spojení listů** (Merging sheets): up to 20 downloaded sheets merged into one with a **Párování nástrojů** (Tool pairing) table; operations are labelled *sheet number / original number* (e.g. `2/1`) and the sheet has a **Spojené listy** (Merged sheets) legend.
- **Vynechat z tisku** (Leave out of the print) and **Vynechat ze souboru** (Leave out of the file) options (project name, project folder and author name; operation images; times), each in the card of its button.
- Warning before an unsaved sheet is lost (page closed, menu switched, other files loaded).
- T number as a cell of its own in the empty sheet.
- Documentation in the `docs/` folder: user guide and reference (Czech and English), changelog and security policy.
- Documentation in the ZIP archive as HTML pages that open in a browser (entry page `Dokumentace.html`, the others in `docs/`); the Markdown files are on GitHub only.

### Changed

- The downloaded sheet carries the data for editing as readable JSON (format `v2`) with only the values the sheet shows; a corrected value replaces the value from the export. Sheets with `v1` data have to be built again.
- The tool block header has the same form in all sheets: label "T", T number and name.
- Lighter top bar; the options next to the buttons one under another.
- README shortened; the procedure and details are in the documentation.
- The options of the print and save cards are cleared when another menu item is chosen, and the browser does not restore them after a reload.
- The print and save cards are set apart by colour and the notes under the options are highlighted.
- The copyright notice in the licence and in the header of `setup_sheet.html` also links to the original project; it has to be kept in any further use.
- Note under the print options: "Projeví se pouze při tisku – otevřený soubor se nezmění." (Applies only when printing – the open file does not change.)

### Fixed

- Link to the licence in the caution of the user guide.

### Security

- Sheets opened in **Editace listu** (Sheet editing) and **Spojení listů** (Merging sheets) are processed as untrusted input; new tests of crafted merged sheets.
- A merge that would exceed the limit of 5000 operations is refused (such a sheet could not be opened again).

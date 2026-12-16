# 🛡️ Bezpečnostní pravidla / Security policy

🇨🇿 [Česky](#cesky) | 🇬🇧 [English](#english)

## <a id="cesky"></a>🇨🇿 Česky

### Podporované verze

Opravy se vydávají jen pro nejnovější verzi uvedenou v [záznamu změn](CHANGELOG.md), tj. aktuální stav hlavní větve `main` (archiv ZIP z **Code → Download ZIP**). Starší verze se neopravují; aktualizace spočívá v novém stažení archivu.

### Co je bezpečnostní chyba

Aplikace `setup_sheet.html` ani stažený seřizovací list nesmí ohrozit počítač, na kterém se otevřou. Za bezpečnostní chybu se považuje zejména:

- spuštění kódu z exportu VISI, ze staženého nebo podvrženého seřizovacího listu nebo z obrázku,
- komunikace po síti nebo načtení externího zdroje,
- uložení dat v prohlížeči nebo zápis na disk mimo stažení listu na pokyn uživatele,
- únik údajů, které měla volba **Vynechat ze souboru** odstranit,
- zablokování stránky podvrženým vstupem (např. extrémně dlouhou hodnotou).

Pravidla a jejich technické zajištění popisuje oddíl *Bezpečnost a ochrana dat* v [README](README.md) a v [návodu k použití](docs/user-guide.md).

### Hlášení chyby

Chybu nahlaste neveřejně přes GitHub: na stránce repozitáře záložka **Security → Report a vulnerability**. Podrobnosti chyby prosím nezveřejňujte v issues ani jinde, dokud není opravena. Uveďte popis chyby, postup nebo soubor, kterým ji lze vyvolat, a použitý prohlížeč.

## <a id="english"></a>🇬🇧 English

### Supported versions

Fixes are released only for the latest version listed in the [changelog](CHANGELOG.en.md), i.e. the current state of the main branch `main` (the ZIP archive from **Code → Download ZIP**). Older versions are not fixed; updating means downloading the archive again.

### What is a security issue

Neither the `setup_sheet.html` application nor a downloaded setup sheet may endanger the computer on which they are opened. A security issue is in particular:

- running code from a VISI export, from a downloaded or crafted setup sheet or from an image,
- network communication or loading an external resource,
- storing data in the browser or writing to the disk other than downloading the sheet at the user's request,
- leaking details that the **Vynechat ze souboru** (Leave out of the file) option was to remove,
- blocking the page with crafted input (e.g. an extremely long value).

The rules and how they are enforced are described in the *Security and data protection* section of the [README](README.en.md) and of the [user guide](docs/user-guide.en.md).

### Reporting an issue

Report the issue privately through GitHub: on the repository page, **Security → Report a vulnerability**. Please do not publish the details in issues or elsewhere until the issue is fixed. Include a description, the steps or a file that trigger it, and the browser used.

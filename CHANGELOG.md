<div align="center">

🇨🇿 **Česky** | 🇬🇧 [English](CHANGELOG.en.md)

</div>

# 📝 Záznam změn

Významné změny aplikace a dokumentace. Formát vychází z [Keep a Changelog](https://keepachangelog.com/cs/); nejnovější změny jsou nahoře. Každé vydání má číslo verze a datum, kdy byly změny sloučeny do hlavní větve `main` (a tedy do archivu ZIP). Číslo verze má tvar *hlavní.vedlejší.opravná* podle zásad Semantic Versioning:

- **hlavní** se zvýší při nekompatibilní změně: aplikace neotevře listy stažené předchozí verzí, nebo je nutné v CAM systému VISI použít novou šablonu reportu,
- **vedlejší** se zvýší při nové funkci, která je kompatibilní s předchozí verzí,
- **opravná** se zvýší jen při opravách chyb a úpravách dokumentace.

Změny ve vývojové větvi `dev`, které v `main` ještě nejsou, se zapisují do oddílu **Nevydáno**. Dřívější změny jsou v historii commitů.

## [Nevydáno]

Zatím žádné změny.

## [2.0.0] - 2026-12-16

### Přidáno

- Poslední řádek seřizovacího listu uvádí verzi aplikace, ve které list vznikl; tiskne se i ukládá. Spojený list uvádí i verze spojených listů. **Editace listu** po otevření hlásí verzi, ve které list vznikl.

### Změněno

- **Nekompatibilní změna:** data ve staženém listu mají formát `v3` s verzí aplikace (`app`). Listy stažené verzemi 1.0.0 a 1.1.0 (formát `v2`) nelze otevřít v **Editaci listu** ani ve **Spojení listů**; je nutné je sestavit znovu z reportu.
- Mezi vydáními nese aplikace ve vývojové větvi verzi `X.Y.Z+dev` (poslední vydání a neuvolněné změny).
- README uvádí, že vstupem je report VISI označovaný jako *tool sheet* a výstupem seřizovací list (*setup sheet*).

## [1.1.0] - 2026-12-16

### Přidáno

- Číslo verze aplikace v horním pruhu vedle nadpisu.

### Změněno

- Vydání mají číslo verze (*hlavní.vedlejší.opravná*) a datum; vydání z 2026-12-16 je verze 1.0.0.

### Opraveno

- **Párování nástrojů:** přesunutím nástrojů do jiného bloku se ostatní bloky už nepřečíslují. Blok, ze kterého byly přesunuty všechny nástroje, zůstane v rozbalovacím seznamu s označením *prázdný*, takže nástroje lze vrátit zpět.

## [1.0.0] - 2026-12-16

### Přidáno

- Horní pruh s menu **List z reportu**, **Prázdný list**, **Editace listu** a **Spojení listů**.
- **Editace listu:** dříve stažený list lze otevřít, opravit a znovu vytisknout nebo stáhnout.
- **Spojení listů:** spojení až 20 stažených listů do jednoho s tabulkou **Párování nástrojů**; operace jsou označeny *číslo listu / původní číslo* (např. `2/1`) a list má legendu **Spojené listy**.
- Volby **Vynechat z tisku** a **Vynechat ze souboru** (název projektu, adresář projektu a jméno autora; obrázky operací; časy), každá v kartě svého tlačítka.
- Upozornění před ztrátou neuloženého listu (zavření stránky, přepnutí menu, načtení jiných souborů).
- Číslo T jako samostatná buňka v prázdném listu.
- Dokumentace ve složce `docs/`: návod k použití a reference (česky a anglicky), záznam změn a bezpečnostní pravidla.
- Dokumentace v archivu ZIP jako stránky HTML, které se otevřou v prohlížeči (vstupní stránka `Dokumentace.html`, ostatní v `docs/`); soubory Markdown jsou jen na GitHubu.

### Změněno

- Stažený list nese data pro editaci jako čitelný JSON (formát `v2`) a jen s hodnotami, které list ukazuje; opravená hodnota nahradí hodnotu z exportu. Listy s daty `v1` je nutné sestavit znovu.
- Hlavička bloku nástroje má ve všech listech stejnou podobu: popisek „T“, číslo T a název.
- Světlejší horní pruh, volby u tlačítek seřazené pod sebou.
- README zkráceno; postup a podrobnosti jsou v dokumentaci.
- Volby karet tisku a uložení se při přepnutí položky menu zruší a prohlížeč je po obnovení stránky nevrací.
- Karty tisku a uložení jsou barevně odlišené a poznámky pod volbami zvýrazněné.
- Oznámení o autorských právech v licenci a v hlavičce `setup_sheet.html` uvádí i odkaz na původní projekt; při dalším použití je nutné ho zachovat.
- Poznámka u voleb tisku: „Projeví se pouze při tisku – otevřený soubor se nezmění.“

### Opraveno

- Odkaz na licenci v upozornění návodu k použití.

### Bezpečnost

- Listy otevřené v **Editaci listu** a **Spojení listů** se zpracovávají jako nedůvěryhodný vstup; nové testy podvržených spojených listů.
- Spojení, které by překročilo limit 5000 operací, aplikace odmítne (takový list by nešel znovu otevřít).

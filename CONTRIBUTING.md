# Contributing to h4ckCodePlug

Thanks for helping! h4ckCodePlug is created and maintained by **Chris Cruz (h4ckd4d)**, and every contribution is welcome: code, translations, radio tests, bug reports and ideas.

## Ways to help

### Test with your radio
The most valuable contribution. Open an issue using the **New radio / radio test** template and tell us:
- the exact model (and other names it is sold under);
- the cable you use (FTDI, CH340, PL2303…);
- what worked and what failed, with the app's status-bar message.

If the app can read your radio, attach the `.bin` backup it saved (remove personal data first if you prefer). For radios the app cannot read yet, a codeplug file saved by the official CPS helps a lot.

### Translate
All app texts are in [`ui/src/i18n.ts`](ui/src/i18n.ts). Each entry is a row with one column per language, in the order of `LANGS`. To fix a translation, edit the text. To add a language, append it to `LANGS` and add a column to every row. Missing columns fall back to English.

### Report bugs and ideas
Use [Issues](https://github.com/H4ckD4d/h4ckCodePlug/issues). Include your OS, the app version (About tab) and steps to reproduce.

### Send code
1. Fork the repository and create a branch.
2. Build and test:
   ```sh
   npm install
   npm run dev      # run the app
   cargo test       # core tests
   npm --prefix ui run build   # type-check the UI
   ```
3. Open a pull request describing what changed and how you tested it.

## Ground rules

- Do not copy code, names or branding from closed-source software. Radio protocols must come from your own analysis, public documentation or GPL-compatible projects, credited in the code.
- New source files carry the GPL-3.0 header and the copyright line `Copyright (C) 2026 Chris Cruz (h4ckd4d)`.
- By contributing you agree that your contribution is licensed under GPL-3.0-or-later.
- Be kind. This is a hobby project made by and for radio amateurs. 73!

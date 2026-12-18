<div align="center">

<img src="src-tauri/icons/128x128@2x.png" width="110" alt="h4ckCodePlug logo">

# h4ckCodePlug

**A free, open-source codeplug editor for DMR and analog two-way radios.**

Built by **Chris Cruz ([h4ckd4d](https://github.com/H4ckD4d))**

[![Release](https://img.shields.io/github/v/release/H4ckD4d/h4ckCodePlug?label=download&color=0f7b6c)](https://github.com/H4ckD4d/h4ckCodePlug/releases/latest)
[![CI](https://github.com/H4ckD4d/h4ckCodePlug/actions/workflows/ci.yml/badge.svg)](https://github.com/H4ckD4d/h4ckCodePlug/actions/workflows/ci.yml)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE)
![Platforms](https://img.shields.io/badge/macOS%20%7C%20Windows%20%7C%20Linux-supported-555)
[![Sponsor](https://img.shields.io/badge/sponsor-%E2%9D%A4-e0567a)](#support-the-project)

[Download](#download) · [Features](#features) · [Supported radios](#supported-radios) · [Contributing](#contributing) · [Support the project](#support-the-project)

![h4ckCodePlug main window](docs/screenshot.png)

</div>

## Why h4ckCodePlug?

Programming a DMR radio usually means an old, Windows-only, closed-source CPS that is different for every brand. h4ckCodePlug gives hams one modern editor that:

- **runs everywhere**: native on macOS (Apple Silicon and Intel), Windows (x64 and ARM) and Linux;
- **speaks your language**: English, Português, Español, Français, Deutsch, Italiano, Русский, 中文 and 日本語;
- **keeps your data open**: codeplugs are plain `.yaml`/`.json` files you can back up, diff and share;
- **catches mistakes before they reach the radio** with live validation;
- **connects to the tools you already use**: CHIRP, RadioID.net and BrandMeister.

## Features

| | |
|---|---|
| 📻 **Read from the radio** | Reads Kydera-family radios (Radioddity GD-88, Retevis RT73 / DB25-D) over the USB cable, saves a `.bin` backup and opens every channel, zone, contact, RX group and scan list for editing. |
| ✏️ **Full editor** | Channels, zones, contacts (talkgroups), RX groups and general settings. Search, duplicate, reorder, undo/redo (⌘/Ctrl+Z). Renaming a channel or contact updates every reference to it. |
| ✅ **Live validation** | Broken references, color code, timeslot, frequencies outside the radio's bands, name length and memory limits. |
| 🔁 **CHIRP** | Import and export CHIRP CSV files to program the whole Baofeng, BTECH, Quansheng and Retevis analog lineup. |
| 🌐 **RadioID.net** | Look up your own DMR ID by callsign and import every ham in a country, state or city as contacts. |
| 🗼 **BrandMeister** | Import the talkgroup list by prefix (e.g. `310` for the USA, `724` for Brazil). |
| 📄 **Spreadsheets** | Import and export channels as CSV for Excel, Google Sheets or LibreOffice. |
| ⌨️ **Command line** | `h4ckcp` validates, converts and reads radios from scripts. |
| 🌙 **Dark mode** | Follows your system theme. |

## Download

Get the installer for your system on the **[Releases page](https://github.com/H4ckD4d/h4ckCodePlug/releases/latest)**:

| System | File |
|---|---|
| macOS (Apple Silicon and Intel) | `h4ckCodePlug_x.y.z_universal.dmg` |
| Windows (x64 / ARM64) | `.msi` or `-setup.exe` |
| Linux (x64 / ARM64) | `.AppImage`, `.deb` or `.rpm` |

**macOS:** the app is not notarized by Apple yet, so the first launch needs a right-click > **Open**. See [docs/macos.md](docs/macos.md).

## Supported radios

| Radio | Also sold as | Status |
|---|---|---|
| Radioddity GD-88 | | ✅ read by cable (tested with a real radio) |
| Retevis RT73 | Radioddity DB25-D, Kydera CDR-300UV | 🧪 read by cable (testing) |
| Radioddity DB40-D | | 🗓️ planned |
| BTECH DMR-6X2UV | AnyTone AT-D878UV family | 🗓️ planned |
| Baofeng DM-1701 / DM-32UV | Retevis RT84, TYT MD-UV380 | 🗓️ planned |
| Baofeng UV-5R, UV-5RM, UV-82, UV-9R, BF-888S, UV-17 | UV-5RA, UV-5X, BF-F8HP… | 🔁 via CHIRP CSV |
| BTECH UV-5X3, UV-25X2, GMRS-50X1 | | 🔁 via CHIRP CSV |
| Quansheng UV-K5, Retevis RT22 and any radio CHIRP supports | | 🔁 via CHIRP CSV |

**Via CHIRP CSV:** read the radio in [CHIRP](https://chirpmyradio.com), export a CSV and use *Import > CHIRP CSV* here. To write, use *Export > CHIRP CSV* and import it in CHIRP. Direct cable writing is on the roadmap.

Own a radio that is not on the list? [Open an issue](https://github.com/H4ckD4d/h4ckCodePlug/issues/new/choose) with the model, and if you can, attach a codeplug read from it. That is the fastest way to get it supported.

## Roadmap

- [x] Cross-platform editor with validation, undo/redo and CSV
- [x] Read Kydera-family radios by cable (GD-88, RT73/DB25-D)
- [x] CHIRP, RadioID.net and BrandMeister integration
- [x] App in 9 languages
- [ ] Write to Kydera-family radios
- [ ] Native drivers for BTECH/AnyTone, Baofeng DMR and TYT
- [ ] Signed and notarized macOS builds

## Contributing

**Every contribution is welcome**, whether you write code or not:

- 📻 **Test with your radio** and report what works and what doesn't.
- 🐛 **Report bugs** or suggest ideas in [Issues](https://github.com/H4ckD4d/h4ckCodePlug/issues).
- 🌍 **Translate** the app: all texts live in [`ui/src/i18n.ts`](ui/src/i18n.ts), one column per language.
- 💻 **Send code**: see [CONTRIBUTING.md](CONTRIBUTING.md) for how to build and test.
- ⭐ **Star the repo** and tell your local club about it.

### Building from source

Requirements: stable [Rust](https://rustup.rs), Node.js 22+ and, on Linux, the [Tauri dependencies](https://v2.tauri.app/start/prerequisites/).

```sh
npm install          # installs the Tauri CLI and the UI
npm run dev          # runs the app in development mode
npm run build        # builds the installer for your system
cargo test           # core tests
cargo run -p h4ckcp -- validate examples/example.yaml
```

```
crates/codeplug-core   Rust core: data model, validation, CSV, CHIRP, radio drivers
crates/h4ckcp-cli      command-line tool
src-tauri              desktop app (Tauri 2)
ui                     user interface (React + TypeScript + Vite)
```

## Support the project

h4ckCodePlug is free and always will be. Supporting radios means buying them, cables included, and spending many hours on reverse engineering. If the app saves you time, please consider a donation:

<a href="https://github.com/sponsors/H4ckD4d"><img src="https://img.shields.io/badge/GitHub%20Sponsors-support%20h4ckd4d-e0567a?logo=githubsponsors&logoColor=white" alt="Sponsor on GitHub" height="28"></a>

Every donation goes to test radios, cables and Apple notarization for a smoother macOS install. Thank you! 73!

## Credits

Created and maintained by **Chris Cruz ([h4ckd4d](https://github.com/H4ckD4d))**. All design and development of h4ckCodePlug is his work.

No code, name or branding of third-party software was copied. Protocol research builds on public documentation and free software: the Kydera-family protocol follows the reverse-engineering work in [RT73-utils](https://github.com/davidmpye/RT73-utils) by David Pye M0DMP (GPL-3.0), and [qdmr](https://github.com/hmatuschek/qdmr) by Hannes Matuschek DM3MAT (GPL-3.0) is a general reference. Thanks also to [CHIRP](https://chirpmyradio.com), [RadioID.net](https://radioid.net) and [BrandMeister](https://brandmeister.network).

## License

Copyright © 2026 Chris Cruz (h4ckd4d).

This program is free software: you can redistribute it and/or modify it under the terms of the [GNU General Public License version 3](LICENSE) or (at your option) any later version. Derivative works must keep this copyright notice and the author's credits.

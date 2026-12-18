# h4ckCodePlug

**Editor de codeplug multiplataforma para rádios DMR, criado por Chris Cruz aka h4ckd4d.**

Funciona em **Windows, macOS (Intel e Apple Silicon) e Linux**, é software livre (GPL-3.0) e guarda seus codeplugs num formato aberto, fácil de versionar.

![Tela do h4ckCodePlug](docs/screenshot.png)

> ⚠️ **Projeto em fase inicial.** O editor de arquivos já funciona. Rádios da família Kydera (GD-88, RT73/DB25-D) já podem ser **lidos**: o app salva um backup `.bin` e abre canais, zonas, contatos, grupos RX e listas de scan para edição. A gravação no rádio está em desenvolvimento.

## O que já faz

- Edita canais, zonas, contatos (talkgroups), grupos RX e configurações gerais
- Desfazer/refazer (Ctrl/⌘+Z), duplicar, reordenar
- Renomear um canal ou contato atualiza todas as referências a ele
- Validação em tempo real: referências quebradas, color code, timeslot, frequência fora da faixa do rádio, limites de nomes e quantidades
- Importa e exporta canais em CSV (Excel, Google Sheets, LibreOffice)
- Formato aberto `.yaml` / `.json`; também abre leituras de rádio `.bin`
- Linha de comando `h4ckcp` para automação
- Leitura da memória do rádio para backup (`h4ckcp dump --model radioddity-gd88 --port /dev/cu.usbserial-XXXX`)
- Modo escuro automático

## Rádios

| Rádio | Também vendido como | Status |
|---|---|---|
| Retevis RT73 | Radioddity DB25-D, Kydera CDR-300UV | leitura completa (em teste) |
| Radioddity DB40-D | | planejado |
| Radioddity GD-88 | | leitura completa (testado com rádio real) |
| BTECH DMR-6X2UV | | planejado |

Quer ajudar com outro modelo? Abra uma issue com o modelo e, se possível, um arquivo de codeplug lido do rádio.

## Instalação

Baixe o instalador na página de [Releases](https://github.com/H4ckD4d/h4ckCodePlug/releases).

**macOS:** enquanto o app não for assinado pela Apple, o macOS pode dizer que ele "não pode ser aberto". Veja [docs/macos.md](docs/macos.md).

## Desenvolvimento

Requisitos: [Rust](https://rustup.rs) estável, Node.js 22+ e, no Linux, as [dependências do Tauri](https://v2.tauri.app/start/prerequisites/).

```sh
npm install          # instala a CLI do Tauri e a interface
npm run dev          # abre o app em modo desenvolvimento
npm run build        # gera o instalador para o seu sistema
cargo test           # testes do núcleo
cargo run -p h4ckcp -- validate examples/exemplo.yaml
```

Estrutura:

```
crates/codeplug-core   núcleo em Rust: modelo, validação, CSV, interface com rádios
crates/h4ckcp-cli      linha de comando
src-tauri              app desktop (Tauri 2)
ui                     interface (React + TypeScript + Vite)
```

Para publicar uma versão: ajuste a versão em `src-tauri/tauri.conf.json` e crie uma Release com a tag `vX.Y.Z` no GitHub (ou rode Actions > Release > Run workflow). O GitHub Actions gera os instaladores para todos os sistemas e anexa na Release.

## Créditos

Criado e mantido por **Chris Cruz aka h4ckd4d** ([@H4ckD4d](https://github.com/H4ckD4d)).

Inspirado pela ideia de editores de codeplug da comunidade de radioamadorismo. Nenhum código, nome ou marca de software de terceiros foi copiado. A pesquisa de protocolos se apoia em documentação pública e em projetos livres: o protocolo da família Kydera segue o trabalho de engenharia reversa do [RT73-utils](https://github.com/davidmpye/RT73-utils) de David Pye M0DMP (GPL-3.0), e o [qdmr](https://github.com/hmatuschek/qdmr) (GPL-3.0) serve de referência geral.

## Licença

Copyright © 2026 Chris Cruz aka h4ckd4d.

Este programa é software livre: você pode redistribuí-lo e/ou modificá-lo sob os termos da [GNU General Public License versão 3](LICENSE) ou (a seu critério) qualquer versão posterior. Trabalhos derivados devem manter este aviso de copyright e os créditos ao autor.

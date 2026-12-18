// h4ckCodePlug — editor de codeplug multiplataforma para rádios DMR
// Copyright (C) 2026 Chris Cruz aka h4ckd4d
// SPDX-License-Identifier: GPL-3.0-or-later

use clap::{Parser, Subcommand};
use codeplug_core::{csv_io, radio, validate, Codeplug, CREDITS};
use std::path::PathBuf;
use std::process::ExitCode;

#[derive(Parser)]
#[command(name = "h4ckcp", version, about = "h4ckCodePlug — por Chris Cruz aka h4ckd4d")]
struct Cli {
    #[command(subcommand)]
    cmd: Cmd,
}

#[derive(Subcommand)]
enum Cmd {
    /// Cria um codeplug vazio (.yaml ou .json)
    New { file: PathBuf },
    /// Valida um codeplug, opcionalmente contra os limites de um rádio
    Validate {
        file: PathBuf,
        #[arg(long)]
        model: Option<String>,
    },
    /// Converte entre YAML e JSON
    Convert { input: PathBuf, output: PathBuf },
    /// Exporta os canais para CSV
    ExportCsv { file: PathBuf, csv: PathBuf },
    /// Importa canais de um CSV (substitui os canais do codeplug)
    ImportCsv { file: PathBuf, csv: PathBuf },
    /// Lista os rádios conhecidos e o status do suporte
    Radios,
    /// Lista as portas USB/seriais conectadas
    Ports,
    /// Lê a memória do rádio (só leitura) e salva um backup .bin
    Dump {
        /// Modelo do rádio (veja `h4ckcp radios`)
        #[arg(long)]
        model: String,
        /// Porta serial, ex.: /dev/cu.usbserial-XXXX ou COM3
        #[arg(long)]
        port: String,
        /// Arquivo de saída
        #[arg(long, default_value = "backup-radio.bin")]
        out: PathBuf,
    },
}

fn main() -> ExitCode {
    match run(Cli::parse()) {
        Ok(code) => code,
        Err(e) => {
            eprintln!("erro: {e}");
            ExitCode::FAILURE
        }
    }
}

fn run(cli: Cli) -> codeplug_core::Result<ExitCode> {
    match cli.cmd {
        Cmd::New { file } => {
            Codeplug::new().save(&file)?;
            println!("criado {}", file.display());
        }
        Cmd::Validate { file, model } => {
            let cp = Codeplug::load(&file)?;
            let m = match model.or(cp.radio_model.clone()) {
                Some(id) => Some(radio::find_model(&id).ok_or_else(|| {
                    codeplug_core::Error::Radio(format!("modelo '{id}' desconhecido"))
                })?),
                None => None,
            };
            let issues = validate::validate(&cp, m);
            let errors = issues.iter().filter(|i| i.severity == validate::Severity::Error).count();
            for i in &issues {
                let tag = match i.severity {
                    validate::Severity::Error => "ERRO ",
                    validate::Severity::Warning => "AVISO",
                };
                println!("{tag} {}: {}", i.location, i.message);
            }
            println!("{} erro(s), {} aviso(s)", errors, issues.len() - errors);
            if errors > 0 {
                return Ok(ExitCode::FAILURE);
            }
        }
        Cmd::Convert { input, output } => {
            Codeplug::load(&input)?.save(&output)?;
            println!("{} -> {}", input.display(), output.display());
        }
        Cmd::ExportCsv { file, csv } => {
            let cp = Codeplug::load(&file)?;
            std::fs::write(&csv, csv_io::export_channels(&cp)?)?;
            println!("{} canais exportados", cp.channels.len());
        }
        Cmd::ImportCsv { file, csv } => {
            let mut cp = Codeplug::load(&file)?;
            cp.channels = csv_io::import_channels(&std::fs::read_to_string(&csv)?)?;
            cp.save(&file)?;
            println!("{} canais importados", cp.channels.len());
        }
        Cmd::Radios => {
            println!("{CREDITS}\n");
            for m in radio::MODELS {
                let alias = if m.aliases.is_empty() { String::new() } else { format!(" (= {})", m.aliases.join(", ")) };
                println!("{:<20} {}{}  [{:?}]", m.id, m.name, alias, m.status);
            }
        }
        Cmd::Dump { model, port, out } => {
            println!("Lendo o rádio em {port}... (só leitura)");
            let img = radio::read_raw(&model, &port, &mut |p| {
                eprint!("\r{:3.0}%", p * 100.0);
            })?;
            eprintln!();
            std::fs::write(&out, &img.data)?;
            println!("handshake: {}", img.handshake_hex);
            println!("{} blocos, {} bytes salvos em {}", img.blocks, img.data.len(), out.display());
            println!("modelo: {} | firmware: {} | série: {}", img.info.model, img.info.firmware, img.info.serial);
        }
        Cmd::Ports => {
            let ports = radio::list_ports()?;
            if ports.is_empty() {
                println!("nenhuma porta encontrada");
            }
            for p in ports {
                println!("{}  {}", p.name, p.description);
            }
        }
    }
    Ok(ExitCode::SUCCESS)
}

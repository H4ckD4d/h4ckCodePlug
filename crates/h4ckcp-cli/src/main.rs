// h4ckCodePlug — cross-platform codeplug editor for DMR radios
// Copyright (C) 2026 Chris Cruz (h4ckd4d)
// SPDX-License-Identifier: GPL-3.0-or-later

use clap::{Parser, Subcommand};
use codeplug_core::{csv_io, radio, validate, Codeplug, CREDITS};
use std::path::PathBuf;
use std::process::ExitCode;

#[derive(Parser)]
#[command(name = "h4ckcp", version, about = "h4ckCodePlug — built by Chris Cruz (h4ckd4d)")]
struct Cli {
    #[command(subcommand)]
    cmd: Cmd,
}

#[derive(Subcommand)]
enum Cmd {
    /// Create an empty codeplug (.yaml or .json)
    New { file: PathBuf },
    /// Validate a codeplug, optionally against a radio's limits
    Validate {
        file: PathBuf,
        #[arg(long)]
        model: Option<String>,
    },
    /// Convert between YAML and JSON
    Convert { input: PathBuf, output: PathBuf },
    /// Export channels to CSV
    ExportCsv { file: PathBuf, csv: PathBuf },
    /// Import channels from a CSV (replaces the codeplug's channels)
    ImportCsv { file: PathBuf, csv: PathBuf },
    /// List known radios and their support status
    Radios,
    /// List connected USB/serial ports
    Ports,
    /// Read the radio memory (read-only) and save a .bin backup
    Dump {
        /// Radio model (see `h4ckcp radios`)
        #[arg(long)]
        model: String,
        /// Serial port, e.g. /dev/cu.usbserial-XXXX or COM3
        #[arg(long)]
        port: String,
        /// Output file
        #[arg(long, default_value = "backup-radio.bin")]
        out: PathBuf,
    },
}

fn main() -> ExitCode {
    match run(Cli::parse()) {
        Ok(code) => code,
        Err(e) => {
            eprintln!("error: {e}");
            ExitCode::FAILURE
        }
    }
}

fn run(cli: Cli) -> codeplug_core::Result<ExitCode> {
    match cli.cmd {
        Cmd::New { file } => {
            Codeplug::new().save(&file)?;
            println!("created {}", file.display());
        }
        Cmd::Validate { file, model } => {
            let cp = Codeplug::load(&file)?;
            let m = match model.or(cp.radio_model.clone()) {
                Some(id) => Some(radio::find_model(&id).ok_or_else(|| {
                    codeplug_core::Error::Radio(format!("unknown model '{id}'"))
                })?),
                None => None,
            };
            let issues = validate::validate(&cp, m);
            let errors = issues.iter().filter(|i| i.severity == validate::Severity::Error).count();
            for i in &issues {
                let tag = match i.severity {
                    validate::Severity::Error => "ERROR",
                    validate::Severity::Warning => "WARN ",
                };
                println!("{tag} {}: {}", i.location, i.message);
            }
            println!("{} error(s), {} warning(s)", errors, issues.len() - errors);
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
            println!("{} channels exported", cp.channels.len());
        }
        Cmd::ImportCsv { file, csv } => {
            let mut cp = Codeplug::load(&file)?;
            cp.channels = csv_io::import_channels(&std::fs::read_to_string(&csv)?)?;
            cp.save(&file)?;
            println!("{} channels imported", cp.channels.len());
        }
        Cmd::Radios => {
            println!("{CREDITS}\n");
            for m in radio::MODELS {
                let alias = if m.aliases.is_empty() { String::new() } else { format!(" (= {})", m.aliases.join(", ")) };
                println!("{:<20} {}{}  [{:?}]", m.id, m.name, alias, m.status);
            }
        }
        Cmd::Dump { model, port, out } => {
            println!("Reading the radio on {port}... (read-only)");
            let img = radio::read_raw(&model, &port, &mut |p| {
                eprint!("\r{:3.0}%", p * 100.0);
            })?;
            eprintln!();
            std::fs::write(&out, &img.data)?;
            println!("handshake: {}", img.handshake_hex);
            println!("{} blocks, {} bytes saved to {}", img.blocks, img.data.len(), out.display());
            println!("model: {} | firmware: {} | serial: {}", img.info.model, img.info.firmware, img.info.serial);
        }
        Cmd::Ports => {
            let ports = radio::list_ports()?;
            if ports.is_empty() {
                println!("no ports found");
            }
            for p in ports {
                println!("{}  {}", p.name, p.description);
            }
        }
    }
    Ok(ExitCode::SUCCESS)
}

// h4ckCodePlug — cross-platform codeplug editor for DMR radios
// Copyright (C) 2026 Chris Cruz (h4ckd4d)
// SPDX-License-Identifier: GPL-3.0-or-later

// Esconde o console extra no Windows em builds de release.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod online;

use codeplug_core::{chirp_csv, csv_io, radio, validate, Codeplug, CREDITS};
use std::path::PathBuf;
use tauri::{AppHandle, Emitter};

type CmdResult<T> = Result<T, String>;

fn s<E: std::fmt::Display>(e: E) -> String {
    e.to_string()
}

#[tauri::command]
fn credits() -> &'static str {
    CREDITS
}

#[tauri::command]
fn new_codeplug() -> Codeplug {
    Codeplug::new()
}

#[tauri::command]
fn open_codeplug(path: PathBuf) -> CmdResult<Codeplug> {
    Codeplug::load(&path).map_err(s)
}

#[tauri::command]
fn save_codeplug(path: PathBuf, codeplug: Codeplug) -> CmdResult<()> {
    codeplug.save(&path).map_err(s)
}

#[tauri::command]
fn validate_codeplug(codeplug: Codeplug, model: Option<String>) -> Vec<validate::Issue> {
    let m = model.as_deref().and_then(radio::find_model);
    validate::validate(&codeplug, m)
}

#[tauri::command]
fn export_csv(path: PathBuf, codeplug: Codeplug) -> CmdResult<()> {
    std::fs::write(path, csv_io::export_channels(&codeplug).map_err(s)?).map_err(s)
}

#[tauri::command]
fn import_csv(path: PathBuf) -> CmdResult<Vec<codeplug_core::Channel>> {
    csv_io::import_channels(&std::fs::read_to_string(path).map_err(s)?).map_err(s)
}

#[tauri::command]
fn export_chirp(path: PathBuf, codeplug: Codeplug) -> CmdResult<usize> {
    std::fs::write(path, chirp_csv::export(&codeplug).map_err(s)?).map_err(s)?;
    Ok(codeplug.channels.len())
}

#[tauri::command]
fn import_chirp(path: PathBuf) -> CmdResult<Vec<codeplug_core::Channel>> {
    chirp_csv::import(&std::fs::read_to_string(path).map_err(s)?).map_err(s)
}

#[tauri::command]
async fn radioid_lookup(query: String) -> CmdResult<Vec<online::DmrUser>> {
    tauri::async_runtime::spawn_blocking(move || online::radioid_lookup(&query)).await.map_err(s)?
}

#[tauri::command]
async fn radioid_country(app: AppHandle, country: String) -> CmdResult<Vec<online::DmrUser>> {
    tauri::async_runtime::spawn_blocking(move || {
        online::radioid_country(&country, &mut |p| {
            let _ = app.emit("net-progress", p);
        })
    })
    .await
    .map_err(s)?
}

#[tauri::command]
async fn brandmeister_talkgroups(prefix: String) -> CmdResult<Vec<online::Talkgroup>> {
    tauri::async_runtime::spawn_blocking(move || online::brandmeister_talkgroups(&prefix)).await.map_err(s)?
}

#[tauri::command]
fn list_models() -> &'static [radio::RadioModel] {
    radio::MODELS
}

#[tauri::command]
fn list_ports() -> CmdResult<Vec<radio::PortInfo>> {
    radio::list_ports().map_err(s)
}

#[derive(serde::Serialize)]
struct RadioRead {
    image: codeplug_core::kydera::RawImage,
    codeplug: Codeplug,
}

/// Lê a memória do rádio (só leitura) e salva o backup bruto em `path`.
/// Roda fora da thread da interface e envia o progresso no evento "radio-progress".
#[tauri::command]
async fn dump_radio(app: AppHandle, model: String, port: String, path: PathBuf) -> CmdResult<RadioRead> {
    tauri::async_runtime::spawn_blocking(move || {
        let image = radio::read_raw(&model, &port, &mut |p| {
            let _ = app.emit("radio-progress", p);
        })
        .map_err(s)?;
        // O backup é salvo antes de qualquer interpretação dos dados.
        std::fs::write(&path, &image.data).map_err(s)?;
        let codeplug = codeplug_core::kydera_map::decode(&image.data, Some(&model)).map_err(s)?;
        Ok(RadioRead { image, codeplug })
    })
    .await
    .map_err(s)?
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            credits,
            new_codeplug,
            open_codeplug,
            save_codeplug,
            validate_codeplug,
            export_csv,
            import_csv,
            list_models,
            list_ports,
            dump_radio,
            export_chirp,
            import_chirp,
            radioid_lookup,
            radioid_country,
            brandmeister_talkgroups
        ])
        .run(tauri::generate_context!())
        .expect("failed to start h4ckCodePlug");
}

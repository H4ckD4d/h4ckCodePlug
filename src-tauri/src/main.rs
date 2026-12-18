// h4ckCodePlug — editor de codeplug multiplataforma para rádios DMR
// Copyright (C) 2026 Chris Cruz aka h4ckd4d
// SPDX-License-Identifier: GPL-3.0-or-later

// Esconde o console extra no Windows em builds de release.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use codeplug_core::{csv_io, radio, validate, Codeplug, CREDITS};
use std::path::PathBuf;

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
fn list_models() -> &'static [radio::RadioModel] {
    radio::MODELS
}

#[tauri::command]
fn list_ports() -> CmdResult<Vec<radio::PortInfo>> {
    radio::list_ports().map_err(s)
}

#[tauri::command]
fn read_radio(model: String, port: String) -> CmdResult<Codeplug> {
    let mut d = radio::driver_for(&model).map_err(s)?;
    d.read(&port, &mut |_| {}).map_err(s)
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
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
            read_radio
        ])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o h4ckCodePlug");
}

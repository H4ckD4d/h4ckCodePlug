// h4ckCodePlug — editor de codeplug multiplataforma para rádios DMR
// Copyright (C) 2026 Chris Cruz aka h4ckd4d
// SPDX-License-Identifier: GPL-3.0-or-later

//! Núcleo do h4ckCodePlug: modelo de dados genérico de codeplug, validação,
//! formato aberto (YAML/JSON), import/export CSV e a interface com os rádios.

pub mod chirp_csv;
pub mod csv_io;
pub mod kydera;
pub mod kydera_map;
pub mod model;
pub mod radio;
pub mod validate;

pub use model::*;

/// Crédito exibido em todas as interfaces do projeto.
pub const CREDITS: &str = "h4ckCodePlug — por Chris Cruz aka h4ckd4d";

#[derive(Debug, thiserror::Error)]
pub enum Error {
    #[error("erro de E/S: {0}")]
    Io(#[from] std::io::Error),
    #[error("YAML inválido: {0}")]
    Yaml(#[from] serde_yaml::Error),
    #[error("JSON inválido: {0}")]
    Json(#[from] serde_json::Error),
    #[error("CSV inválido: {0}")]
    Csv(#[from] csv::Error),
    #[error("formato de arquivo não reconhecido: {0}")]
    UnknownFormat(String),
    #[error("rádio: {0}")]
    Radio(String),
}

pub type Result<T> = std::result::Result<T, Error>;

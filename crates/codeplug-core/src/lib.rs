// h4ckCodePlug — cross-platform codeplug editor for DMR radios
// Copyright (C) 2026 Chris Cruz (h4ckd4d)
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
pub const CREDITS: &str = "h4ckCodePlug — built by Chris Cruz (h4ckd4d)";

#[derive(Debug, thiserror::Error)]
pub enum Error {
    #[error("I/O error: {0}")]
    Io(#[from] std::io::Error),
    #[error("invalid YAML: {0}")]
    Yaml(#[from] serde_yaml::Error),
    #[error("invalid JSON: {0}")]
    Json(#[from] serde_json::Error),
    #[error("invalid CSV: {0}")]
    Csv(#[from] csv::Error),
    #[error("unrecognized file format: {0}")]
    UnknownFormat(String),
    #[error("radio: {0}")]
    Radio(String),
}

pub type Result<T> = std::result::Result<T, Error>;

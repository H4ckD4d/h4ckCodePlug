// h4ckCodePlug — editor de codeplug multiplataforma para rádios DMR
// Copyright (C) 2026 Chris Cruz aka h4ckd4d
// SPDX-License-Identifier: GPL-3.0-or-later

use serde::{Deserialize, Serialize};
use std::path::Path;

use crate::{Error, Result};

/// Versão do formato aberto `.h4ckcp.yaml`.
pub const FORMAT_VERSION: u32 = 1;

/// Codeplug genérico, independente de modelo de rádio.
/// Cada driver converte entre este modelo e o binário do rádio.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Codeplug {
    pub format_version: u32,
    pub radio_model: Option<String>,
    pub settings: Settings,
    pub contacts: Vec<Contact>,
    pub rx_groups: Vec<RxGroup>,
    pub channels: Vec<Channel>,
    pub zones: Vec<Zone>,
    pub scan_lists: Vec<ScanList>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Settings {
    pub radio_name: String,
    pub dmr_id: u32,
    pub intro_line1: String,
    pub intro_line2: String,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            radio_name: "h4ckCodePlug".into(),
            dmr_id: 0,
            intro_line1: "h4ckCodePlug".into(),
            intro_line2: "by h4ckd4d".into(),
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum CallType {
    Group,
    Private,
    All,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Contact {
    pub name: String,
    pub dmr_id: u32,
    pub call_type: CallType,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RxGroup {
    pub name: String,
    /// Nomes de contatos (talkgroups) incluídos.
    pub contacts: Vec<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Mode {
    Analog,
    Digital,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Power {
    Low,
    Mid,
    High,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Bandwidth {
    Narrow,
    Wide,
}

/// Tom CTCSS (Hz) ou código DCS.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Tone {
    Ctcss(f32),
    Dcs { code: u16, inverted: bool },
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Channel {
    pub name: String,
    /// Frequência de recepção em Hz.
    pub rx_hz: u64,
    /// Frequência de transmissão em Hz.
    pub tx_hz: u64,
    pub mode: Mode,
    pub power: Power,
    pub rx_only: bool,
    // Digital
    pub color_code: u8,
    pub timeslot: u8,
    pub tx_contact: Option<String>,
    pub rx_group: Option<String>,
    // Analógico
    pub bandwidth: Bandwidth,
    pub rx_tone: Option<Tone>,
    pub tx_tone: Option<Tone>,
    pub scan_list: Option<String>,
}

impl Default for Channel {
    fn default() -> Self {
        Self {
            name: String::new(),
            rx_hz: 145_500_000,
            tx_hz: 145_500_000,
            mode: Mode::Analog,
            power: Power::High,
            rx_only: false,
            color_code: 1,
            timeslot: 1,
            tx_contact: None,
            rx_group: None,
            bandwidth: Bandwidth::Wide,
            rx_tone: None,
            tx_tone: None,
            scan_list: None,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Zone {
    pub name: String,
    pub channels: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ScanList {
    pub name: String,
    pub channels: Vec<String>,
}

impl Codeplug {
    pub fn new() -> Self {
        Self { format_version: FORMAT_VERSION, ..Default::default() }
    }

    pub fn to_yaml(&self) -> Result<String> {
        Ok(serde_yaml::to_string(self)?)
    }

    pub fn from_yaml(s: &str) -> Result<Self> {
        Ok(serde_yaml::from_str(s)?)
    }

    pub fn to_json(&self) -> Result<String> {
        Ok(serde_json::to_string_pretty(self)?)
    }

    pub fn from_json(s: &str) -> Result<Self> {
        Ok(serde_json::from_str(s)?)
    }

    /// Abre um arquivo no formato aberto (`.yaml`/`.yml` ou `.json`) ou uma
    /// leitura de rádio (`.bin`).
    pub fn load(path: &Path) -> Result<Self> {
        if ext(path) == "bin" {
            let data = std::fs::read(path)?;
            let model = crate::kydera_map::guess_model(&data);
            return crate::kydera_map::decode(&data, model);
        }
        let text = std::fs::read_to_string(path)?;
        match ext(path).as_str() {
            "yaml" | "yml" => Self::from_yaml(&text),
            "json" => Self::from_json(&text),
            other => Err(Error::UnknownFormat(other.to_string())),
        }
    }

    pub fn save(&self, path: &Path) -> Result<()> {
        let text = match ext(path).as_str() {
            "yaml" | "yml" => self.to_yaml()?,
            "json" => self.to_json()?,
            other => return Err(Error::UnknownFormat(other.to_string())),
        };
        std::fs::write(path, text)?;
        Ok(())
    }
}

fn ext(path: &Path) -> String {
    path.extension().and_then(|e| e.to_str()).unwrap_or("").to_ascii_lowercase()
}

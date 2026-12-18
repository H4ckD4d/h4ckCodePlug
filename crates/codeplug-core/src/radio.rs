// h4ckCodePlug — editor de codeplug multiplataforma para rádios DMR
// Copyright (C) 2026 Chris Cruz aka h4ckd4d
// SPDX-License-Identifier: GPL-3.0-or-later

//! Modelos de rádio conhecidos e a interface que cada driver implementa.
//!
//! Nenhum protocolo de rádio está implementado ainda. Os drivers serão
//! escritos a partir de documentação pública e testes com rádios reais;
//! nada aqui é copiado de software de código fechado.

use serde::Serialize;

use crate::{Codeplug, Error, Result};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum SupportStatus {
    /// Ainda não começou.
    Planned,
    /// Em desenvolvimento, sem leitura/gravação confiável.
    InProgress,
    /// Lê e grava, testado com rádio real.
    Supported,
}

/// Faixa de frequência em Hz (inclusiva).
#[derive(Debug, Clone, Copy, Serialize)]
pub struct Band {
    pub min_hz: u64,
    pub max_hz: u64,
}

#[derive(Debug, Clone, Serialize)]
pub struct RadioModel {
    pub id: &'static str,
    pub name: &'static str,
    /// Mesmo hardware vendido com outras marcas.
    pub aliases: &'static [&'static str],
    pub family: &'static str,
    pub bands: &'static [Band],
    pub max_name_len: usize,
    pub max_channels: usize,
    pub max_zones: usize,
    pub max_contacts: usize,
    pub status: SupportStatus,
}

impl RadioModel {
    pub fn in_band(&self, hz: u64) -> bool {
        self.bands.iter().any(|b| (b.min_hz..=b.max_hz).contains(&hz))
    }
}

const VHF: Band = Band { min_hz: 136_000_000, max_hz: 174_000_000 };
const UHF: Band = Band { min_hz: 400_000_000, max_hz: 480_000_000 };

// Limites marcados "a confirmar" precisam ser checados com o rádio real.
pub static MODELS: &[RadioModel] = &[
    RadioModel {
        id: "kydera-cdr300uv",
        name: "Retevis RT73",
        aliases: &["Radioddity DB25-D", "Kydera CDR-300UV"],
        family: "Kydera",
        bands: &[VHF, UHF],
        max_name_len: 16,   // a confirmar
        max_channels: 4000, // a confirmar
        max_zones: 250,     // a confirmar
        max_contacts: 10000, // a confirmar
        status: SupportStatus::InProgress,
    },
    RadioModel {
        id: "radioddity-db40d",
        name: "Radioddity DB40-D",
        aliases: &[],
        family: "Kydera",
        bands: &[VHF, UHF],
        max_name_len: 16,
        max_channels: 4000,
        max_zones: 250,
        max_contacts: 10000,
        status: SupportStatus::Planned,
    },
    RadioModel {
        id: "radioddity-gd88",
        name: "Radioddity GD-88",
        aliases: &[],
        family: "Kydera",
        bands: &[VHF, UHF],
        max_name_len: 16,
        max_channels: 4000,
        max_zones: 250,
        max_contacts: 10000,
        status: SupportStatus::InProgress,
    },
    RadioModel {
        id: "btech-dmr6x2uv",
        name: "BTECH DMR-6X2UV",
        aliases: &[],
        family: "AnyTone",
        bands: &[VHF, UHF],
        max_name_len: 16,
        max_channels: 4000,
        max_zones: 250,
        max_contacts: 10000,
        status: SupportStatus::Planned,
    },
];

pub fn find_model(id: &str) -> Option<&'static RadioModel> {
    MODELS.iter().find(|m| m.id.eq_ignore_ascii_case(id))
}

/// Porta serial/USB disponível no computador.
#[derive(Debug, Clone, Serialize)]
pub struct PortInfo {
    pub name: String,
    pub description: String,
}

/// Lista as portas seriais (cabos de programação USB) conectadas.
pub fn list_ports() -> Result<Vec<PortInfo>> {
    let ports = serialport::available_ports().map_err(|e| Error::Radio(e.to_string()))?;
    Ok(ports
        .into_iter()
        .map(|p| {
            let description = match p.port_type {
                serialport::SerialPortType::UsbPort(u) => format!(
                    "USB {:04x}:{:04x} {}",
                    u.vid,
                    u.pid,
                    u.product.unwrap_or_default()
                ),
                serialport::SerialPortType::BluetoothPort => "Bluetooth".into(),
                serialport::SerialPortType::PciPort => "PCI".into(),
                serialport::SerialPortType::Unknown => "desconhecida".into(),
            };
            PortInfo { name: p.port_name, description }
        })
        .collect())
}

/// Interface que cada driver de rádio implementa.
pub trait RadioDriver {
    fn model(&self) -> &'static RadioModel;
    /// Lê o codeplug do rádio pela porta indicada.
    fn read(&mut self, port: &str, progress: &mut dyn FnMut(f32)) -> Result<Codeplug>;
    /// Grava o codeplug no rádio. O app sempre faz backup antes.
    fn write(&mut self, port: &str, cp: &Codeplug, progress: &mut dyn FnMut(f32)) -> Result<()>;
}

/// Lê a memória bruta do rádio (só leitura), para backup e diagnóstico.
pub fn read_raw(model_id: &str, port: &str, progress: &mut dyn FnMut(f32)) -> Result<crate::kydera::RawImage> {
    let m = find_model(model_id).ok_or_else(|| Error::Radio(format!("modelo '{model_id}' desconhecido")))?;
    match m.family {
        "Kydera" => crate::kydera::read_raw(port, progress),
        _ => Err(Error::Radio(format!("leitura do {} ainda não implementada", m.name))),
    }
}

/// Retorna o driver do modelo, quando já existir.
pub fn driver_for(model_id: &str) -> Result<Box<dyn RadioDriver>> {
    let m = find_model(model_id).ok_or_else(|| Error::Radio(format!("modelo '{model_id}' desconhecido")))?;
    Err(Error::Radio(format!("leitura/gravação do {} ainda não implementada", m.name)))
}

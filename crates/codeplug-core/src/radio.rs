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
    /// Lido pelo app (sem gravação ainda), testado com rádio real.
    ReadOnly,
    /// Programado pelo CHIRP; o h4ckCodePlug troca canais via CSV do CHIRP.
    ChirpCsv,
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
const UHF520: Band = Band { min_hz: 400_000_000, max_hz: 520_000_000 };
const V220: Band = Band { min_hz: 220_000_000, max_hz: 260_000_000 };

/// Rádio analógico programado via CSV do CHIRP.
const fn chirp(id: &'static str, name: &'static str, aliases: &'static [&'static str], family: &'static str, bands: &'static [Band], max_channels: usize) -> RadioModel {
    RadioModel {
        id,
        name,
        aliases,
        family,
        bands,
        max_name_len: 7,
        max_channels,
        max_zones: 0,
        max_contacts: 0,
        status: SupportStatus::ChirpCsv,
    }
}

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
        max_name_len: 10,
        max_channels: 4000,
        max_zones: 250,
        max_contacts: 10000,
        status: SupportStatus::ReadOnly,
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
    RadioModel {
        id: "baofeng-dm1701",
        name: "Baofeng DM-1701",
        aliases: &["Retevis RT84", "TYT MD-UV380 (família)"],
        family: "TYT",
        bands: &[VHF, UHF],
        max_name_len: 16,
        max_channels: 3000,
        max_zones: 250,
        max_contacts: 10000,
        status: SupportStatus::Planned,
    },
    RadioModel {
        id: "baofeng-dm32uv",
        name: "Baofeng DM-32UV",
        aliases: &[],
        family: "Baofeng DMR",
        bands: &[VHF, UHF],
        max_name_len: 16,
        max_channels: 4000,
        max_zones: 250,
        max_contacts: 10000,
        status: SupportStatus::Planned,
    },
    chirp("baofeng-uv5r", "Baofeng UV-5R", &["UV-5RA", "UV-5RE", "BF-F8HP", "UV-5X"], "Baofeng", &[VHF, UHF520], 128),
    chirp("baofeng-uv5rm", "Baofeng UV-5RM", &["UV-5R Plus", "UV-5R Mini"], "Baofeng", &[VHF, UHF520], 999),
    chirp("baofeng-uv82", "Baofeng UV-82", &["UV-82HP", "UV-82C"], "Baofeng", &[VHF, UHF520], 128),
    chirp("baofeng-uv9r", "Baofeng UV-9R", &["UV-9R Plus", "BF-A58"], "Baofeng", &[VHF, UHF520], 128),
    chirp("baofeng-bf888s", "Baofeng BF-888S", &[], "Baofeng", &[UHF], 16),
    chirp("baofeng-uv17", "Baofeng UV-17", &["UV-17Pro", "UV-17R"], "Baofeng", &[VHF, UHF520], 1000),
    chirp("baofeng-k5", "Quansheng UV-K5", &["UV-K5(8)", "UV-K6"], "Quansheng", &[VHF, UHF520], 200),
    chirp("btech-uv5x3", "BTECH UV-5X3", &[], "BTECH", &[VHF, V220, UHF520], 200),
    chirp("btech-uv25x2", "BTECH UV-25X2", &["UV-25X4", "UV-50X2"], "BTECH", &[VHF, V220, UHF520], 200),
    chirp("btech-gmrs50x1", "BTECH GMRS-50X1", &["GMRS-V2", "GMRS-PRO"], "BTECH", &[VHF, UHF520], 200),
    chirp("retevis-rt22", "Retevis RT22", &[], "Retevis", &[UHF], 16),
    chirp("chirp-generic", "Outro rádio do CHIRP", &["qualquer modelo suportado pelo CHIRP"], "CHIRP", &[Band { min_hz: 26_000_000, max_hz: 1_300_000_000 }], 1000),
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
    let mut ports: Vec<_> = ports.into_iter().collect();
    // Cabos USB primeiro; no macOS, prefere /dev/cu.* a /dev/tty.*
    ports.sort_by_key(|p| {
        let usb = matches!(p.port_type, serialport::SerialPortType::UsbPort(_));
        (!usb, !p.port_name.contains("/cu."), p.port_name.clone())
    });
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

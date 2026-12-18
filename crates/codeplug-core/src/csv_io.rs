// h4ckCodePlug — editor de codeplug multiplataforma para rádios DMR
// Copyright (C) 2026 Chris Cruz aka h4ckd4d
// SPDX-License-Identifier: GPL-3.0-or-later

//! Importação e exportação de canais em CSV (abre no Excel/Google Sheets).

use serde::{Deserialize, Serialize};

use crate::model::*;
use crate::Result;

/// Uma linha do CSV de canais. Frequências em MHz para facilitar a edição.
#[derive(Debug, Serialize, Deserialize)]
struct ChannelRow {
    name: String,
    rx_mhz: f64,
    tx_mhz: f64,
    mode: String,
    power: String,
    color_code: Option<u8>,
    timeslot: Option<u8>,
    tx_contact: Option<String>,
    rx_group: Option<String>,
    bandwidth: Option<String>,
    rx_only: Option<bool>,
}

fn mhz_to_hz(mhz: f64) -> u64 {
    (mhz * 1e6).round() as u64
}

pub fn export_channels(cp: &Codeplug) -> Result<String> {
    let mut w = csv::Writer::from_writer(Vec::new());
    for c in &cp.channels {
        w.serialize(ChannelRow {
            name: c.name.clone(),
            rx_mhz: c.rx_hz as f64 / 1e6,
            tx_mhz: c.tx_hz as f64 / 1e6,
            mode: match c.mode { Mode::Analog => "analog", Mode::Digital => "digital" }.into(),
            power: match c.power { Power::Low => "low", Power::Mid => "mid", Power::High => "high" }.into(),
            color_code: (c.mode == Mode::Digital).then_some(c.color_code),
            timeslot: (c.mode == Mode::Digital).then_some(c.timeslot),
            tx_contact: c.tx_contact.clone(),
            rx_group: c.rx_group.clone(),
            bandwidth: Some(match c.bandwidth { Bandwidth::Narrow => "narrow", Bandwidth::Wide => "wide" }.into()),
            rx_only: Some(c.rx_only),
        })?;
    }
    let bytes = w.into_inner().map_err(|e| crate::Error::Io(e.into_error()))?;
    Ok(String::from_utf8_lossy(&bytes).into_owned())
}

/// Lê canais de um CSV. Valores desconhecidos caem no padrão.
pub fn import_channels(text: &str) -> Result<Vec<Channel>> {
    let mut r = csv::Reader::from_reader(text.as_bytes());
    let mut out = Vec::new();
    for row in r.deserialize::<ChannelRow>() {
        let row = row?;
        let d = Channel::default();
        out.push(Channel {
            name: row.name,
            rx_hz: mhz_to_hz(row.rx_mhz),
            tx_hz: mhz_to_hz(row.tx_mhz),
            mode: if row.mode.eq_ignore_ascii_case("digital") { Mode::Digital } else { Mode::Analog },
            power: match row.power.to_ascii_lowercase().as_str() {
                "low" => Power::Low,
                "mid" => Power::Mid,
                _ => Power::High,
            },
            color_code: row.color_code.unwrap_or(d.color_code),
            timeslot: row.timeslot.unwrap_or(d.timeslot),
            tx_contact: row.tx_contact.filter(|s| !s.is_empty()),
            rx_group: row.rx_group.filter(|s| !s.is_empty()),
            bandwidth: match row.bandwidth.as_deref() {
                Some(b) if b.eq_ignore_ascii_case("narrow") => Bandwidth::Narrow,
                _ => Bandwidth::Wide,
            },
            rx_only: row.rx_only.unwrap_or(false),
            ..d
        });
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn csv_round_trip() {
        let mut cp = Codeplug::new();
        cp.channels.push(Channel { name: "Simplex".into(), rx_hz: 146_520_000, tx_hz: 146_520_000, ..Default::default() });
        cp.channels.push(Channel {
            name: "DMR".into(),
            rx_hz: 439_012_500,
            tx_hz: 434_012_500,
            mode: Mode::Digital,
            color_code: 3,
            timeslot: 2,
            tx_contact: Some("BR 724".into()),
            ..Default::default()
        });
        let text = export_channels(&cp).unwrap();
        let back = import_channels(&text).unwrap();
        assert_eq!(back, cp.channels);
    }
}

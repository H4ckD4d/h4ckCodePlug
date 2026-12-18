// h4ckCodePlug — cross-platform codeplug editor for DMR radios
// Copyright (C) 2026 Chris Cruz (h4ckd4d)
// SPDX-License-Identifier: GPL-3.0-or-later

//! Codeplug validation before writing to the radio.

use serde::Serialize;
use std::collections::HashSet;

use crate::model::*;
use crate::radio::RadioModel;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Severity {
    Error,
    Warning,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Issue {
    pub severity: Severity,
    /// Where the problem is, in English, e.g. "channel 'Repeater SP'".
    pub location: String,
    /// Human-readable message in English (used by the CLI).
    pub message: String,
    /// Kind of item: settings, channel, contact, zone, rx_group, scan_list, channels, zones, contacts.
    pub loc_kind: &'static str,
    /// Item name (empty for settings and totals).
    pub loc_name: String,
    /// Stable message code, translated by the app.
    pub code: &'static str,
    /// Values used in the message, in order.
    pub args: Vec<String>,
}

fn en(code: &str, a: &[String]) -> String {
    let g = |i: usize| a.get(i).cloned().unwrap_or_default();
    match code {
        "dmr_id_range" => format!("DMR ID {} out of range (max. 16776415)", g(0)),
        "duplicate_name" => "duplicate name".into(),
        "invalid_id" => format!("invalid ID {}", g(0)),
        "missing_contact" => format!("contact '{}' does not exist", g(0)),
        "empty_name" => "empty name".into(),
        "color_code" => format!("invalid color code {} (0-15)", g(0)),
        "timeslot" => format!("invalid timeslot {} (1 or 2)", g(0)),
        "missing_tx_contact" => format!("TX contact '{}' does not exist", g(0)),
        "missing_rx_group" => format!("RX group '{}' does not exist", g(0)),
        "missing_scan_list" => format!("scan list '{}' does not exist", g(0)),
        "rx_out_of_band" => format!("RX {} is outside the bands of the {}", g(0), g(1)),
        "tx_out_of_band" => format!("TX {} is outside the bands of the {}", g(0), g(1)),
        "empty_zone" => "empty zone".into(),
        "missing_channel" => format!("channel '{}' does not exist", g(0)),
        "name_truncated" => format!("name will be cut to {} characters", g(0)),
        "too_many" => format!("{} items, the {} accepts at most {}", g(0), g(1), g(2)),
        _ => code.into(),
    }
}

struct Out<'a>(&'a mut Vec<Issue>);
impl Out<'_> {
    fn push(&mut self, severity: Severity, loc_kind: &'static str, loc_name: &str, code: &'static str, args: Vec<String>) {
        let kind_en = loc_kind.replace('_', " ").replace("rx group", "RX group");
        let location = if loc_name.is_empty() { kind_en } else { format!("{kind_en} '{loc_name}'") };
        let message = en(code, &args);
        self.0.push(Issue { severity, location, message, loc_kind, loc_name: loc_name.into(), code, args });
    }
    fn err(&mut self, k: &'static str, n: &str, code: &'static str, args: Vec<String>) {
        self.push(Severity::Error, k, n, code, args)
    }
}

/// Validates the codeplug. With `model`, also checks radio limits
/// (frequency bands, name length, number of items).
pub fn validate(cp: &Codeplug, model: Option<&RadioModel>) -> Vec<Issue> {
    let mut v = Vec::new();
    let mut o = Out(&mut v);

    let contacts: HashSet<&str> = cp.contacts.iter().map(|c| c.name.as_str()).collect();
    let groups: HashSet<&str> = cp.rx_groups.iter().map(|g| g.name.as_str()).collect();
    let channels: HashSet<&str> = cp.channels.iter().map(|c| c.name.as_str()).collect();
    let scans: HashSet<&str> = cp.scan_lists.iter().map(|s| s.name.as_str()).collect();

    if cp.settings.dmr_id > 16_776_415 {
        o.err("settings", "", "dmr_id_range", vec![cp.settings.dmr_id.to_string()]);
    }

    dupes(cp.channels.iter().map(|c| c.name.as_str()), "channel", &mut o);
    dupes(cp.contacts.iter().map(|c| c.name.as_str()), "contact", &mut o);
    dupes(cp.zones.iter().map(|z| z.name.as_str()), "zone", &mut o);

    for c in &cp.contacts {
        if c.dmr_id == 0 || c.dmr_id > 16_777_215 {
            o.err("contact", &c.name, "invalid_id", vec![c.dmr_id.to_string()]);
        }
    }

    for g in &cp.rx_groups {
        for m in &g.contacts {
            if !contacts.contains(m.as_str()) {
                o.err("rx_group", &g.name, "missing_contact", vec![m.clone()]);
            }
        }
    }

    for ch in &cp.channels {
        let n = ch.name.as_str();
        if ch.name.trim().is_empty() {
            o.err("channel", n, "empty_name", vec![]);
        }
        if ch.mode == Mode::Digital {
            if ch.color_code > 15 {
                o.err("channel", n, "color_code", vec![ch.color_code.to_string()]);
            }
            if !(1..=2).contains(&ch.timeslot) {
                o.err("channel", n, "timeslot", vec![ch.timeslot.to_string()]);
            }
            if let Some(tc) = &ch.tx_contact {
                if !contacts.contains(tc.as_str()) {
                    o.err("channel", n, "missing_tx_contact", vec![tc.clone()]);
                }
            }
            if let Some(g) = &ch.rx_group {
                if !groups.contains(g.as_str()) {
                    o.err("channel", n, "missing_rx_group", vec![g.clone()]);
                }
            }
        }
        if let Some(s) = &ch.scan_list {
            if !scans.contains(s.as_str()) {
                o.err("channel", n, "missing_scan_list", vec![s.clone()]);
            }
        }
        if let Some(m) = model {
            if !m.in_band(ch.rx_hz) {
                o.err("channel", n, "rx_out_of_band", vec![fmt_mhz(ch.rx_hz), m.name.into()]);
            }
            if !ch.rx_only && !m.in_band(ch.tx_hz) {
                o.err("channel", n, "tx_out_of_band", vec![fmt_mhz(ch.tx_hz), m.name.into()]);
            }
        }
    }

    for z in &cp.zones {
        if z.channels.is_empty() {
            o.err("zone", &z.name, "empty_zone", vec![]);
        }
        for c in &z.channels {
            if !channels.contains(c.as_str()) {
                o.err("zone", &z.name, "missing_channel", vec![c.clone()]);
            }
        }
    }

    for s in &cp.scan_lists {
        for c in &s.channels {
            if !channels.contains(c.as_str()) {
                o.err("scan_list", &s.name, "missing_channel", vec![c.clone()]);
            }
        }
    }

    // Radio limit warnings (do not block writing).
    if let Some(m) = model {
        for ch in &cp.channels {
            if ch.name.chars().count() > m.max_name_len {
                o.push(Severity::Warning, "channel", &ch.name, "name_truncated", vec![m.max_name_len.to_string()]);
            }
        }
        let checks = [
            ("channels", cp.channels.len(), m.max_channels),
            ("zones", cp.zones.len(), m.max_zones),
            ("contacts", cp.contacts.len(), m.max_contacts),
        ];
        for (what, n, max) in checks {
            if max > 0 && n > max {
                o.push(Severity::Warning, what, "", "too_many", vec![n.to_string(), m.name.into(), max.to_string()]);
            }
        }
    }
    v
}

fn dupes<'a>(names: impl Iterator<Item = &'a str>, kind: &'static str, o: &mut Out) {
    let mut seen = HashSet::new();
    for n in names {
        if !seen.insert(n) {
            o.err(kind, n, "duplicate_name", vec![]);
        }
    }
}

pub fn fmt_mhz(hz: u64) -> String {
    format!("{:.5} MHz", hz as f64 / 1e6)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::radio::MODELS;

    fn sample() -> Codeplug {
        let mut cp = Codeplug::new();
        cp.contacts.push(Contact { name: "BR 724".into(), dmr_id: 724, call_type: CallType::Group });
        cp.rx_groups.push(RxGroup { name: "Brasil".into(), contacts: vec!["BR 724".into()] });
        cp.channels.push(Channel {
            name: "DMR SP".into(),
            rx_hz: 439_000_000,
            tx_hz: 434_000_000,
            mode: Mode::Digital,
            tx_contact: Some("BR 724".into()),
            rx_group: Some("Brasil".into()),
            ..Default::default()
        });
        cp.zones.push(Zone { name: "SP".into(), channels: vec!["DMR SP".into()] });
        cp
    }

    #[test]
    fn valid_codeplug_has_no_errors() {
        let issues = validate(&sample(), Some(&MODELS[0]));
        assert!(issues.iter().all(|i| i.severity != Severity::Error), "{issues:?}");
    }

    #[test]
    fn detects_missing_references_and_band() {
        let mut cp = sample();
        cp.channels[0].tx_contact = Some("nao existe".into());
        cp.channels[0].rx_hz = 50_000_000;
        cp.zones[0].channels.push("fantasma".into());
        let issues = validate(&cp, Some(&MODELS[0]));
        let errors: Vec<_> = issues.iter().filter(|i| i.severity == Severity::Error).collect();
        assert_eq!(errors.len(), 3, "{errors:?}");
    }

    #[test]
    fn yaml_round_trip() {
        let cp = sample();
        let back = Codeplug::from_yaml(&cp.to_yaml().unwrap()).unwrap();
        assert_eq!(cp, back);
    }
}

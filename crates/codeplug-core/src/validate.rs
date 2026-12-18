// h4ckCodePlug — editor de codeplug multiplataforma para rádios DMR
// Copyright (C) 2026 Chris Cruz aka h4ckd4d
// SPDX-License-Identifier: GPL-3.0-or-later

//! Validação do codeplug antes de gravar no rádio.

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
    /// Onde está o problema, ex.: "canal 'Repetidora SP'".
    pub location: String,
    pub message: String,
}

/// Valida o codeplug. Com `model`, também checa limites do rádio
/// (faixas de frequência, tamanho de nomes, quantidade de itens).
pub fn validate(cp: &Codeplug, model: Option<&RadioModel>) -> Vec<Issue> {
    let mut out = Vec::new();
    let mut err = |loc: String, msg: String| out.push(Issue { severity: Severity::Error, location: loc, message: msg });

    let contacts: HashSet<&str> = cp.contacts.iter().map(|c| c.name.as_str()).collect();
    let groups: HashSet<&str> = cp.rx_groups.iter().map(|g| g.name.as_str()).collect();
    let channels: HashSet<&str> = cp.channels.iter().map(|c| c.name.as_str()).collect();
    let scans: HashSet<&str> = cp.scan_lists.iter().map(|s| s.name.as_str()).collect();

    if cp.settings.dmr_id > 16_776_415 {
        err("configurações".into(), format!("DMR ID {} fora da faixa (máx. 16776415)", cp.settings.dmr_id));
    }

    dupes(cp.channels.iter().map(|c| c.name.as_str()), "canal", &mut err);
    dupes(cp.contacts.iter().map(|c| c.name.as_str()), "contato", &mut err);
    dupes(cp.zones.iter().map(|z| z.name.as_str()), "zona", &mut err);

    for c in &cp.contacts {
        if c.dmr_id == 0 || c.dmr_id > 16_777_215 {
            err(format!("contato '{}'", c.name), format!("ID {} inválido", c.dmr_id));
        }
    }

    for g in &cp.rx_groups {
        for m in &g.contacts {
            if !contacts.contains(m.as_str()) {
                err(format!("grupo RX '{}'", g.name), format!("contato '{m}' não existe"));
            }
        }
    }

    for ch in &cp.channels {
        let loc = format!("canal '{}'", ch.name);
        if ch.name.trim().is_empty() {
            err(loc.clone(), "nome vazio".into());
        }
        if ch.mode == Mode::Digital {
            if ch.color_code > 15 {
                err(loc.clone(), format!("color code {} inválido (0–15)", ch.color_code));
            }
            if !(1..=2).contains(&ch.timeslot) {
                err(loc.clone(), format!("timeslot {} inválido (1 ou 2)", ch.timeslot));
            }
            if let Some(tc) = &ch.tx_contact {
                if !contacts.contains(tc.as_str()) {
                    err(loc.clone(), format!("contato TX '{tc}' não existe"));
                }
            }
            if let Some(g) = &ch.rx_group {
                if !groups.contains(g.as_str()) {
                    err(loc.clone(), format!("grupo RX '{g}' não existe"));
                }
            }
        }
        if let Some(s) = &ch.scan_list {
            if !scans.contains(s.as_str()) {
                err(loc.clone(), format!("lista de scan '{s}' não existe"));
            }
        }
        if let Some(m) = model {
            if !m.in_band(ch.rx_hz) {
                err(loc.clone(), format!("RX {} fora das faixas do {}", fmt_mhz(ch.rx_hz), m.name));
            }
            if !ch.rx_only && !m.in_band(ch.tx_hz) {
                err(loc.clone(), format!("TX {} fora das faixas do {}", fmt_mhz(ch.tx_hz), m.name));
            }
        }
    }

    for z in &cp.zones {
        let loc = format!("zona '{}'", z.name);
        if z.channels.is_empty() {
            err(loc.clone(), "zona vazia".into());
        }
        for c in &z.channels {
            if !channels.contains(c.as_str()) {
                err(loc.clone(), format!("canal '{c}' não existe"));
            }
        }
    }

    for s in &cp.scan_lists {
        for c in &s.channels {
            if !channels.contains(c.as_str()) {
                err(format!("lista de scan '{}'", s.name), format!("canal '{c}' não existe"));
            }
        }
    }

    // Avisos de limites do rádio (não impedem a gravação).
    if let Some(m) = model {
        warn_limits(cp, m, &mut out);
    }
    out
}

fn warn_limits(cp: &Codeplug, m: &RadioModel, out: &mut Vec<Issue>) {
    let mut warn = |loc: String, msg: String| out.push(Issue { severity: Severity::Warning, location: loc, message: msg });
    for ch in &cp.channels {
        if ch.name.chars().count() > m.max_name_len {
            warn(format!("canal '{}'", ch.name), format!("nome será cortado em {} caracteres", m.max_name_len));
        }
    }
    let checks = [
        ("canais", cp.channels.len(), m.max_channels),
        ("zonas", cp.zones.len(), m.max_zones),
        ("contatos", cp.contacts.len(), m.max_contacts),
    ];
    for (what, n, max) in checks {
        if max > 0 && n > max {
            warn(what.to_string(), format!("{n} itens, o {} aceita no máximo {max}", m.name));
        }
    }
}

fn dupes<'a>(names: impl Iterator<Item = &'a str>, kind: &str, err: &mut impl FnMut(String, String)) {
    let mut seen = HashSet::new();
    for n in names {
        if !seen.insert(n) {
            err(format!("{kind} '{n}'"), "nome duplicado".into());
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

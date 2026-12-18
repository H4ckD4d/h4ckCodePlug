// h4ckCodePlug — editor de codeplug multiplataforma para rádios DMR
// Copyright (C) 2026 Chris Cruz aka h4ckd4d
// SPDX-License-Identifier: GPL-3.0-or-later

//! Decodifica a memória lida de rádios Kydera (GD-88, RT73/DB25-D) para o
//! modelo genérico do h4ckCodePlug.
//!
//! Mapa de memória documentado pelo RT73-utils de David Pye (M0DMP), GPL-3.0,
//! e conferido com uma leitura real de um Radioddity GD-88.

use std::collections::HashMap;

use crate::kydera::device_info;
use crate::model::*;
use crate::{Error, Result};

const ZONE_COUNT: usize = 0x138F;
const CHANNEL_COUNT: usize = 0x1391;
const CONTACT_COUNT: usize = 0x1393;
const CONTACTS: usize = 0x1B400;
const RX_GROUPS: usize = 0xE6BF;
const SCAN_LISTS: usize = 0x13CF;
const RADIO_NAME: usize = 0x80;
const DMR_ID: usize = 0x90;

const CONTACT_LEN: usize = 16;
const ZONE_LEN: usize = 32;
const CHANNEL_LEN: usize = 32;
const RX_GROUP_LEN: usize = 210;
const SCAN_LIST_LEN: usize = 216;
const MAX_LISTS: usize = 250;

pub const CTCSS: [f32; 51] = [
    62.5, 67.0, 69.3, 71.9, 74.4, 77.0, 79.7, 82.5, 85.4, 88.5, 91.5, 94.8, 97.4, 100.0, 103.5, 107.2, 110.9,
    114.8, 118.8, 123.0, 127.3, 131.8, 136.5, 141.3, 146.2, 151.4, 156.7, 159.8, 162.2, 165.5, 167.9, 171.3,
    173.8, 177.3, 179.9, 183.5, 186.2, 189.9, 192.8, 196.6, 199.5, 203.5, 206.5, 210.7, 218.1, 225.7, 229.1,
    233.6, 241.8, 250.3, 254.1,
];

pub const DCS: [u16; 104] = [
    17, 23, 25, 26, 31, 32, 36, 43, 47, 50, 51, 53, 54, 65, 71, 72, 73, 74, 114, 115, 116, 122, 125, 131, 132,
    134, 143, 145, 152, 155, 156, 162, 165, 172, 174, 205, 212, 223, 225, 226, 243, 244, 245, 246, 251, 252,
    255, 261, 263, 265, 266, 271, 274, 306, 311, 315, 325, 331, 332, 343, 346, 351, 356, 364, 365, 371, 411,
    412, 413, 423, 431, 432, 445, 446, 452, 454, 455, 462, 464, 465, 466, 503, 506, 516, 523, 526, 532, 546,
    565, 606, 612, 624, 627, 631, 632, 645, 646, 654, 662, 664, 703, 712, 723, 731,
];

struct Mem<'a>(&'a [u8]);

impl Mem<'_> {
    fn slice(&self, at: usize, len: usize) -> Result<&[u8]> {
        self.0.get(at..at + len).ok_or_else(|| {
            Error::Radio(format!("leitura incompleta: faltam dados no endereço 0x{at:X}"))
        })
    }
    fn le(&self, at: usize, len: usize) -> Result<u32> {
        Ok(self.slice(at, len)?.iter().rev().fold(0u32, |a, &b| (a << 8) | b as u32))
    }
    fn text(&self, at: usize, len: usize) -> Result<String> {
        let s = self.slice(at, len)?;
        let end = s.iter().position(|&b| b == 0 || b == 0xff).unwrap_or(s.len());
        Ok(s[..end].iter().map(|&b| b as char).collect::<String>().trim().to_string())
    }
}

fn le(b: &[u8], at: usize, len: usize) -> u32 {
    b[at..at + len].iter().rev().fold(0u32, |a, &x| (a << 8) | x as u32)
}

fn tone(kind: u8, index: u8) -> Option<Tone> {
    match kind {
        1 => CTCSS.get(index as usize).map(|&f| Tone::Ctcss(f)),
        2 | 3 => DCS.get(index as usize).map(|&code| Tone::Dcs { code, inverted: kind == 3 }),
        _ => None,
    }
}

/// Garante nomes únicos (o rádio permite repetir; o modelo usa nome como referência).
fn unique(name: String, used: &mut HashMap<String, usize>) -> String {
    let base = if name.is_empty() { "Sem nome".to_string() } else { name };
    let n = used.entry(base.clone()).or_insert(0);
    *n += 1;
    if *n == 1 { base } else { format!("{base} ({n})") }
}

/// Converte a memória bruta do rádio em um codeplug editável.
pub fn decode(data: &[u8], model_id: Option<&str>) -> Result<Codeplug> {
    let m = Mem(data);
    let n_zones = m.le(ZONE_COUNT, 2)? as usize;
    let n_contacts = m.le(CONTACT_COUNT, 2)? as usize;
    let _n_channels = m.le(CHANNEL_COUNT, 2)? as usize;
    if n_zones > 250 || n_contacts > 10_000 {
        return Err(Error::Radio("os dados lidos não parecem um codeplug Kydera válido".into()));
    }

    let mut cp = Codeplug::new();
    cp.radio_model = model_id.map(str::to_string);
    cp.settings = Settings {
        radio_name: m.text(RADIO_NAME, 10)?,
        dmr_id: m.le(DMR_ID, 3)?,
        intro_line1: String::new(),
        intro_line2: String::new(),
    };

    // Contatos: id (1..) -> nome
    let mut contact_by_id = HashMap::new();
    let mut used = HashMap::new();
    for i in 0..n_contacts {
        let r = m.slice(CONTACTS + i * CONTACT_LEN, CONTACT_LEN)?;
        let id = le(r, 0, 2);
        let call_type = match r[2] {
            0x05 => CallType::Private,
            0x06 => CallType::All,
            _ => CallType::Group,
        };
        let name = unique(Mem(r).text(3, 10)?, &mut used);
        contact_by_id.insert(id, name.clone());
        cp.contacts.push(Contact { name, dmr_id: le(r, 13, 3), call_type });
    }

    // Grupos RX: posição na tabela (1..) -> nome
    let mut group_by_slot = HashMap::new();
    let mut used = HashMap::new();
    for i in 0..MAX_LISTS {
        let r = m.slice(RX_GROUPS + i * RX_GROUP_LEN, RX_GROUP_LEN)?;
        let name = Mem(r).text(0, 10)?;
        let members: Vec<String> = (0..100)
            .map(|j| le(r, 10 + j * 2, 2))
            .filter(|&id| id != 0 && id != 0xffff)
            .filter_map(|id| contact_by_id.get(&id).cloned())
            .collect();
        if name.is_empty() && members.is_empty() {
            continue;
        }
        let name = unique(name, &mut used);
        group_by_slot.insert(i + 1, name.clone());
        cp.rx_groups.push(RxGroup { name, contacts: members });
    }

    // Zonas e canais. Os contatos ocupam blocos de 1 KB (sempre em quantidade ímpar)
    // e as zonas começam logo depois.
    let mut block = n_contacts * CONTACT_LEN;
    if block % 1024 != 0 {
        block += 1024 - block % 1024;
    }
    if (block / 1024) % 2 == 0 {
        block += 1024;
    }
    let zones_at = CONTACTS + block;

    let mut used_ch = HashMap::new();
    let mut used_zone = HashMap::new();
    // (zona, canal) -> nome, para as listas de scan
    let mut channel_by_pair: HashMap<(u32, u32), String> = HashMap::new();
    let mut pending_scan: Vec<(usize, usize)> = Vec::new(); // (índice do canal, lista)
    for zi in 0..n_zones {
        let z = m.slice(zones_at + zi * ZONE_LEN, ZONE_LEN)?;
        let zone_id = le(z, 0, 2);
        let offset = le(z, 0x0D, 2) as usize;
        let count = le(z, 0x0F, 2) as usize;
        let mut zone = Zone { name: unique(Mem(z).text(3, 10)?, &mut used_zone), channels: vec![] };
        for ci in 0..count {
            let at = zones_at + offset.saturating_sub(1) * CHANNEL_LEN + ci * CHANNEL_LEN;
            let c = m.slice(at, CHANNEL_LEN)?;
            let flags = c[0x14];
            let digital = matches!(flags & 0xC0, 0x40 | 0xC0);
            let rx_hz = le(c, 0x0C, 4) as u64;
            let tx_hz = le(c, 0x10, 4) as u64;
            let name = unique(Mem(c).text(2, 10)?, &mut used_ch);
            let ch = Channel {
                name: name.clone(),
                rx_hz,
                tx_hz,
                mode: if digital { Mode::Digital } else { Mode::Analog },
                power: if flags & 0x20 != 0 { Power::High } else { Power::Low },
                rx_only: c[0x19] & 0x10 != 0,
                color_code: c[0x15] & 0x0F,
                timeslot: if flags & 0x01 != 0 { 2 } else { 1 },
                tx_contact: if digital { contact_by_id.get(&(c[0x1E] as u32)).cloned() } else { None },
                rx_group: if digital { group_by_slot.get(&(c[0x17] as usize)).cloned() } else { None },
                bandwidth: if flags & 0x10 != 0 { Bandwidth::Wide } else { Bandwidth::Narrow },
                rx_tone: if digital { None } else { tone(c[0x1A] & 0x03, c[0x1B]) },
                tx_tone: if digital { None } else { tone((c[0x1A] >> 2) & 0x03, c[0x1C]) },
                scan_list: None,
            };
            if c[0x18] != 0 {
                pending_scan.push((cp.channels.len(), c[0x18] as usize));
            }
            channel_by_pair.insert((zone_id, le(c, 0, 2)), name.clone());
            zone.channels.push(name);
            cp.channels.push(ch);
        }
        cp.zones.push(zone);
    }

    // Listas de scan
    let mut scan_by_slot = HashMap::new();
    let mut used = HashMap::new();
    for i in 0..MAX_LISTS {
        let r = m.slice(SCAN_LISTS + i * SCAN_LIST_LEN, SCAN_LIST_LEN)?;
        let name = Mem(r).text(0, 10)?;
        if name.is_empty() {
            continue;
        }
        let channels = (0..50)
            .map(|j| (le(r, 16 + j * 4, 2), le(r, 18 + j * 4, 2)))
            .filter(|&(z, c)| z != 0 && c != 0)
            .filter_map(|p| channel_by_pair.get(&p).cloned())
            .collect();
        let name = unique(name, &mut used);
        scan_by_slot.insert(i + 1, name.clone());
        cp.scan_lists.push(ScanList { name, channels });
    }
    for (ch, slot) in pending_scan {
        cp.channels[ch].scan_list = scan_by_slot.get(&slot).cloned();
    }

    Ok(cp)
}

/// Verifica se o arquivo parece uma leitura de rádio Kydera e devolve o modelo provável.
pub fn guess_model(data: &[u8]) -> Option<&'static str> {
    let info = device_info(data);
    let model = info.model.to_ascii_uppercase();
    if model.contains("GD-88") || model.contains("GD88") {
        Some("radioddity-gd88")
    } else if model.contains("DB40") {
        Some("radioddity-db40d")
    } else if model.contains("RT73") || model.contains("DB25") || model.contains("300UV") {
        Some("kydera-cdr300uv")
    } else {
        None
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Monta uma memória mínima com 1 contato, 1 grupo, 1 zona e 2 canais.
    fn synthetic() -> Vec<u8> {
        let mut d = vec![0u8; 56 * 2048];
        d[0x20..0x25].copy_from_slice(b"GD-88");
        d[0x80..0x86].copy_from_slice(b"PY0XXX");
        d[0x90..0x93].copy_from_slice(&7240001u32.to_le_bytes()[..3]);
        d[ZONE_COUNT] = 1;
        d[CHANNEL_COUNT] = 2;
        d[CONTACT_COUNT] = 1;
        // contato 1: Brasil 724 grupo
        let c = CONTACTS;
        d[c] = 1;
        d[c + 2] = 0x04;
        d[c + 3..c + 9].copy_from_slice(b"Brasil");
        d[c + 13..c + 16].copy_from_slice(&724u32.to_le_bytes()[..3]);
        // grupo RX 1
        d[RX_GROUPS..RX_GROUPS + 2].copy_from_slice(b"BR");
        d[RX_GROUPS + 10] = 1;
        // zona em 0x1B800 (1 bloco de contatos -> ímpar)
        let z = 0x1B800;
        d[z] = 1;
        d[z + 3..z + 7].copy_from_slice(b"Zona");
        d[z + 0x0D] = 2; // canais começam 1 registro depois
        d[z + 0x0F] = 2;
        let ch = z + 32;
        // canal 1: digital, alto, TS2
        d[ch] = 1;
        d[ch + 2..ch + 5].copy_from_slice(b"DMR");
        d[ch + 0x0C..ch + 0x10].copy_from_slice(&439_000_000u32.to_le_bytes());
        d[ch + 0x10..ch + 0x14].copy_from_slice(&434_000_000u32.to_le_bytes());
        d[ch + 0x14] = 0x40 | 0x20 | 0x01;
        d[ch + 0x15] = 0x03;
        d[ch + 0x17] = 1;
        d[ch + 0x1E] = 1;
        // canal 2: analógico, baixo, estreito, CTCSS 67.0 no TX
        let ch2 = ch + 32;
        d[ch2] = 2;
        d[ch2 + 2..ch2 + 5].copy_from_slice(b"FM1");
        d[ch2 + 0x0C..ch2 + 0x10].copy_from_slice(&146_520_000u32.to_le_bytes());
        d[ch2 + 0x10..ch2 + 0x14].copy_from_slice(&146_520_000u32.to_le_bytes());
        d[ch2 + 0x1A] = 0x04;
        d[ch2 + 0x1C] = 1;
        d
    }

    #[test]
    fn decodes_synthetic_image() {
        let d = synthetic();
        assert_eq!(guess_model(&d), Some("radioddity-gd88"));
        let cp = decode(&d, Some("radioddity-gd88")).unwrap();
        assert_eq!(cp.settings.radio_name, "PY0XXX");
        assert_eq!(cp.settings.dmr_id, 7240001);
        assert_eq!(cp.contacts.len(), 1);
        assert_eq!(cp.rx_groups[0].contacts, vec!["Brasil"]);
        assert_eq!(cp.zones[0].channels, vec!["DMR", "FM1"]);
        let dmr = &cp.channels[0];
        assert_eq!((dmr.mode, dmr.power, dmr.timeslot, dmr.color_code), (Mode::Digital, Power::High, 2, 3));
        assert_eq!(dmr.tx_contact.as_deref(), Some("Brasil"));
        assert_eq!(dmr.rx_group.as_deref(), Some("BR"));
        let fm = &cp.channels[1];
        assert_eq!((fm.mode, fm.power, fm.bandwidth), (Mode::Analog, Power::Low, Bandwidth::Narrow));
        assert_eq!(fm.tx_tone, Some(Tone::Ctcss(67.0)));
        assert!(crate::validate::validate(&cp, None).iter().all(|i| i.severity != crate::validate::Severity::Error));
    }

    #[test]
    fn rejects_short_image() {
        assert!(decode(&[0u8; 100], None).is_err());
    }
}

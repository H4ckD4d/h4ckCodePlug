// h4ckCodePlug — cross-platform codeplug editor for DMR radios
// Copyright (C) 2026 Chris Cruz (h4ckd4d)
// SPDX-License-Identifier: GPL-3.0-or-later

//! Importa e exporta o formato CSV genérico do CHIRP (chirpmyradio.com).
//!
//! Com isso dá para trocar canais com qualquer rádio que o CHIRP programa
//! (Baofeng, BTECH, Quansheng, Retevis, Yaesu, Kenwood, Icom...). O CHIRP é
//! analógico: canais DMR são exportados como FM simples e marcados no comentário.

use crate::model::*;
use crate::{Error, Result};

pub const HEADER: [&str; 21] = [
    "Location", "Name", "Frequency", "Duplex", "Offset", "Tone", "rToneFreq", "cToneFreq", "DtcsCode",
    "DtcsPolarity", "RxDtcsCode", "CrossMode", "Mode", "TStep", "Skip", "Power", "Comment", "URCALL",
    "RPT1CALL", "RPT2CALL", "DVCODE",
];

fn mhz(hz: u64) -> String {
    format!("{:.6}", hz as f64 / 1e6)
}

fn to_hz(s: &str) -> Option<u64> {
    let v: f64 = s.trim().replace(',', ".").parse().ok()?;
    Some((v * 1e6).round() as u64)
}

/// Converte tons do canal para os campos Tone/rTone/cTone/Dtcs/CrossMode do CHIRP.
fn tones(ch: &Channel) -> (String, f32, f32, u16, String, u16, String) {
    let (mut rt, mut ct, mut dtcs, mut rx_dtcs) = (88.5, 88.5, 23u16, 23u16);
    let (mut tpol, mut rpol) = ('N', 'N');
    let (tx, rx) = (&ch.tx_tone, &ch.rx_tone);
    let mode = match (tx, rx) {
        (None, None) => "".to_string(),
        (Some(Tone::Ctcss(t)), None) => {
            rt = *t;
            "Tone".into()
        }
        (Some(Tone::Ctcss(t)), Some(Tone::Ctcss(r))) if t == r => {
            ct = *t;
            rt = *t;
            "TSQL".into()
        }
        (Some(Tone::Dcs { code: a, inverted: ai }), Some(Tone::Dcs { code: b, inverted: bi })) if a == b => {
            dtcs = *a;
            rx_dtcs = *a;
            tpol = if *ai { 'R' } else { 'N' };
            rpol = if *bi { 'R' } else { 'N' };
            "DTCS".into()
        }
        _ => "Cross".into(),
    };
    let mut cross = "Tone->Tone".to_string();
    if mode == "Cross" {
        let side = |t: &Option<Tone>| match t {
            None => "",
            Some(Tone::Ctcss(_)) => "Tone",
            Some(Tone::Dcs { .. }) => "DTCS",
        };
        if let Some(Tone::Ctcss(t)) = tx {
            rt = *t;
        }
        if let Some(Tone::Ctcss(r)) = rx {
            ct = *r;
        }
        if let Some(Tone::Dcs { code, inverted }) = tx {
            dtcs = *code;
            tpol = if *inverted { 'R' } else { 'N' };
        }
        if let Some(Tone::Dcs { code, inverted }) = rx {
            rx_dtcs = *code;
            rpol = if *inverted { 'R' } else { 'N' };
        }
        cross = format!("{}->{}", side(tx), side(rx));
    }
    (mode, rt, ct, dtcs, format!("{tpol}{rpol}"), rx_dtcs, cross)
}

pub fn export(cp: &Codeplug) -> Result<String> {
    let mut w = csv::Writer::from_writer(Vec::new());
    w.write_record(HEADER)?;
    for (i, ch) in cp.channels.iter().enumerate() {
        let (duplex, offset) = if ch.rx_only {
            ("off".to_string(), 0)
        } else if ch.tx_hz == ch.rx_hz {
            (String::new(), 0)
        } else {
            let diff = ch.tx_hz.abs_diff(ch.rx_hz);
            if diff > 70_000_000 {
                ("split".into(), ch.tx_hz)
            } else if ch.tx_hz > ch.rx_hz {
                ("+".into(), diff)
            } else {
                ("-".into(), diff)
            }
        };
        let (tmode, rt, ct, dtcs, pol, rx_dtcs, cross) = tones(ch);
        let mode = match ch.bandwidth {
            Bandwidth::Wide => "FM",
            Bandwidth::Narrow => "NFM",
        };
        let power = match ch.power {
            Power::Low => "1.0W",
            Power::Mid => "2.5W",
            Power::High => "5.0W",
        };
        let skip = if ch.scan_list.is_some() { "" } else { "S" };
        let comment = if ch.mode == Mode::Digital { "DMR (exported as FM)" } else { "" };
        let name: String = ch.name.chars().take(16).collect();
        w.write_record([
            i.to_string(),
            name,
            mhz(ch.rx_hz),
            duplex,
            mhz(offset),
            tmode,
            format!("{rt:.1}"),
            format!("{ct:.1}"),
            format!("{dtcs:03}"),
            pol,
            format!("{rx_dtcs:03}"),
            cross,
            mode.into(),
            "5.00".into(),
            skip.into(),
            power.into(),
            comment.into(),
            String::new(),
            String::new(),
            String::new(),
            String::new(),
        ])?;
    }
    let bytes = w.into_inner().map_err(|e| Error::Io(e.into_error()))?;
    Ok(String::from_utf8_lossy(&bytes).into_owned())
}

/// Lê um CSV exportado pelo CHIRP. Linhas vazias ou sem frequência são ignoradas.
pub fn import(text: &str) -> Result<Vec<Channel>> {
    let mut r = csv::ReaderBuilder::new().flexible(true).from_reader(text.as_bytes());
    let headers = r.headers()?.clone();
    let col = |name: &str| headers.iter().position(|h| h.trim().eq_ignore_ascii_case(name));
    let idx: Vec<Option<usize>> = HEADER.iter().map(|h| col(h)).collect();
    if idx[2].is_none() {
        return Err(Error::UnknownFormat("CSV has no Frequency column (does not look like a CHIRP export)".into()));
    }
    let mut out = Vec::new();
    let mut names = std::collections::HashMap::<String, usize>::new();
    for rec in r.records() {
        let rec = rec?;
        let get = |i: usize| idx[i].and_then(|c| rec.get(c)).unwrap_or("").trim().to_string();
        let Some(rx) = to_hz(&get(2)) else { continue };
        if rx == 0 {
            continue;
        }
        let duplex = get(3).to_ascii_lowercase();
        let offset = to_hz(&get(4)).unwrap_or(0);
        let (tx, rx_only) = match duplex.as_str() {
            "+" => (rx + offset, false),
            "-" => (rx.saturating_sub(offset), false),
            "split" => (offset, false),
            "off" => (rx, true),
            _ => (rx, false),
        };
        let f = |s: String| s.replace(',', ".").parse::<f32>().ok();
        let rt = f(get(6)).unwrap_or(88.5);
        let ct = f(get(7)).unwrap_or(88.5);
        let dtcs: u16 = get(8).parse().unwrap_or(23);
        let rx_dtcs: u16 = get(10).parse().unwrap_or(dtcs);
        let pol: Vec<char> = get(9).chars().collect();
        let tinv = pol.first() == Some(&'R');
        let rinv = pol.get(1) == Some(&'R');
        let (tx_tone, rx_tone) = match get(5).as_str() {
            "Tone" => (Some(Tone::Ctcss(rt)), None),
            "TSQL" => (Some(Tone::Ctcss(ct)), Some(Tone::Ctcss(ct))),
            "DTCS" => (
                Some(Tone::Dcs { code: dtcs, inverted: tinv }),
                Some(Tone::Dcs { code: dtcs, inverted: rinv }),
            ),
            "Cross" => {
                let cm = get(11);
                let (a, b) = cm.split_once("->").unwrap_or(("Tone", "Tone"));
                let t = match a {
                    "Tone" => Some(Tone::Ctcss(rt)),
                    "DTCS" => Some(Tone::Dcs { code: dtcs, inverted: tinv }),
                    _ => None,
                };
                let r = match b {
                    "Tone" => Some(Tone::Ctcss(ct)),
                    "DTCS" => Some(Tone::Dcs { code: rx_dtcs, inverted: rinv }),
                    _ => None,
                };
                (t, r)
            }
            _ => (None, None),
        };
        let power = {
            let p = get(15).to_ascii_lowercase();
            let watts: f32 = p.trim_end_matches('w').parse().unwrap_or(5.0);
            if p.contains("low") || watts < 2.0 {
                Power::Low
            } else if p.contains("mid") || watts < 4.0 {
                Power::Mid
            } else {
                Power::High
            }
        };
        let mut name = get(1);
        if name.is_empty() {
            name = format!("CH {}", get(0));
        }
        let n = names.entry(name.clone()).or_insert(0);
        *n += 1;
        if *n > 1 {
            name = format!("{name} ({n})");
        }
        out.push(Channel {
            name,
            rx_hz: rx,
            tx_hz: tx,
            mode: Mode::Analog,
            power,
            rx_only,
            bandwidth: if get(12).eq_ignore_ascii_case("NFM") { Bandwidth::Narrow } else { Bandwidth::Wide },
            rx_tone,
            tx_tone,
            ..Default::default()
        });
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    const SAMPLE: &str = "Location,Name,Frequency,Duplex,Offset,Tone,rToneFreq,cToneFreq,DtcsCode,DtcsPolarity,RxDtcsCode,CrossMode,Mode,TStep,Skip,Power,Comment,URCALL,RPT1CALL,RPT2CALL,DVCODE
0,RPT RJ,146.730000,-,0.600000,Tone,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,,,,,
1,PMR 1,446.006250,,0.000000,TSQL,88.5,67.0,023,NN,023,Tone->Tone,NFM,6.25,,0.5W,,,,,
2,DCS,145.500000,,0.000000,DTCS,88.5,88.5,023,NR,023,Tone->Tone,FM,5.00,S,High,,,,,
3,CROSS,433.500000,split,438.500000,Cross,100.0,88.5,047,NN,754,Tone->DTCS,FM,5.00,,5.0W,,,,,
4,,0,,,,,,,,,,,,,,,,,,
";

    #[test]
    fn imports_chirp_csv() {
        let ch = import(SAMPLE).unwrap();
        assert_eq!(ch.len(), 4);
        assert_eq!((ch[0].rx_hz, ch[0].tx_hz), (146_730_000, 146_130_000));
        assert_eq!(ch[0].tx_tone, Some(Tone::Ctcss(88.5)));
        assert_eq!(ch[1].rx_tone, Some(Tone::Ctcss(67.0)));
        assert_eq!((ch[1].bandwidth, ch[1].power), (Bandwidth::Narrow, Power::Low));
        assert_eq!(ch[2].rx_tone, Some(Tone::Dcs { code: 23, inverted: true }));
        assert_eq!(ch[3].tx_hz, 438_500_000);
        assert_eq!(ch[3].rx_tone, Some(Tone::Dcs { code: 754, inverted: false }));
    }

    #[test]
    fn round_trip() {
        let mut cp = Codeplug::new();
        cp.channels = import(SAMPLE).unwrap();
        for c in &mut cp.channels {
            c.scan_list = Some("x".into());
        }
        let back = import(&export(&cp).unwrap()).unwrap();
        for (a, b) in cp.channels.iter().zip(&back) {
            assert_eq!((a.rx_hz, a.tx_hz, &a.tx_tone, &a.rx_tone, a.bandwidth), (b.rx_hz, b.tx_hz, &b.tx_tone, &b.rx_tone, b.bandwidth));
        }
    }
}

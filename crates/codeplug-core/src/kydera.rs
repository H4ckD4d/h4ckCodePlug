// h4ckCodePlug — cross-platform codeplug editor for DMR radios
// Copyright (C) 2026 Chris Cruz (h4ckd4d)
// SPDX-License-Identifier: GPL-3.0-or-later

//! Protocolo serial da família Kydera (Retevis RT73, Radioddity DB25-D,
//! Kydera CDR-300UV e, a confirmar, DB40-D e GD-88).
//!
//! Referência: RT73-utils de David Pye (M0DMP), GPL-3.0
//! <https://github.com/davidmpye/RT73-utils>. Implementação própria em Rust.
//!
//! Por enquanto só a LEITURA está implementada. Ela não altera nada no rádio:
//! pede ao rádio para enviar a memória em blocos de 2048 bytes.

use serde::Serialize;
use std::io::{Read, Write};
use std::time::{Duration, Instant};

use crate::{Error, Result};

pub const BAUD: u32 = 115_200;
pub const BLOCK: usize = 2048;

const READ_CMD: &[u8] = b"Flash Read ";
const READ_HDR: [u8; 20] = [
    0x00, 0x3c, 0x00, 0x00, 0x00, 0x00, 0x00, 0x39, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00,
];

/// Informações básicas gravadas no início da memória do rádio.
#[derive(Debug, Clone, Serialize, Default)]
pub struct DeviceInfo {
    pub factory_number: String,
    pub serial: String,
    pub model: String,
    pub firmware: String,
}

/// Memória lida do rádio, sem interpretação.
#[derive(Debug, Clone, Serialize)]
pub struct RawImage {
    /// Resposta do rádio ao pedido de leitura, em hexadecimal (diagnóstico).
    pub handshake_hex: String,
    pub blocks: usize,
    #[serde(skip)]
    pub data: Vec<u8>,
    pub info: DeviceInfo,
}

pub fn hex(bytes: &[u8]) -> String {
    bytes.iter().map(|b| format!("{b:02x}")).collect::<Vec<_>>().join(" ")
}

fn cstr(data: &[u8], at: usize, len: usize) -> String {
    data.get(at..at + len)
        .map(|s| {
            let end = s.iter().position(|&b| b == 0 || b == 0xff).unwrap_or(s.len());
            String::from_utf8_lossy(&s[..end]).trim().to_string()
        })
        .unwrap_or_default()
}

pub fn device_info(data: &[u8]) -> DeviceInfo {
    DeviceInfo {
        factory_number: cstr(data, 0, 16),
        serial: cstr(data, 16, 16),
        model: cstr(data, 32, 16),
        firmware: cstr(data, 48, 16),
    }
}

/// Número de blocos informado no handshake (bytes 18 e 20, como no RT73-utils).
pub fn blocks_from_handshake(resp: &[u8]) -> Option<usize> {
    if resp.len() < 21 {
        return None;
    }
    let n = resp[18] as usize + resp[20] as usize;
    (1..=255).contains(&n).then_some(n)
}

/// Lê até `want` bytes ou até o tempo acabar. Devolve o que chegou.
fn read_up_to(port: &mut dyn Read, want: usize, total: Duration) -> Vec<u8> {
    let start = Instant::now();
    let mut out = Vec::with_capacity(want);
    let mut buf = [0u8; 4096];
    while out.len() < want && start.elapsed() < total {
        match port.read(&mut buf[..(want - out.len()).min(4096)]) {
            Ok(0) => {}
            Ok(n) => out.extend_from_slice(&buf[..n]),
            Err(e) if e.kind() == std::io::ErrorKind::TimedOut => {}
            Err(_) => break,
        }
    }
    out
}

/// Lê a memória inteira do rádio. Só leitura: nada é gravado no rádio.
pub fn read_raw(port_name: &str, progress: &mut dyn FnMut(f32)) -> Result<RawImage> {
    let mut port = serialport::new(port_name, BAUD)
        .timeout(Duration::from_millis(200))
        .open()
        .map_err(|e| Error::Radio(format!("could not open {port_name}: {e}")))?;
    // Igual ao comportamento padrão do pyserial usado na referência.
    let _ = port.write_data_terminal_ready(true);
    let _ = port.write_request_to_send(true);
    let _ = port.clear(serialport::ClearBuffer::All);

    let mut cmd = READ_CMD.to_vec();
    cmd.extend_from_slice(&READ_HDR);
    port.write_all(&cmd).map_err(Error::Io)?;

    // O RT73 responde com 103 bytes; aceitamos o que vier para diagnosticar outros modelos.
    let resp = {
        let first = read_up_to(&mut port, 103, Duration::from_secs(5));
        let mut r = first;
        let extra = read_up_to(&mut port, 512, Duration::from_millis(400));
        r.extend(extra);
        r
    };
    let handshake_hex = hex(&resp);
    if resp.is_empty() {
        return Err(Error::Radio(
            "the radio did not answer. Check that it is on, the cable is fully plugged in and it is on a normal channel (not in the menu)".into(),
        ));
    }
    let blocks = blocks_from_handshake(&resp).ok_or_else(|| {
        Error::Radio(format!("unexpected radio response ({} bytes): {handshake_hex}", resp.len()))
    })?;

    let mut data = Vec::with_capacity(blocks * BLOCK);
    for i in 0..blocks {
        port.write_all(b"Read").map_err(Error::Io)?;
        let chunk = read_up_to(&mut port, BLOCK, Duration::from_secs(10));
        if chunk.len() != BLOCK {
            return Err(Error::Radio(format!(
                "block {} of {blocks} came with {} bytes (expected {BLOCK})",
                i + 1,
                chunk.len()
            )));
        }
        data.extend_from_slice(&chunk);
        progress((i + 1) as f32 / blocks as f32);
    }
    let info = device_info(&data);
    Ok(RawImage { handshake_hex, blocks, data, info })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_handshake_and_info() {
        let mut resp = vec![0u8; 103];
        resp[18] = 0x30;
        resp[20] = 0x02;
        assert_eq!(blocks_from_handshake(&resp), Some(0x32));
        assert_eq!(blocks_from_handshake(&[0u8; 10]), None);

        let mut img = vec![0u8; 64];
        img[32..37].copy_from_slice(b"GD-88");
        img[48..52].copy_from_slice(b"V1.2");
        let info = device_info(&img);
        assert_eq!(info.model, "GD-88");
        assert_eq!(info.firmware, "V1.2");
    }
}

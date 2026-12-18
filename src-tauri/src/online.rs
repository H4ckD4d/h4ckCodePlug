// h4ckCodePlug — editor de codeplug multiplataforma para rádios DMR
// Copyright (C) 2026 Chris Cruz aka h4ckd4d
// SPDX-License-Identifier: GPL-3.0-or-later

//! Serviços online: RadioID.net (IDs DMR) e BrandMeister (talkgroups).

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

const UA: &str = concat!("h4ckCodePlug/", env!("CARGO_PKG_VERSION"), " (+https://github.com/H4ckD4d/h4ckCodePlug)");

#[derive(Debug, Deserialize)]
struct Page {
    #[serde(default)]
    pages: u32,
    #[serde(default)]
    results: Vec<RawUser>,
}

#[derive(Debug, Deserialize)]
struct RawUser {
    id: u32,
    #[serde(default)]
    callsign: String,
    #[serde(default)]
    fname: String,
    #[serde(default)]
    surname: String,
    #[serde(default)]
    city: String,
    #[serde(default)]
    state: String,
    #[serde(default)]
    country: String,
}

#[derive(Debug, Serialize)]
pub struct DmrUser {
    pub id: u32,
    pub callsign: String,
    pub name: String,
    pub city: String,
    pub state: String,
    pub country: String,
}

impl From<RawUser> for DmrUser {
    fn from(u: RawUser) -> Self {
        DmrUser {
            id: u.id,
            callsign: u.callsign,
            name: format!("{} {}", u.fname, u.surname).trim().to_string(),
            city: u.city,
            state: u.state,
            country: u.country,
        }
    }
}

fn get_json<T: for<'de> Deserialize<'de>>(url: &str, query: &[(&str, &str)]) -> Result<T, String> {
    let mut req = ureq::get(url).header("User-Agent", UA);
    for (k, v) in query {
        req = req.query(*k, *v);
    }
    req.call()
        .map_err(|e| format!("falha ao consultar {url}: {e}"))?
        .body_mut()
        .read_json::<T>()
        .map_err(|e| format!("resposta inválida de {url}: {e}"))
}

const RADIOID: &str = "https://radioid.net/api/dmr/user/";

/// Busca por indicativo (ex.: PY1ABC) ou por ID DMR numérico.
pub fn radioid_lookup(query: &str) -> Result<Vec<DmrUser>, String> {
    let q = query.trim();
    let key = if q.chars().all(|c| c.is_ascii_digit()) { "id" } else { "callsign" };
    let page: Page = get_json(RADIOID, &[(key, &q.to_ascii_uppercase())])?;
    Ok(page.results.into_iter().map(Into::into).collect())
}

/// Baixa todos os usuários de um país (em inglês, ex.: "Brazil").
pub fn radioid_country(country: &str, progress: &mut dyn FnMut(f32)) -> Result<Vec<DmrUser>, String> {
    let mut out = Vec::new();
    let mut page = 1u32;
    loop {
        let p = page.to_string();
        let r: Page = get_json(RADIOID, &[("country", country), ("page", &p), ("per_page", "200")])?;
        let pages = r.pages.max(1);
        out.extend(r.results.into_iter().map(DmrUser::from));
        progress(page as f32 / pages as f32);
        if page >= pages || page >= 500 {
            break;
        }
        page += 1;
    }
    Ok(out)
}

#[derive(Debug, Serialize)]
pub struct Talkgroup {
    pub id: u32,
    pub name: String,
}

/// Talkgroups da BrandMeister cujo número começa com `prefix` (ex.: "724" para o Brasil).
pub fn brandmeister_talkgroups(prefix: &str) -> Result<Vec<Talkgroup>, String> {
    let map: BTreeMap<String, String> = get_json("https://api.brandmeister.network/v2/talkgroup", &[])?;
    let mut tgs: Vec<Talkgroup> = map
        .into_iter()
        .filter(|(id, _)| id.starts_with(prefix.trim()))
        .filter_map(|(id, name)| Some(Talkgroup { id: id.parse().ok()?, name }))
        .collect();
    tgs.sort_by_key(|t| t.id);
    Ok(tgs)
}

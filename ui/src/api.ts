// h4ckCodePlug — editor de codeplug multiplataforma para rádios DMR
// Copyright (C) 2026 Chris Cruz aka h4ckd4d
// SPDX-License-Identifier: GPL-3.0-or-later

// Ponte com o backend Rust (Tauri). Fora do Tauri (ex.: `npm run dev` no
// navegador) as funções que precisam do sistema avisam que não estão disponíveis.

import type { Channel, Codeplug, Issue, PortInfo, RadioModel, RadioRead, DmrUser, Talkgroup } from "./types";
import { emptyCodeplug } from "./types";

export const inTauri = typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

async function call<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  if (!inTauri) throw new Error("Disponível só no app desktop.");
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(cmd, args);
}

const FILE_FILTERS = [
  { name: "Codeplug (h4ckCodePlug ou leitura do rádio)", extensions: ["yaml", "yml", "json", "bin"] },
];
const SAVE_FILTERS = [{ name: "Codeplug h4ckCodePlug", extensions: ["yaml", "yml", "json"] }];

async function pickOpen(filters = FILE_FILTERS): Promise<string | null> {
  const { open } = await import("@tauri-apps/plugin-dialog");
  const r = await open({ multiple: false, filters });
  return typeof r === "string" ? r : null;
}

async function pickSave(defaultPath: string, filters = SAVE_FILTERS): Promise<string | null> {
  const { save } = await import("@tauri-apps/plugin-dialog");
  return save({ defaultPath, filters });
}

export const api = {
  async newCodeplug(): Promise<Codeplug> {
    return inTauri ? call("new_codeplug") : emptyCodeplug();
  },
  async open(): Promise<{ path: string; codeplug: Codeplug } | null> {
    const path = await pickOpen();
    if (!path) return null;
    return { path, codeplug: await call<Codeplug>("open_codeplug", { path }) };
  },
  async save(codeplug: Codeplug, path: string | null): Promise<string | null> {
    const target = path && !path.endsWith(".bin") ? path : await pickSave("codeplug.yaml", SAVE_FILTERS);
    if (!target) return null;
    await call("save_codeplug", { path: target, codeplug });
    return target;
  },
  async validate(codeplug: Codeplug): Promise<Issue[]> {
    if (!inTauri) return [];
    return call("validate_codeplug", { codeplug, model: codeplug.radio_model });
  },
  async exportCsv(codeplug: Codeplug): Promise<boolean> {
    const path = await pickSave("canais.csv", [{ name: "CSV", extensions: ["csv"] }]);
    if (!path) return false;
    await call("export_csv", { path, codeplug });
    return true;
  },
  async importCsv(): Promise<Channel[] | null> {
    const path = await pickOpen([{ name: "CSV", extensions: ["csv"] }]);
    if (!path) return null;
    return call("import_csv", { path });
  },
  async exportChirp(codeplug: Codeplug): Promise<number | null> {
    const path = await pickSave("chirp.csv", [{ name: "CSV do CHIRP", extensions: ["csv"] }]);
    if (!path) return null;
    return call("export_chirp", { path, codeplug });
  },
  async importChirp(): Promise<Channel[] | null> {
    const path = await pickOpen([{ name: "CSV do CHIRP", extensions: ["csv"] }]);
    if (!path) return null;
    return call("import_chirp", { path });
  },
  async radioidLookup(query: string): Promise<DmrUser[]> {
    return call("radioid_lookup", { query });
  },
  async radioidCountry(country: string, onProgress: (p: number) => void): Promise<DmrUser[]> {
    const { listen } = await import("@tauri-apps/api/event");
    const stop = await listen<number>("net-progress", (e) => onProgress(e.payload));
    try {
      return await call("radioid_country", { country });
    } finally {
      stop();
    }
  },
  async talkgroups(prefix: string): Promise<Talkgroup[]> {
    return call("brandmeister_talkgroups", { prefix });
  },
  async models(): Promise<RadioModel[]> {
    return inTauri ? call("list_models") : [];
  },
  async ports(): Promise<PortInfo[]> {
    return call("list_ports");
  },
  /** Lê o rádio (só leitura) e salva o backup .bin. Retorna null se cancelar. */
  async dumpRadio(model: string, port: string, onProgress: (p: number) => void): Promise<RadioRead | null> {
    const path = await pickSave("backup-radio.bin", [{ name: "Backup do rádio", extensions: ["bin"] }]);
    if (!path) return null;
    const { listen } = await import("@tauri-apps/api/event");
    const stop = await listen<number>("radio-progress", (e) => onProgress(e.payload));
    try {
      const r = await call<RadioRead>("dump_radio", { model, port, path });
      return { ...r, image: { ...r.image, path } };
    } finally {
      stop();
    }
  },
};

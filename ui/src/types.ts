// h4ckCodePlug — cross-platform codeplug editor for DMR radios
// Copyright (C) 2026 Chris Cruz (h4ckd4d)
// SPDX-License-Identifier: GPL-3.0-or-later

// Espelha o modelo de dados em crates/codeplug-core/src/model.rs.

export type Mode = "analog" | "digital";
export type Power = "low" | "mid" | "high";
export type Bandwidth = "narrow" | "wide";
export type CallType = "group" | "private" | "all";

export interface Settings {
  radio_name: string;
  dmr_id: number;
  intro_line1: string;
  intro_line2: string;
}
export interface Contact {
  name: string;
  dmr_id: number;
  call_type: CallType;
}
export interface RxGroup {
  name: string;
  contacts: string[];
}
export type Tone = { ctcss: number } | { dcs: { code: number; inverted: boolean } };

export interface Channel {
  name: string;
  rx_hz: number;
  tx_hz: number;
  mode: Mode;
  power: Power;
  rx_only: boolean;
  color_code: number;
  timeslot: number;
  tx_contact: string | null;
  rx_group: string | null;
  bandwidth: Bandwidth;
  rx_tone: Tone | null;
  tx_tone: Tone | null;
  scan_list: string | null;
}
export interface Zone {
  name: string;
  channels: string[];
}
export interface ScanList {
  name: string;
  channels: string[];
}
export interface Codeplug {
  format_version: number;
  radio_model: string | null;
  settings: Settings;
  contacts: Contact[];
  rx_groups: RxGroup[];
  channels: Channel[];
  zones: Zone[];
  scan_lists: ScanList[];
}
export interface Issue {
  severity: "error" | "warning";
  location: string;
  message: string;
  loc_kind: string;
  loc_name: string;
  code: string;
  args: string[];
}
export interface RadioModel {
  id: string;
  name: string;
  aliases: string[];
  family: string;
  status: "planned" | "in_progress" | "supported" | "read_only" | "chirp_csv";
  max_name_len: number;
  max_channels: number;
}
export interface RawImage {
  handshake_hex: string;
  blocks: number;
  info: { factory_number: string; serial: string; model: string; firmware: string };
  path?: string;
}
export interface RadioRead {
  image: RawImage;
  codeplug: Codeplug;
}
export interface PortInfo {
  name: string;
  description: string;
}

export const emptyCodeplug = (): Codeplug => ({
  format_version: 1,
  radio_model: null,
  settings: { radio_name: "h4ckCodePlug", dmr_id: 0, intro_line1: "h4ckCodePlug", intro_line2: "by h4ckd4d" },
  contacts: [],
  rx_groups: [],
  channels: [],
  zones: [],
  scan_lists: [],
});

export const newChannel = (n: number): Channel => ({
  name: `Canal ${n}`,
  rx_hz: 145_500_000,
  tx_hz: 145_500_000,
  mode: "analog",
  power: "high",
  rx_only: false,
  color_code: 1,
  timeslot: 1,
  tx_contact: null,
  rx_group: null,
  bandwidth: "wide",
  rx_tone: null,
  tx_tone: null,
  scan_list: null,
});

export interface DmrUser {
  id: number;
  callsign: string;
  name: string;
  city: string;
  state: string;
  country: string;
}
export interface Talkgroup {
  id: number;
  name: string;
}

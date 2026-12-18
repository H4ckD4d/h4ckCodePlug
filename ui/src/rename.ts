// h4ckCodePlug — editor de codeplug multiplataforma para rádios DMR
// Copyright (C) 2026 Chris Cruz aka h4ckd4d
// SPDX-License-Identifier: GPL-3.0-or-later

// Renomear um item atualiza todas as referências a ele no codeplug.

import type { Codeplug } from "./types";

const swap = (list: string[], from: string, to: string) => list.map((n) => (n === from ? to : n));

export function renameChannel(cp: Codeplug, i: number, to: string): Codeplug {
  const from = cp.channels[i].name;
  return {
    ...cp,
    channels: cp.channels.map((c, j) => (j === i ? { ...c, name: to } : c)),
    zones: cp.zones.map((z) => ({ ...z, channels: swap(z.channels, from, to) })),
    scan_lists: cp.scan_lists.map((s) => ({ ...s, channels: swap(s.channels, from, to) })),
  };
}

export function renameContact(cp: Codeplug, i: number, to: string): Codeplug {
  const from = cp.contacts[i].name;
  return {
    ...cp,
    contacts: cp.contacts.map((c, j) => (j === i ? { ...c, name: to } : c)),
    rx_groups: cp.rx_groups.map((g) => ({ ...g, contacts: swap(g.contacts, from, to) })),
    channels: cp.channels.map((c) => (c.tx_contact === from ? { ...c, tx_contact: to } : c)),
  };
}

export function renameRxGroup(cp: Codeplug, i: number, to: string): Codeplug {
  const from = cp.rx_groups[i].name;
  return {
    ...cp,
    rx_groups: cp.rx_groups.map((g, j) => (j === i ? { ...g, name: to } : g)),
    channels: cp.channels.map((c) => (c.rx_group === from ? { ...c, rx_group: to } : c)),
  };
}

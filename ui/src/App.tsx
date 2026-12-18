// h4ckCodePlug — cross-platform codeplug editor for DMR radios
// Copyright (C) 2026 Chris Cruz (h4ckd4d)
// SPDX-License-Identifier: GPL-3.0-or-later

import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowDown, ArrowUp, BookUser, Cable, ChevronDown, Copy, Download, FilePlus2, FolderOpen, Globe, Info,
  Layers, ListTree, Plus, Radio, RadioTower, Redo2, Save, SaveAll, Search, Settings2, Trash2, Undo2, Upload,
  Users, X, CircleCheck, CircleAlert, TriangleAlert, Heart, Languages, GitBranch,
} from "lucide-react";
import { api, inTauri } from "./api";
import { DONATE_URL, LANGS, REPO_URL, getLang, issueText, setLang, t, type Lang } from "./i18n";
import { openUrl } from "@tauri-apps/plugin-opener";
import { useHistory } from "./history";
import { renameChannel, renameContact, renameRxGroup } from "./rename";
import type { CallType, Codeplug, DmrUser, Issue, PortInfo, RadioModel, RadioRead, RawImage, Talkgroup, Tone } from "./types";
import { emptyCodeplug, newChannel } from "./types";

type Tab = "channels" | "zones" | "contacts" | "groups" | "settings" | "radio" | "about";

const mhz = (hz: number) => (hz / 1e6).toFixed(5);
const hz = (mhz: string) => Math.round(parseFloat(mhz.replace(",", ".")) * 1e6) || 0;
const move = <T,>(list: T[], i: number, d: number) => {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const out = [...list];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
};
const uniqueName = (base: string, taken: string[]) => {
  let n = taken.length + 1;
  while (taken.includes(`${base} ${n}`)) n++;
  return `${base} ${n}`;
};

/** Button with an icon and optional text. */
function Btn({ icon, children, primary, danger, ...rest }: { icon?: ReactNode; primary?: boolean; danger?: boolean; children?: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} className={`btn${primary ? " primary" : ""}${danger ? " danger" : ""}${children ? "" : " icon-only"} ${rest.className ?? ""}`}>
      {icon}
      {children && <span>{children}</span>}
    </button>
  );
}

/** Menu suspenso simples. */
function Menu({ icon, label, items }: { icon: ReactNode; label: string; items: { label: string; icon?: ReactNode; onClick: () => void; disabled?: boolean }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="menu" onMouseLeave={() => setOpen(false)}>
      <Btn icon={icon} onClick={() => setOpen(!open)}>
        {label} <ChevronDown size={14} />
      </Btn>
      {open && (
        <div className="menu-pop">
          {items.map((it) => (
            <button key={it.label} disabled={it.disabled} onClick={() => { setOpen(false); it.onClick(); }}>
              {it.icon}
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Modal({ title, icon, onClose, children }: { title: string; icon?: ReactNode; onClose: () => void; children: ReactNode }) {
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header>
          {icon}
          <h3>{title}</h3>
          <span className="grow" />
          <Btn icon={<X size={16} />} onClick={onClose} title="Fechar" />
        </header>
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const cp = useHistory<Codeplug>(emptyCodeplug());
  const [path, setPath] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState<Tab>("channels");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [status, setStatus] = useState(t("ready"));
  const [lang, setLangState] = useState<Lang>(getLang());
  const changeLang = (l: Lang) => { setLang(l); setLangState(l); setStatus(t("ready")); };
  const [models, setModels] = useState<RadioModel[]>([]);
  const [showIssues, setShowIssues] = useState(false);

  const edit = (f: (c: Codeplug) => Codeplug) => {
    cp.set(f);
    setDirty(true);
  };
  const c = cp.value;
  const model = models.find((m) => m.id === c.radio_model);

  useEffect(() => {
    api.models().then(setModels).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => api.validate(c).then(setIssues).catch(() => {}), 300);
    return () => clearTimeout(t);
  }, [c]);

  const run = async (label: string, f: () => Promise<string | void>) => {
    try {
      const msg = await f();
      if (msg) setStatus(msg);
    } catch (e) {
      setStatus(`${label}: ${e}`);
    }
  };

  const actions = {
    novo: () =>
      run(t("new"), async () => {
        if (dirty && !confirm(t("discard"))) return;
        cp.reset(await api.newCodeplug());
        setPath(null);
        setDirty(false);
        return t("new_codeplug");
      }),
    abrir: () =>
      run(t("open"), async () => {
        const r = await api.open();
        if (!r) return;
        cp.reset(r.codeplug);
        const isBin = r.path.endsWith(".bin");
        setPath(isBin ? null : r.path);
        setDirty(isBin);
        return isBin ? t("opened_bin", r.path) : t("opened", r.path);
      }),
    salvar: (as = false) =>
      run(t("save"), async () => {
        const p = await api.save(c, as ? null : path);
        if (!p) return;
        setPath(p);
        setDirty(false);
        return t("saved", p);
      }),
    importCsv: () =>
      run(t("import"), async () => {
        const ch = await api.importCsv();
        if (!ch) return;
        edit((x) => ({ ...x, channels: ch }));
        return t("ch_imported", ch.length);
      }),
    exportCsv: () => run(t("export"), async () => ((await api.exportCsv(c)) ? t("ch_exported") : undefined)),
    importChirp: () =>
      run(t("import"), async () => {
        const ch = await api.importChirp();
        if (!ch) return;
        const replace = c.channels.length > 0 && confirm(t("chirp_replace", c.channels.length));
        edit((x) => {
          const taken = new Set(replace ? [] : x.channels.map((k) => k.name));
          const fresh = ch.map((k) => (taken.has(k.name) ? { ...k, name: uniqueName(k.name, [...taken]) } : k));
          return { ...x, channels: replace ? fresh : [...x.channels, ...fresh] };
        });
        setTab("channels");
        return t("chirp_imported", ch.length);
      }),
    exportChirp: () =>
      run(t("export"), async () => {
        const n = await api.exportChirp(c);
        return n === null ? undefined : t("chirp_exported", n);
      }),
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) (e.preventDefault(), cp.undo());
      else if ((k === "z" && e.shiftKey) || k === "y") (e.preventDefault(), cp.redo());
      else if (k === "s") (e.preventDefault(), actions.salvar(e.shiftKey));
      else if (k === "o") (e.preventDefault(), actions.abrir());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const errors = issues.filter((i) => i.severity === "error").length;
  const warnings = issues.length - errors;

  const nav: [Tab, string, ReactNode, number | null][] = [
    ["channels", t("channels"), <RadioTower size={18} />, c.channels.length],
    ["zones", t("zones"), <Layers size={18} />, c.zones.length],
    ["contacts", t("contacts"), <BookUser size={18} />, c.contacts.length],
    ["groups", t("rx_groups"), <Users size={18} />, c.rx_groups.length],
    ["settings", t("settings"), <Settings2 size={18} />, null],
    ["radio", t("radio_cable"), <Cable size={18} />, null],
    ["about", t("about"), <Info size={18} />, null],
  ];
  const title = nav.find((n) => n[0] === tab)!;

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <Radio size={22} />
          <div>
            <strong>h4ckCodePlug</strong>
            <small>{t("by")}</small>
          </div>
        </div>
        <nav>
          {nav.map(([id, label, icon, count]) => (
            <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>
              {icon}
              <span>{label}</span>
              {count !== null && <em>{count}</em>}
            </button>
          ))}
        </nav>
        <div className="side-radio">
          <label>{t("radio")}</label>
          <select value={c.radio_model ?? ""} onChange={(e) => edit((x) => ({ ...x, radio_model: e.target.value || null }))}>
            <option value="">{t("generic")}</option>
            {groupBy(models, (m) => m.family).map(([fam, ms]) => (
              <optgroup key={fam} label={fam}>
                {ms.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
          {model && <span className={`badge ${model.status}`}>{statusLabel(model.status)}</span>}
          <Btn primary icon={<Download size={16} />} onClick={() => setTab("radio")}>{t("read_radio")}</Btn>
        </div>
        <div className="side-foot">
          <label className="lang"><Languages size={15} />
            <select value={lang} onChange={(e) => changeLang(e.target.value as Lang)} title={t("language")}>
              {LANGS.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
            </select>
          </label>
          <button className="donate" onClick={() => openLink(DONATE_URL)}><Heart size={15} /> {t("donate")}</button>
        </div>
      </aside>

      <section className="main">
        <header className="topbar">
          <h1>{title[2]} {title[1]}</h1>
          <span className="grow" />
          <div className="group">
            <Btn icon={<FilePlus2 size={16} />} onClick={actions.novo} title={t("new")} />
            <Btn icon={<FolderOpen size={16} />} onClick={actions.abrir} disabled={!inTauri} title={`${t("open")} (⌘/Ctrl+O)`} />
            <Btn icon={<Save size={16} />} onClick={() => actions.salvar()} disabled={!inTauri} title={`${t("save")} (⌘/Ctrl+S)`} />
            <Btn icon={<SaveAll size={16} />} onClick={() => actions.salvar(true)} disabled={!inTauri} title={t("save_as")} />
          </div>
          <div className="group">
            <Btn icon={<Undo2 size={16} />} onClick={cp.undo} disabled={!cp.canUndo} title={`${t("undo")} (⌘/Ctrl+Z)`} />
            <Btn icon={<Redo2 size={16} />} onClick={cp.redo} disabled={!cp.canRedo} title={`${t("redo")} (⌘/Ctrl+Shift+Z)`} />
          </div>
          <Menu icon={<Upload size={16} />} label={t("import")} items={[
            { label: t("menu_chirp_in"), icon: <Radio size={14} />, onClick: actions.importChirp, disabled: !inTauri },
            { label: t("menu_csv_in"), icon: <ListTree size={14} />, onClick: actions.importCsv, disabled: !inTauri },
            { label: t("menu_online"), icon: <Globe size={14} />, onClick: () => setTab("contacts") },
          ]} />
          <Menu icon={<Download size={16} />} label={t("export")} items={[
            { label: t("menu_chirp_out"), icon: <Radio size={14} />, onClick: actions.exportChirp, disabled: !inTauri },
            { label: t("menu_csv_out"), icon: <ListTree size={14} />, onClick: actions.exportCsv, disabled: !inTauri },
          ]} />
        </header>

        <main className="content">
          {tab === "channels" && <Channels c={c} edit={edit} />}
          {tab === "zones" && <Zones c={c} edit={edit} />}
          {tab === "contacts" && <Contacts c={c} edit={edit} setStatus={setStatus} />}
          {tab === "groups" && <Groups c={c} edit={edit} />}
          {tab === "settings" && <SettingsTab c={c} edit={edit} setStatus={setStatus} />}
          {tab === "radio" && (
            <RadioTab
              c={c}
              models={models}
              setStatus={setStatus}
              onLoaded={(read) => {
                cp.reset(read.codeplug);
                setPath(null);
                setDirty(true);
                setTab("channels");
                setStatus(
                  t("radio_loaded", read.codeplug.channels.length, read.codeplug.zones.length, read.codeplug.contacts.length, read.image.path),
                );
              }}
            />
          )}
          {tab === "about" && <About />}
        </main>

        <footer className="status">
          <span className="file">{path ?? t("no_file")}{dirty ? " •" : ""}</span>
          <span className="grow">{status}</span>
          <button className={`issues ${errors ? "bad" : warnings ? "warn" : "good"}`} onClick={() => setShowIssues(!showIssues)}>
            {errors ? <CircleAlert size={14} /> : warnings ? <TriangleAlert size={14} /> : <CircleCheck size={14} />}
            {t("issues", errors, warnings)}
          </button>
          {showIssues && issues.length > 0 && (
            <ul className="issue-pop">
              {issues.map((i, n) => {
                const tx = issueText(i);
                return <li key={n} className={i.severity}><b>{tx.location}</b>: {tx.message}</li>;
              })}
            </ul>
          )}
        </footer>
      </section>
    </div>
  );
}

const statusLabel = (s: RadioModel["status"]) => t(`st_${s}`);
const openLink = (url: string) => (inTauri ? openUrl(url) : window.open(url, "_blank"));

function groupBy<T>(list: T[], key: (t: T) => string): [string, T[]][] {
  const m = new Map<string, T[]>();
  for (const it of list) m.set(key(it), [...(m.get(key(it)) ?? []), it]);
  return [...m.entries()];
}

type EditProps = { c: Codeplug; edit: (f: (c: Codeplug) => Codeplug) => void };

function Channels({ c, edit }: EditProps) {
  const [q, setQ] = useState("");
  const match = (ch: Codeplug["channels"][number]) =>
    !q || ch.name.toLowerCase().includes(q.toLowerCase()) || mhz(ch.rx_hz).includes(q) || mhz(ch.tx_hz).includes(q);
  const set = (i: number, patch: Partial<Codeplug["channels"][number]>) =>
    edit((x) => ({ ...x, channels: x.channels.map((ch, j) => (j === i ? { ...ch, ...patch } : ch)) }));
  return (
    <section>
      <div className="row-actions">
        <Btn primary icon={<Plus size={16} />}
          onClick={() =>
            edit((x) => ({
              ...x,
              channels: [...x.channels, { ...newChannel(0), name: uniqueName(t("channel"), x.channels.map((ch) => ch.name)) }],
            }))
          }
        >
          {t("channel")}
        </Btn>
        <label className="search">
          <Search size={15} />
          <input placeholder={t("filter_channels")} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <span className="muted">{t("dig_analog", c.channels.filter((ch) => ch.mode === "digital").length, c.channels.filter((ch) => ch.mode === "analog").length)}</span>
      </div>
      <table>
        <thead>
          <tr>
            <th>#</th><th>{t("name")}</th><th>RX (MHz)</th><th>TX (MHz)</th><th>{t("mode")}</th><th>{t("power")}</th>
            <th>CC</th><th>TS</th><th>{t("tx_contact")}</th><th>{t("rx_group")}</th><th>{t("bandwidth")}</th><th>{t("rx_tone")}</th><th>{t("tx_tone")}</th><th>{t("scan")}</th><th>{t("rx_only")}</th><th />
          </tr>
        </thead>
        <tbody>
          {c.channels.map((ch, i) => {
            const dig = ch.mode === "digital";
            if (!match(ch)) return null;
            return (
              <tr key={i}>
                <td><span className={`dot ${ch.mode}`} title={dig ? t("digital_dmr") : t("analog_fm")} />{i + 1}</td>
                <td><input className="name" value={ch.name} onChange={(e) => edit((x) => renameChannel(x, i, e.target.value))} /></td>
                <td><MhzInput value={ch.rx_hz} onChange={(v) => set(i, { rx_hz: v })} /></td>
                <td><MhzInput value={ch.tx_hz} onChange={(v) => set(i, { tx_hz: v })} /></td>
                <td>
                  <select value={ch.mode} onChange={(e) => set(i, { mode: e.target.value as "analog" | "digital" })}>
                    <option value="analog">{t("analog")}</option>
                    <option value="digital">{t("digital")}</option>
                  </select>
                </td>
                <td>
                  <select value={ch.power} onChange={(e) => set(i, { power: e.target.value as "low" | "mid" | "high" })}>
                    <option value="low">{t("low")}</option>
                    <option value="mid">{t("mid")}</option>
                    <option value="high">{t("high")}</option>
                  </select>
                </td>
                <td>
                  <input type="number" min={0} max={15} disabled={!dig} value={ch.color_code}
                    onChange={(e) => set(i, { color_code: +e.target.value })} className="narrow" />
                </td>
                <td>
                  <select disabled={!dig} value={ch.timeslot} onChange={(e) => set(i, { timeslot: +e.target.value })}>
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                  </select>
                </td>
                <td>
                  <select disabled={!dig} value={ch.tx_contact ?? ""} onChange={(e) => set(i, { tx_contact: e.target.value || null })}>
                    <option value="">—</option>
                    {c.contacts.map((k) => <option key={k.name}>{k.name}</option>)}
                  </select>
                </td>
                <td>
                  <select disabled={!dig} value={ch.rx_group ?? ""} onChange={(e) => set(i, { rx_group: e.target.value || null })}>
                    <option value="">—</option>
                    {c.rx_groups.map((g) => <option key={g.name}>{g.name}</option>)}
                  </select>
                </td>
                <td>
                  <select disabled={dig} value={ch.bandwidth} onChange={(e) => set(i, { bandwidth: e.target.value as "narrow" | "wide" })}>
                    <option value="wide">25 kHz</option>
                    <option value="narrow">12.5 kHz</option>
                  </select>
                </td>
                <td><ToneInput disabled={dig} value={ch.rx_tone} onChange={(t) => set(i, { rx_tone: t })} /></td>
                <td><ToneInput disabled={dig} value={ch.tx_tone} onChange={(t) => set(i, { tx_tone: t })} /></td>
                <td>
                  <select value={ch.scan_list ?? ""} onChange={(e) => set(i, { scan_list: e.target.value || null })}>
                    <option value="">—</option>
                    {c.scan_lists.map((sl) => <option key={sl.name}>{sl.name}</option>)}
                  </select>
                </td>
                <td><input type="checkbox" checked={ch.rx_only} onChange={(e) => set(i, { rx_only: e.target.checked })} /></td>
                <td className="ops">
                  <Btn icon={<ArrowUp size={14} />} title={t("move_up")} onClick={() => edit((x) => ({ ...x, channels: move(x.channels, i, -1) }))} />
                  <Btn icon={<ArrowDown size={14} />} title={t("move_down")} onClick={() => edit((x) => ({ ...x, channels: move(x.channels, i, 1) }))} />
                  <Btn icon={<Copy size={14} />} title={t("duplicate")} onClick={() => edit((x) => ({ ...x, channels: [...x.channels.slice(0, i + 1), { ...ch, name: uniqueName(ch.name, x.channels.map((k) => k.name)) }, ...x.channels.slice(i + 1)] }))} />
                  <Btn danger icon={<Trash2 size={14} />} title={t("delete")} onClick={() => edit((x) => ({ ...x, channels: x.channels.filter((_, j) => j !== i) }))} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!c.channels.length && (
        <div className="empty-state">
          <RadioTower size={40} />
          <p>{t("no_channels")}</p>
          <p className="muted">{t("no_channels_hint")}</p>
        </div>
      )}
    </section>
  );
}

const toneText = (t: Tone | null) =>
  !t ? "" : "ctcss" in t ? t.ctcss.toFixed(1) : `D${String(t.dcs.code).padStart(3, "0")}${t.dcs.inverted ? "I" : "N"}`;
const parseTone = (s: string): Tone | null => {
  const v = s.trim().toUpperCase();
  if (!v) return null;
  const d = v.match(/^D?(\d{3})([NI])$/);
  if (d) return { dcs: { code: +d[1], inverted: d[2] === "I" } };
  const f = parseFloat(v.replace(",", "."));
  return isNaN(f) ? null : { ctcss: f };
};

/** Tom CTCSS (ex.: 67.0) ou DCS (ex.: D023N / D023I). Aplica ao sair do campo. */
function ToneInput({ value, onChange, disabled }: { value: Tone | null; onChange: (t: Tone | null) => void; disabled?: boolean }) {
  const [text, setText] = useState(toneText(value));
  useEffect(() => setText(toneText(value)), [value]);
  return (
    <input className="narrow tone" disabled={disabled} placeholder="—" value={text} title={t("tone_hint")}
      onChange={(e) => setText(e.target.value)} onBlur={() => onChange(parseTone(text))} />
  );
}

/** MHz field that applies the value on blur, so typing is not interrupted. */
function MhzInput({ value, onChange }: { value: number; onChange: (hz: number) => void }) {
  const [text, setText] = useState(mhz(value));
  useEffect(() => setText(mhz(value)), [value]);
  return (
    <input
      className="mhz"
      inputMode="decimal"
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => onChange(hz(text))}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
    />
  );
}

function Zones({ c, edit }: EditProps) {
  const [sel, setSel] = useState(0);
  const z = c.zones[sel];
  const setZone = (patch: Partial<Codeplug["zones"][number]>) =>
    edit((x) => ({ ...x, zones: x.zones.map((zz, j) => (j === sel ? { ...zz, ...patch } : zz)) }));
  return (
    <section className="split">
      <aside>
        <Btn primary icon={<Plus size={16} />} onClick={() => edit((x) => ({ ...x, zones: [...x.zones, { name: uniqueName(t("zone"), x.zones.map((k) => k.name)), channels: [] }] }))}>
          {t("zone")}
        </Btn>
        <ul className="list">
          {c.zones.map((zz, i) => (
            <li key={i} className={i === sel ? "active" : ""} onClick={() => setSel(i)}>
              {zz.name} <small>({zz.channels.length})</small>
            </li>
          ))}
        </ul>
      </aside>
      {z ? (
        <div className="detail">
          <label>{t("name")} <input value={z.name} onChange={(e) => setZone({ name: e.target.value })} /></label>
          <Btn danger icon={<Trash2 size={15} />} onClick={() => { edit((x) => ({ ...x, zones: x.zones.filter((_, j) => j !== sel) })); setSel(0); }}>{t("delete_zone")}</Btn>
          <div className="two-cols">
            <div>
              <h4>{t("in_zone")}</h4>
              <ol className="list">
                {z.channels.map((name, i) => (
                  <li key={i}>
                    {name}
                    <span className="ops">
                      <Btn icon={<ArrowUp size={13} />} onClick={() => setZone({ channels: move(z.channels, i, -1) })} />
                      <Btn icon={<ArrowDown size={13} />} onClick={() => setZone({ channels: move(z.channels, i, 1) })} />
                      <Btn danger icon={<X size={13} />} onClick={() => setZone({ channels: z.channels.filter((_, j) => j !== i) })} />
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h4>{t("available")}</h4>
              <ul className="list">
                {c.channels.filter((ch) => !z.channels.includes(ch.name)).map((ch) => (
                  <li key={ch.name} onClick={() => setZone({ channels: [...z.channels, ch.name] })}><span><Plus size={13} /> {ch.name}</span><small>{mhz(ch.rx_hz)}</small></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <p className="empty">{t("no_zones")}</p>
      )}
    </section>
  );
}

function Contacts({ c, edit, setStatus }: EditProps & { setStatus: (s: string) => void }) {
  const [q, setQ] = useState("");
  const [modal, setModal] = useState<null | "radioid" | "bm">(null);
  const set = (i: number, patch: Partial<Codeplug["contacts"][number]>) =>
    edit((x) => ({ ...x, contacts: x.contacts.map((k, j) => (j === i ? { ...k, ...patch } : k)) }));
  const addMany = (list: { name: string; dmr_id: number; call_type: CallType }[]) => {
    let added = 0;
    edit((x) => {
      const ids = new Set(x.contacts.map((k) => `${k.call_type}:${k.dmr_id}`));
      const names = x.contacts.map((k) => k.name);
      const fresh = [];
      for (const k of list) {
        if (ids.has(`${k.call_type}:${k.dmr_id}`)) continue;
        ids.add(`${k.call_type}:${k.dmr_id}`);
        let name = k.name.slice(0, 16) || String(k.dmr_id);
        if (names.includes(name)) name = `${name.slice(0, 10)} ${k.dmr_id}`.slice(0, 16);
        names.push(name);
        fresh.push({ ...k, name });
      }
      added = fresh.length;
      return { ...x, contacts: [...x.contacts, ...fresh] };
    });
    setTimeout(() => setStatus(t("contacts_added", added)), 0);
  };
  return (
    <section>
      <div className="row-actions">
        <Btn primary icon={<Plus size={16} />} onClick={() => edit((x) => ({ ...x, contacts: [...x.contacts, { name: uniqueName("TG", x.contacts.map((k) => k.name)), dmr_id: 1, call_type: "group" }] }))}>
          {t("contact")}
        </Btn>
        <Btn icon={<Globe size={16} />} onClick={() => setModal("radioid")} disabled={!inTauri}>RadioID</Btn>
        <Btn icon={<RadioTower size={16} />} onClick={() => setModal("bm")} disabled={!inTauri}>{t("bm_talkgroups")}</Btn>
        <label className="search">
          <Search size={15} />
          <input placeholder={t("filter_contacts")} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <table>
        <thead><tr><th>#</th><th>{t("name")}</th><th>{t("dmr_id")}</th><th>{t("type")}</th><th /></tr></thead>
        <tbody>
          {c.contacts.map((k, i) =>
            q && !k.name.toLowerCase().includes(q.toLowerCase()) && !String(k.dmr_id).includes(q) ? null : (
              <tr key={i}>
                <td>{i + 1}</td>
                <td><input className="name" value={k.name} onChange={(e) => edit((x) => renameContact(x, i, e.target.value))} /></td>
                <td><input type="number" value={k.dmr_id} onChange={(e) => set(i, { dmr_id: +e.target.value })} /></td>
                <td>
                  <select value={k.call_type} onChange={(e) => set(i, { call_type: e.target.value as CallType })}>
                    <option value="group">{t("group_call")}</option>
                    <option value="private">{t("private_call")}</option>
                    <option value="all">{t("all_call")}</option>
                  </select>
                </td>
                <td className="ops"><Btn danger icon={<Trash2 size={14} />} title={t("delete")} onClick={() => edit((x) => ({ ...x, contacts: x.contacts.filter((_, j) => j !== i) }))} /></td>
              </tr>
            ),
          )}
        </tbody>
      </table>
      {modal === "radioid" && <RadioIdModal onClose={() => setModal(null)} onAdd={addMany} />}
      {modal === "bm" && <BrandMeisterModal onClose={() => setModal(null)} onAdd={addMany} />}
    </section>
  );
}

function RadioIdModal({ onClose, onAdd }: { onClose: () => void; onAdd: (l: { name: string; dmr_id: number; call_type: CallType }[]) => void }) {
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState(t("rid_default_country"));
  const [state, setState] = useState("");
  const [results, setResults] = useState<DmrUser[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const go = async (f: () => Promise<DmrUser[]>, label: string) => {
    setBusy(label);
    setErr("");
    try {
      setResults(await f());
    } catch (e) {
      setErr(String(e));
    } finally {
      setBusy(null);
    }
  };
  const shown = results.filter((u) => !state || u.state.toLowerCase().includes(state.toLowerCase()) || u.city.toLowerCase().includes(state.toLowerCase()));
  return (
    <Modal title={t("rid_title")} icon={<Globe size={18} />} onClose={onClose}>
      <div className="modal-row">
        <input placeholder={t("rid_query")} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && query && go(() => api.radioidLookup(query), t("searching"))} />
        <Btn icon={<Search size={15} />} disabled={!query || !!busy} onClick={() => go(() => api.radioidLookup(query), t("searching"))}>{t("search")}</Btn>
      </div>
      <div className="modal-row">
        <input placeholder={t("rid_country")} value={country} onChange={(e) => setCountry(e.target.value)} />
        <Btn icon={<Download size={15} />} disabled={!country || !!busy} onClick={() => go(() => api.radioidCountry(country, (p) => setBusy(`${t("downloading")} ${Math.round(p * 100)}%`)), t("downloading"))}>{t("rid_download")}</Btn>
      </div>
      {busy && <p className="muted">{busy}</p>}
      {err && <p className="error-text">{err}</p>}
      {results.length > 0 && (
        <>
          <div className="modal-row">
            <input placeholder={t("rid_state")} value={state} onChange={(e) => setState(e.target.value)} />
            <span className="muted">{t("n_of_m", shown.length, results.length)}</span>
          </div>
          <div className="modal-list">
            <table>
              <thead><tr><th>{t("id")}</th><th>{t("callsign")}</th><th>{t("name")}</th><th>{t("city_state")}</th></tr></thead>
              <tbody>
                {shown.slice(0, 300).map((u) => (
                  <tr key={u.id}><td>{u.id}</td><td>{u.callsign}</td><td>{u.name}</td><td>{u.city} {u.state && `/ ${u.state}`}</td></tr>
                ))}
              </tbody>
            </table>
            {shown.length > 300 && <p className="muted">{t("showing_300", shown.length)}</p>}
          </div>
          <p className="note">{t("limit_note")}</p>
          <footer className="modal-foot">
            <Btn primary icon={<Plus size={15} />} onClick={() => { onAdd(shown.map((u) => ({ name: u.callsign || String(u.id), dmr_id: u.id, call_type: "private" }))); onClose(); }}>
              {t("add_private", shown.length)}
            </Btn>
          </footer>
        </>
      )}
    </Modal>
  );
}

function BrandMeisterModal({ onClose, onAdd }: { onClose: () => void; onAdd: (l: { name: string; dmr_id: number; call_type: CallType }[]) => void }) {
  const [prefix, setPrefix] = useState(t("bm_default_prefix"));
  const [tgs, setTgs] = useState<Talkgroup[]>([]);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const load = async () => {
    setBusy(true);
    setErr("");
    try {
      const r = await api.talkgroups(prefix);
      setTgs(r);
      setPicked(new Set(r.map((t) => t.id)));
    } catch (e) {
      setErr(String(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal title={t("bm_title")} icon={<RadioTower size={18} />} onClose={onClose}>
      <div className="modal-row">
        <input placeholder={t("bm_prefix")} value={prefix} onChange={(e) => setPrefix(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} />
        <Btn icon={<Search size={15} />} disabled={busy} onClick={load}>{busy ? t("searching") : t("search")}</Btn>
      </div>
      {err && <p className="error-text">{err}</p>}
      {tgs.length > 0 && (
        <>
          <div className="modal-list">
            {tgs.map((t) => (
              <label key={t.id} className="check-row">
                <input type="checkbox" checked={picked.has(t.id)} onChange={(e) => {
                  const n = new Set(picked);
                  if (e.target.checked) n.add(t.id); else n.delete(t.id);
                  setPicked(n);
                }} />
                <b>{t.id}</b> {t.name}
              </label>
            ))}
          </div>
          <footer className="modal-foot">
            <Btn primary icon={<Plus size={15} />} disabled={!picked.size} onClick={() => { onAdd(tgs.filter((t) => picked.has(t.id)).map((t) => ({ name: t.name, dmr_id: t.id, call_type: "group" }))); onClose(); }}>
              {t("add_tgs", picked.size)}
            </Btn>
          </footer>
        </>
      )}
    </Modal>
  );
}

function Groups({ c, edit }: EditProps) {
  return (
    <section>
      <div className="row-actions">
        <Btn primary icon={<Plus size={16} />} onClick={() => edit((x) => ({ ...x, rx_groups: [...x.rx_groups, { name: uniqueName(t("group"), x.rx_groups.map((g) => g.name)), contacts: [] }] }))}>
          {t("rx_group")}
        </Btn>
      </div>
      {c.rx_groups.map((g, i) => (
        <fieldset key={i}>
          <legend>
            <input value={g.name} onChange={(e) => edit((x) => renameRxGroup(x, i, e.target.value))} />
            <Btn danger icon={<Trash2 size={14} />} title={t("delete_group")} onClick={() => edit((x) => ({ ...x, rx_groups: x.rx_groups.filter((_, j) => j !== i) }))} />
            <small className="muted">{t("n_contacts", g.contacts.length)}</small>
          </legend>
          {c.contacts.filter((k) => k.call_type === "group").map((k) => (
            <label key={k.name} className="chip">
              <input
                type="checkbox"
                checked={g.contacts.includes(k.name)}
                onChange={(e) =>
                  edit((x) => ({
                    ...x,
                    rx_groups: x.rx_groups.map((gg, j) =>
                      j !== i ? gg : { ...gg, contacts: e.target.checked ? [...gg.contacts, k.name] : gg.contacts.filter((n) => n !== k.name) },
                    ),
                  }))
                }
              />
              {k.name}
            </label>
          ))}
        </fieldset>
      ))}
    </section>
  );
}

function SettingsTab({ c, edit, setStatus }: EditProps & { setStatus: (s: string) => void }) {
  const set = (patch: Partial<Codeplug["settings"]>) => edit((x) => ({ ...x, settings: { ...x.settings, ...patch } }));
  const s = c.settings;
  const [busy, setBusy] = useState(false);
  const lookup = async () => {
    setBusy(true);
    try {
      const r = await api.radioidLookup(s.radio_name);
      if (r.length) {
        set({ dmr_id: r[0].id });
        setStatus(`RadioID: ${r[0].callsign} = ${r[0].id} (${r[0].name})`);
      } else setStatus(t("no_id_found", s.radio_name));
    } catch (e) {
      setStatus(String(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="cards">
      <div className="card">
        <h3><Settings2 size={18} /> {t("identification")}</h3>
        <label>{t("radio_name")} <input value={s.radio_name} onChange={(e) => set({ radio_name: e.target.value })} /></label>
        <label>
          {t("your_dmr_id")}
          <span className="inline">
            <input type="number" value={s.dmr_id} onChange={(e) => set({ dmr_id: +e.target.value })} />
            <Btn icon={<Globe size={15} />} disabled={!inTauri || !s.radio_name || busy} onClick={lookup}>{busy ? t("searching") : t("lookup_radioid")}</Btn>
          </span>
        </label>
      </div>
      <div className="card">
        <h3><Info size={18} /> {t("boot_screen")}</h3>
        <label>{t("line", 1)} <input value={s.intro_line1} onChange={(e) => set({ intro_line1: e.target.value })} /></label>
        <label>{t("line", 2)} <input value={s.intro_line2} onChange={(e) => set({ intro_line2: e.target.value })} /></label>
      </div>
    </section>
  );
}

function RadioTab({ c, models, setStatus, onLoaded }: { c: Codeplug; models: RadioModel[]; setStatus: (s: string) => void; onLoaded: (r: RadioRead) => void }) {
  const [ports, setPorts] = useState<PortInfo[]>([]);
  const [port, setPort] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<RawImage | null>(null);
  const model = models.find((m) => m.id === c.radio_model);
  const canRead = model?.family === "Kydera";
  const refresh = () =>
    api.ports().then((p) => { setPorts(p); setPort(p[0]?.name ?? ""); }).catch((e) => setStatus(String(e)));
  useEffect(() => { if (inTauri) refresh(); }, []);
  const dump = async () => {
    setResult(null);
    setProgress(0);
    try {
      const r = await api.dumpRadio(c.radio_model!, port, setProgress);
      if (r) {
        setResult(r.image);
        onLoaded(r);
      }
    } catch (e) {
      setStatus(String(e));
    } finally {
      setProgress(null);
    }
  };
  return (
    <section className="form">
      <div className="card">
      <h3><Cable size={18} /> {t("prog_cable")}</h3>
      <label className="port-row">
        {t("port")}
        <span className="inline">
        <select value={port} onChange={(e) => setPort(e.target.value)}>
          {ports.map((p) => <option key={p.name} value={p.name}>{p.name} — {p.description}</option>)}
        </select>{" "}
        <Btn icon={<Redo2 size={15} />} onClick={refresh} disabled={!inTauri}>{t("refresh")}</Btn>
        </span>
      </label>
      <p>
        <Btn primary icon={<Download size={16} />} disabled={!c.radio_model || !port || progress !== null || !canRead} onClick={dump}
          title={!c.radio_model ? t("pick_radio") : !canRead ? t("cant_read") : ""}>
          {t("read_radio")}
        </Btn>{" "}
        <Btn icon={<Upload size={16} />} disabled title={t("in_dev")}>{t("write_radio")}</Btn>
        {progress !== null && <> <progress value={progress} max={1} /> {Math.round(progress * 100)}%</>}
      </p>
      <p className="note">
        {t("read_note")}
      </p>
      {result && (
        <div className="result">
          <b>{t("read_done", result.blocks, (result.blocks * 2).toLocaleString(), result.path)}</b>
          <br />{t("model")}: {result.info.model || "?"} · Firmware: {result.info.firmware || "?"} · {t("serial")}: {result.info.serial || "?"}
        </div>
      )}
      </div>
      {model?.status === "chirp_csv" && (
        <div className="card info">
          <h3><Radio size={18} /> {t("use_chirp", model.name)}</h3>
          <p>{t("chirp_help")}</p>
        </div>
      )}
      <h3>{t("compatible")}</h3>
      <table>
        <thead><tr><th>{t("model")}</th><th>{t("also_sold")}</th><th>{t("family")}</th><th>{t("channels")}</th><th>{t("support")}</th></tr></thead>
        <tbody>
          {models.map((m) => (
            <tr key={m.id}><td>{m.name}</td><td>{m.aliases.join(", ") || "—"}</td><td>{m.family}</td><td>{m.max_channels}</td><td><span className={`badge ${m.status}`}>{statusLabel(m.status)}</span></td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function About() {
  return (
    <section className="about">
      <Radio size={56} />
      <h1>h4ckCodePlug</h1>
      <p>{t("tagline")}</p>
      <p><strong>{t("built_by")}</strong></p>
      <div className="about-cards">
        <div className="card">
          <h3><Users size={18} /> GitHub</h3>
          <p className="muted">{t("contribute")}</p>
          <Btn icon={<GitBranch size={16} />} onClick={() => openLink(REPO_URL)}>{t("source")}</Btn>
        </div>
        <div className="card donate-card">
          <h3><Heart size={18} /> {t("donate")}</h3>
          <p className="muted">{t("donate_text")}</p>
          <Btn primary icon={<Heart size={16} />} onClick={() => openLink(DONATE_URL)}>{t("donate")}</Btn>
        </div>
      </div>
      <p className="muted">Copyright © 2026 Chris Cruz (h4ckd4d). {t("license")}</p>
      <p className="muted small">{t("thanks")}</p>
    </section>
  );
}

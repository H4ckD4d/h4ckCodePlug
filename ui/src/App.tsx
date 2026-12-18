// h4ckCodePlug — editor de codeplug multiplataforma para rádios DMR
// Copyright (C) 2026 Chris Cruz aka h4ckd4d
// SPDX-License-Identifier: GPL-3.0-or-later

import { useEffect, useState } from "react";
import { api, inTauri } from "./api";
import { useHistory } from "./history";
import { renameChannel, renameContact, renameRxGroup } from "./rename";
import type { CallType, Codeplug, Issue, PortInfo, RadioModel, RadioRead, RawImage, Tone } from "./types";
import { emptyCodeplug, newChannel } from "./types";

type Tab = "channels" | "zones" | "contacts" | "groups" | "settings" | "radio" | "about";
const TABS: [Tab, string][] = [
  ["channels", "Canais"],
  ["zones", "Zonas"],
  ["contacts", "Contatos"],
  ["groups", "Grupos RX"],
  ["settings", "Configurações"],
  ["radio", "Rádio"],
  ["about", "Sobre"],
];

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

export default function App() {
  const cp = useHistory<Codeplug>(emptyCodeplug());
  const [path, setPath] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState<Tab>("channels");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [status, setStatus] = useState("");
  const [models, setModels] = useState<RadioModel[]>([]);

  const edit = (f: (c: Codeplug) => Codeplug) => {
    cp.set(f);
    setDirty(true);
  };
  const c = cp.value;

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
      run("Novo", async () => {
        if (dirty && !confirm("Descartar as alterações não salvas?")) return;
        cp.reset(await api.newCodeplug());
        setPath(null);
        setDirty(false);
        return "Novo codeplug";
      }),
    abrir: () =>
      run("Abrir", async () => {
        const r = await api.open();
        if (!r) return;
        cp.reset(r.codeplug);
        const isBin = r.path.endsWith(".bin");
        setPath(isBin ? null : r.path);
        setDirty(isBin);
        return isBin ? `Leitura do rádio aberta: ${r.path} (use Salvar para gerar o .yaml)` : `Aberto: ${r.path}`;
      }),
    salvar: (as = false) =>
      run("Salvar", async () => {
        const p = await api.save(c, as ? null : path);
        if (!p) return;
        setPath(p);
        setDirty(false);
        return `Salvo: ${p}`;
      }),
    importCsv: () =>
      run("Importar CSV", async () => {
        const ch = await api.importCsv();
        if (!ch) return;
        edit((x) => ({ ...x, channels: ch }));
        return `${ch.length} canais importados`;
      }),
    exportCsv: () =>
      run("Exportar CSV", async () => ((await api.exportCsv(c)) ? "Canais exportados" : undefined)),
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

  return (
    <div className="app">
      <header className="toolbar">
        <strong className="brand">h4ckCodePlug</strong>
        <button onClick={actions.novo}>Novo</button>
        <button onClick={actions.abrir} disabled={!inTauri}>Abrir</button>
        <button onClick={() => actions.salvar()} disabled={!inTauri}>Salvar</button>
        <button onClick={() => actions.salvar(true)} disabled={!inTauri}>Salvar como</button>
        <span className="sep" />
        <button onClick={actions.importCsv} disabled={!inTauri}>Importar CSV</button>
        <button onClick={actions.exportCsv} disabled={!inTauri}>Exportar CSV</button>
        <span className="sep" />
        <button onClick={cp.undo} disabled={!cp.canUndo} title="Ctrl/⌘+Z">Desfazer</button>
        <button onClick={cp.redo} disabled={!cp.canRedo} title="Ctrl/⌘+Shift+Z">Refazer</button>
        <span className="grow" />
        <label>
          Rádio{" "}
          <select
            value={c.radio_model ?? ""}
            onChange={(e) => edit((x) => ({ ...x, radio_model: e.target.value || null }))}
          >
            <option value="">(genérico)</option>
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
                {m.aliases.length ? ` / ${m.aliases.join(" / ")}` : ""}
              </option>
            ))}
          </select>
        </label>
      </header>

      <nav className="tabs">
        {TABS.map(([id, label]) => (
          <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>

      <main className="content">
        {tab === "channels" && <Channels c={c} edit={edit} />}
        {tab === "zones" && <Zones c={c} edit={edit} />}
        {tab === "contacts" && <Contacts c={c} edit={edit} />}
        {tab === "groups" && <Groups c={c} edit={edit} />}
        {tab === "settings" && <SettingsTab c={c} edit={edit} />}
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
                `Rádio lido: ${read.codeplug.channels.length} canais, ${read.codeplug.zones.length} zonas, ${read.codeplug.contacts.length} contatos. Backup em ${read.image.path}`,
              );
            }}
          />
        )}
        {tab === "about" && <About />}
      </main>

      <footer className="status">
        <span>
          {path ?? "sem arquivo"}
          {dirty ? " •" : ""}
        </span>
        <span className="grow">{status}</span>
        <details className={errors ? "bad" : "good"}>
          <summary>
            {errors} erro(s), {issues.length - errors} aviso(s)
          </summary>
          <ul>
            {issues.map((i, n) => (
              <li key={n} className={i.severity}>
                <b>{i.location}</b>: {i.message}
              </li>
            ))}
          </ul>
        </details>
        <span className="credit">por Chris Cruz aka h4ckd4d</span>
      </footer>
    </div>
  );
}

type EditProps = { c: Codeplug; edit: (f: (c: Codeplug) => Codeplug) => void };

function Channels({ c, edit }: EditProps) {
  const set = (i: number, patch: Partial<Codeplug["channels"][number]>) =>
    edit((x) => ({ ...x, channels: x.channels.map((ch, j) => (j === i ? { ...ch, ...patch } : ch)) }));
  return (
    <section>
      <div className="row-actions">
        <button
          onClick={() =>
            edit((x) => ({
              ...x,
              channels: [...x.channels, { ...newChannel(0), name: uniqueName("Canal", x.channels.map((ch) => ch.name)) }],
            }))
          }
        >
          + Canal
        </button>
      </div>
      <table>
        <thead>
          <tr>
            <th>#</th><th>Nome</th><th>RX (MHz)</th><th>TX (MHz)</th><th>Modo</th><th>Potência</th>
            <th>CC</th><th>TS</th><th>Contato TX</th><th>Grupo RX</th><th>Banda</th><th>Tom RX</th><th>Tom TX</th><th>Scan</th><th>Só RX</th><th />
          </tr>
        </thead>
        <tbody>
          {c.channels.map((ch, i) => {
            const dig = ch.mode === "digital";
            return (
              <tr key={i}>
                <td>{i + 1}</td>
                <td><input className="name" value={ch.name} onChange={(e) => edit((x) => renameChannel(x, i, e.target.value))} /></td>
                <td><MhzInput value={ch.rx_hz} onChange={(v) => set(i, { rx_hz: v })} /></td>
                <td><MhzInput value={ch.tx_hz} onChange={(v) => set(i, { tx_hz: v })} /></td>
                <td>
                  <select value={ch.mode} onChange={(e) => set(i, { mode: e.target.value as "analog" | "digital" })}>
                    <option value="analog">Analógico</option>
                    <option value="digital">Digital</option>
                  </select>
                </td>
                <td>
                  <select value={ch.power} onChange={(e) => set(i, { power: e.target.value as "low" | "mid" | "high" })}>
                    <option value="low">Baixa</option>
                    <option value="mid">Média</option>
                    <option value="high">Alta</option>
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
                    <option value="narrow">12,5 kHz</option>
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
                  <button onClick={() => edit((x) => ({ ...x, channels: move(x.channels, i, -1) }))}>↑</button>
                  <button onClick={() => edit((x) => ({ ...x, channels: move(x.channels, i, 1) }))}>↓</button>
                  <button onClick={() => edit((x) => ({ ...x, channels: [...x.channels.slice(0, i + 1), { ...ch, name: uniqueName(ch.name, x.channels.map((k) => k.name)) }, ...x.channels.slice(i + 1)] }))}>⧉</button>
                  <button onClick={() => edit((x) => ({ ...x, channels: x.channels.filter((_, j) => j !== i) }))}>✕</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!c.channels.length && <p className="empty">Nenhum canal. Clique em "+ Canal" ou importe um CSV.</p>}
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
    <input className="narrow tone" disabled={disabled} placeholder="—" value={text} title="CTCSS (67.0) ou DCS (D023N)"
      onChange={(e) => setText(e.target.value)} onBlur={() => onChange(parseTone(text))} />
  );
}

/** Campo de MHz que só aplica o valor ao sair do campo, para não atrapalhar a digitação. */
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
        <button onClick={() => edit((x) => ({ ...x, zones: [...x.zones, { name: uniqueName("Zona", x.zones.map((k) => k.name)), channels: [] }] }))}>
          + Zona
        </button>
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
          <label>Nome <input value={z.name} onChange={(e) => setZone({ name: e.target.value })} /></label>
          <button onClick={() => { edit((x) => ({ ...x, zones: x.zones.filter((_, j) => j !== sel) })); setSel(0); }}>Excluir zona</button>
          <div className="two-cols">
            <div>
              <h4>Na zona</h4>
              <ol className="list">
                {z.channels.map((name, i) => (
                  <li key={i}>
                    {name}
                    <span className="ops">
                      <button onClick={() => setZone({ channels: move(z.channels, i, -1) })}>↑</button>
                      <button onClick={() => setZone({ channels: move(z.channels, i, 1) })}>↓</button>
                      <button onClick={() => setZone({ channels: z.channels.filter((_, j) => j !== i) })}>✕</button>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h4>Disponíveis</h4>
              <ul className="list">
                {c.channels.filter((ch) => !z.channels.includes(ch.name)).map((ch) => (
                  <li key={ch.name} onClick={() => setZone({ channels: [...z.channels, ch.name] })}>+ {ch.name}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <p className="empty">Crie uma zona para agrupar canais.</p>
      )}
    </section>
  );
}

function Contacts({ c, edit }: EditProps) {
  const set = (i: number, patch: Partial<Codeplug["contacts"][number]>) =>
    edit((x) => ({ ...x, contacts: x.contacts.map((k, j) => (j === i ? { ...k, ...patch } : k)) }));
  return (
    <section>
      <div className="row-actions">
        <button onClick={() => edit((x) => ({ ...x, contacts: [...x.contacts, { name: uniqueName("TG", x.contacts.map((k) => k.name)), dmr_id: 1, call_type: "group" }] }))}>
          + Contato
        </button>
      </div>
      <table>
        <thead><tr><th>#</th><th>Nome</th><th>ID DMR</th><th>Tipo</th><th /></tr></thead>
        <tbody>
          {c.contacts.map((k, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td><input value={k.name} onChange={(e) => edit((x) => renameContact(x, i, e.target.value))} /></td>
              <td><input type="number" value={k.dmr_id} onChange={(e) => set(i, { dmr_id: +e.target.value })} /></td>
              <td>
                <select value={k.call_type} onChange={(e) => set(i, { call_type: e.target.value as CallType })}>
                  <option value="group">Grupo</option>
                  <option value="private">Privado</option>
                  <option value="all">Todos</option>
                </select>
              </td>
              <td className="ops"><button onClick={() => edit((x) => ({ ...x, contacts: x.contacts.filter((_, j) => j !== i) }))}>✕</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Groups({ c, edit }: EditProps) {
  return (
    <section>
      <div className="row-actions">
        <button onClick={() => edit((x) => ({ ...x, rx_groups: [...x.rx_groups, { name: uniqueName("Grupo", x.rx_groups.map((g) => g.name)), contacts: [] }] }))}>
          + Grupo RX
        </button>
      </div>
      {c.rx_groups.map((g, i) => (
        <fieldset key={i}>
          <legend>
            <input value={g.name} onChange={(e) => edit((x) => renameRxGroup(x, i, e.target.value))} />
            <button onClick={() => edit((x) => ({ ...x, rx_groups: x.rx_groups.filter((_, j) => j !== i) }))}>✕</button>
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

function SettingsTab({ c, edit }: EditProps) {
  const set = (patch: Partial<Codeplug["settings"]>) => edit((x) => ({ ...x, settings: { ...x.settings, ...patch } }));
  const s = c.settings;
  return (
    <section className="form">
      <label>Nome do rádio <input value={s.radio_name} onChange={(e) => set({ radio_name: e.target.value })} /></label>
      <label>Seu ID DMR <input type="number" value={s.dmr_id} onChange={(e) => set({ dmr_id: +e.target.value })} /></label>
      <label>Tela inicial, linha 1 <input value={s.intro_line1} onChange={(e) => set({ intro_line1: e.target.value })} /></label>
      <label>Tela inicial, linha 2 <input value={s.intro_line2} onChange={(e) => set({ intro_line2: e.target.value })} /></label>
    </section>
  );
}

function RadioTab({ c, models, setStatus, onLoaded }: { c: Codeplug; models: RadioModel[]; setStatus: (s: string) => void; onLoaded: (r: RadioRead) => void }) {
  const [ports, setPorts] = useState<PortInfo[]>([]);
  const [port, setPort] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<RawImage | null>(null);
  const refresh = () =>
    api.ports().then((p) => { setPorts(p); setPort(p[0]?.name ?? ""); }).catch((e) => setStatus(String(e)));
  useEffect(() => { if (inTauri) refresh(); }, []);
  const statusLabel = { planned: "planejado", in_progress: "em desenvolvimento", supported: "suportado" };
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
      <h3>Cabo de programação</h3>
      <label>
        Porta{" "}
        <select value={port} onChange={(e) => setPort(e.target.value)}>
          {ports.map((p) => <option key={p.name} value={p.name}>{p.name} — {p.description}</option>)}
        </select>{" "}
        <button onClick={refresh} disabled={!inTauri}>Atualizar</button>
      </label>
      <p>
        <button disabled={!c.radio_model || !port || progress !== null} onClick={dump}
          title={!c.radio_model ? "Escolha o rádio no topo da janela" : ""}>
          Ler do rádio
        </button>{" "}
        <button disabled title="Disponível quando a decodificação do rádio estiver pronta">Gravar no rádio</button>
        {progress !== null && <> <progress value={progress} max={1} /> {Math.round(progress * 100)}%</>}
      </p>
      <p className="note">
        A leitura não altera nada no rádio. O app salva um backup .bin e abre canais, zonas e contatos para edição.
        Deixe o rádio ligado, num canal normal (fora do menu), com o cabo bem encaixado.
      </p>
      {result && (
        <div className="result">
          <b>Leitura concluída</b>: {result.blocks} blocos ({(result.blocks * 2).toLocaleString()} KB) salvos em {result.path}
          <br />Modelo: {result.info.model || "?"} · Firmware: {result.info.firmware || "?"} · Série: {result.info.serial || "?"}
        </div>
      )}
      <h3>Rádios</h3>
      <table>
        <thead><tr><th>Modelo</th><th>Também vendido como</th><th>Família</th><th>Suporte</th></tr></thead>
        <tbody>
          {models.map((m) => (
            <tr key={m.id}><td>{m.name}</td><td>{m.aliases.join(", ") || "—"}</td><td>{m.family}</td><td>{statusLabel[m.status]}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function About() {
  return (
    <section className="about">
      <h1>h4ckCodePlug</h1>
      <p>Editor de codeplug multiplataforma para rádios DMR.</p>
      <p><strong>Criado por Chris Cruz aka h4ckd4d</strong></p>
      <p>Copyright © 2026 Chris Cruz aka h4ckd4d. Software livre sob a licença GNU GPL-3.0 ou posterior.</p>
      <p>Código-fonte: github.com/H4ckD4d/h4ckCodePlug</p>
    </section>
  );
}

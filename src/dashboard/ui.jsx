// Dashboard components (03 Main Components), built from design tokens only.
import { useEffect, useRef, useState } from "react";
import { Icon, Logo } from "../shared/Icon.jsx";

export { Icon, Logo };
const TONE_ICON = { success: "check-circle", warning: "warning", error: "x-circle", info: "info", pending: "hourglass-medium", neutral: "minus-circle", draft: "minus-circle" };
const T = (t) => (t || "neutral").toLowerCase();

export function Badge({ tone, icon, children }) {
  const ic = icon === false ? null : icon || TONE_ICON[T(tone)];
  return <span className={`badge tone-${T(tone)} ${ic ? "" : "noicon"}`}>{ic && <Icon name={ic} size={14} />}{children}</span>;
}

export function Button({ kind = "primary", icon, disabled, onClick, children, sm, block, title }) {
  return (
    <button type="button" title={title} className={`btn ${kind} ${sm ? "sm" : ""} ${block ? "block" : ""}`} disabled={disabled} onClick={onClick}>
      {icon && <Icon name={icon} size={20} />}{children}
    </button>
  );
}
export function IconBtn({ icon, label, onClick }) {
  return <button type="button" className="btn icon" aria-label={label} title={label} onClick={onClick}><Icon name={icon} size={20} /></button>;
}
export function A({ children, onClick, icon }) { return <button type="button" className="link" onClick={onClick}>{icon && <Icon name={icon} size={16} />}{children}</button>; }

export function Avatar({ initials, size = 40 }) {
  return <span className="av" style={{ width: size, height: size, fontSize: size < 36 ? 12 : 14 }} aria-hidden="true">{initials}</span>;
}

// Sync bar: Sync Status Indicator on the left, last-sync time and the sync action on the right.
export function SyncBar({ state = "synced", text, right, action, onAction }) {
  const map = { synced: ["success", "cloud-check"], offline: ["warning", "cloud-slash"], waiting: ["warning", "hourglass-medium"], syncing: ["info", "cloud-arrow-up"], attention: ["error", "warning-circle"], partial: ["pending", "hourglass-medium"] };
  const [tone, icon] = map[state];
  return (
    <div className="syncbar">
      <span className={`syncpill tone-${tone} ${state === "syncing" ? "syncing" : ""}`} role="status"><Icon name={icon} size={20} />{text}</span>
      <span className="r">{right}{action && <Button kind="secondary" sm disabled={action.disabled} onClick={onAction}>{action.label || action}</Button>}</span>
    </div>
  );
}

export function Stepper({ steps, at }) {
  // at: index of the step in progress; steps before are done; at >= steps.length = all done
  return (
    <div className="stepper" role="list">
      {steps.map((s, i) => (
        <div key={s} role="listitem" className={`step ${i < at ? "done" : i === at ? "now" : ""}`} aria-current={i === at ? "step" : undefined}>
          <span className="c">{i < at ? <Icon name="check" size={16} /> : i + 1}</span>{s}
        </div>
      ))}
    </div>
  );
}

export function Kpi({ label, value, delta, tone = "neutral", trend, sub }) {
  const cls = { good: "good", warning: "warn", alert: "bad", neutral: "" }[tone] || "";
  return (
    <div className="tile">
      <span className="lab">{label}</span>
      <span className="val num">{value}</span>
      <span className="sub">
        {delta && <span className={`delta ${cls}`}>{trend && <Icon name={trend === "up" ? "trend-up" : trend === "down" ? "trend-down" : "minus"} size={14} />}{delta}</span>}
        {sub}
      </span>
    </div>
  );
}

export function StatCard({ title, big, delta, deltaTone, deltaSub, rows = [], link, onLink, tone }) {
  return (
    <div className="card tight statcard">
      <span className="t-body-sb2">{title}</span>
      {big && <span className="big num">{big}</span>}
      {delta && <span className="sub" style={{ display: "flex", gap: 8, alignItems: "center", font: "400 12px/16px var(--font-body)", color: "var(--text-secondary)" }}>
        <span className={`delta ${deltaTone || ""}`}><Icon name={deltaTone === "good" ? "trend-down" : deltaTone === "bad" ? "trend-up" : "trend-down"} size={14} />{delta}</span>{deltaSub}</span>}
      <div>{rows.map(([k, v]) => <div className="srow" key={k}><span>{k}</span><span>{v}</span></div>)}</div>
      {link && <A icon={null} onClick={onLink}>{link} <Icon name="caret-right" size={14} /></A>}
    </div>
  );
}

export function Tabs({ items, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {items.map(([id, label, n]) => (
        <button key={id} role="tab" aria-selected={value === id} className={`tab ${value === id ? "on" : ""}`} onClick={() => onChange && onChange(id)}>
          {label}{n !== undefined && <span className="n">{n}</span>}
        </button>
      ))}
    </div>
  );
}

export function Toolbar({ search, onSearch, placeholder, chips = [] }) {
  return (
    <div className="toolbar">
      <label className="search"><Icon name="magnifying-glass" size={18} />
        <input value={search} placeholder={placeholder} aria-label={placeholder} onChange={(e) => onSearch && onSearch(e.target.value)} readOnly={!onSearch} />
        {search && onSearch && <button aria-label="Clear" onClick={() => onSearch("")}><Icon name="x" size={16} /></button>}
      </label>
      <span className="sp" />
      {chips.map((c) => <button key={c.label || c} className={`fchip ${c.on ? "on" : ""}`}>{c.on && <Icon name="check" size={14} />}{c.label || c}<Icon name="caret-down" size={14} /></button>)}
    </div>
  );
}

export function TFoot({ text, pages, page = 1, rpp = true, onPage }) {
  return (
    <div className="tfoot">
      <span>{text}</span><span className="sp" />
      {rpp && <span className="rpp">Rows per page <span className="sel">10 <Icon name="caret-down" size={14} /></span></span>}
      {pages && (
        <span className="pager">
          <button aria-label="Previous page" disabled={page === 1} onClick={() => onPage && onPage(page - 1)}><Icon name="caret-left" size={16} /></button>
          {pages.map((p, i) => p === "…" ? <span key={i} style={{ padding: "0 4px" }}>…</span> :
            <button key={i} className={p === page ? "on" : ""} aria-current={p === page ? "page" : undefined} onClick={() => onPage && onPage(p)}>{p}</button>)}
          <button aria-label="Next page" onClick={() => onPage && onPage(page + 1)}><Icon name="caret-right" size={16} /></button>
        </span>
      )}
    </div>
  );
}

// cols: [{ key, label, r (right), sort, w }]; rows: arrays of cells (strings or nodes)
export function Table({ cols, rows, onRow, sorted }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="tbl">
        <thead><tr>{cols.map((c, i) => (
          <th key={i} className={`${c.r ? "r" : ""} ${sorted === i ? "sorted" : ""}`} style={{ width: c.w }}>
            <span className="sort">{c.sort === "down" && <Icon name="caret-down" size={12} />}{c.sort === "both" && <Icon name="arrows-down-up" size={12} />}{c.label}</span>
          </th>))}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={onRow ? "click" : ""} onClick={onRow ? () => onRow(i) : undefined} style={{ animation: `page-in 260ms ${Math.min(i, 10) * 18}ms ease-out both` }}>
              {r.map((c, j) => <td key={j} className={`${cols[j] && cols[j].r ? "r num" : ""} ${sorted === j ? "sorted" : ""}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export const Two = ({ a, b, mono }) => <span className="two"><b className={mono ? "mono" : ""}>{a}</b>{b && <span>{b}</span>}</span>;
export const RowActs = ({ ctx, edit = true }) => (
  <span className="acts" onClick={(e) => e.stopPropagation()}>
    {edit && <IconBtn icon="pencil-simple" label="Edit" onClick={() => ctx.toast("Editing a row isn’t drawn yet")} />}
    <IconBtn icon="dots-three-vertical" label="More" onClick={() => ctx.toast("Row menu isn’t drawn yet")} />
  </span>
);
export const Chev = ({ onClick }) => <span className="acts"><IconBtn icon="caret-right" label="Open" onClick={onClick} /></span>;

export function Field({ label, value, onChange, placeholder, helper, error, unit, short, ro, type, trailIcon, select, inputMode, right, autoFocus, id }) {
  const fid = id || (label ? "f-" + label.replace(/\W+/g, "-").toLowerCase() : undefined);
  return (
    <div className={`field ${error ? "error" : ""} ${short ? "short" : ""} ${ro ? "ro" : ""}`}>
      {label && <label htmlFor={fid}>{label}{right}</label>}
      <div className="box">
        <input id={fid} value={value} placeholder={placeholder} type={type || "text"} inputMode={inputMode} autoFocus={autoFocus} readOnly={ro || !onChange}
          aria-invalid={!!error} onChange={(e) => onChange && onChange(e.target.value)} />
        {unit && <span className="unit">{unit}</span>}
        {(trailIcon || select) && <span className="trail"><Icon name={trailIcon || "caret-down"} size={18} /></span>}
      </div>
      {(error || helper) && <span className="msg">{error && <Icon name="warning-circle" size={16} />}{error || helper}</span>}
    </div>
  );
}

export function Check({ on, onClick, children, help }) {
  return (
    <button type="button" className={`cb ${on ? "on" : ""}`} role="checkbox" aria-checked={!!on} onClick={onClick}>
      <span className="box">{on && <Icon name="check" size={14} />}</span>
      <span>{children}{help && <span className="h">{help}</span>}</span>
    </button>
  );
}
export function Radio({ on, onClick, children, help }) {
  return (
    <button type="button" className="ropt" role="radio" aria-checked={!!on} onClick={onClick}>
      <span className={`radio ${on ? "on" : ""}`} /><span>{children}{help && <span className="h">{help}</span>}</span>
    </button>
  );
}
export function Seg({ options, value, onChange }) {
  return <span className="seg" role="radiogroup">{options.map((o) => <button key={o} role="radio" aria-checked={value === o} className={value === o ? "on" : ""} onClick={() => onChange(o)}>{value === o && <Icon name="check" size={16} />}{o}</button>)}</span>;
}

export function CodeCells({ label, length = 6, value = "", state, helper, error, onChange, onComplete, autoFocus }) {
  const ref = useRef(null);
  const [sh, setSh] = useState(false);
  useEffect(() => { if (error) { setSh(true); const t = setTimeout(() => setSh(false), 420); return () => clearTimeout(t); } }, [error]);
  useEffect(() => { if (autoFocus && ref.current) ref.current.focus({ preventScroll: true }); }, [autoFocus]);
  const dis = state === "disabled";
  return (
    <div className="field">
      <span className="lab">{label}</span>
      <div className={`cells ${error ? "err" : ""} ${dis ? "dis" : ""} ${sh ? "shake" : ""}`} onClick={() => ref.current && ref.current.focus()}>
        {Array.from({ length }, (_, i) => <div key={i} className={`cell ${!dis && !error && onChange && i === Math.min(value.length, length - 1) && value.length < length ? "focus" : ""}`}>{value[i] || ""}</div>)}
        {onChange && !dis && <input ref={ref} inputMode="numeric" autoComplete="one-time-code" aria-label={label} value={value} maxLength={length}
          onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, length); onChange(v); if (v.length === length && onComplete) setTimeout(() => onComplete(v), 200); }} />}
      </div>
      {(error || helper) && <span className="msg" style={error ? { color: "var(--status-error-text)" } : undefined}>{error && <Icon name="warning-circle" size={16} />}{error || helper}</span>}
    </div>
  );
}

export function AlertBox({ tone = "info", title, children, action, onAction, onClose, icon }) {
  const ic = icon || (tone === "error" ? "warning-circle" : tone === "warning" ? "warning" : tone === "success" ? "check-circle" : "info");
  return (
    <div className={`alert tone-${tone}`} role="alert">
      <Icon name={ic} size={20} className="ic" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="t">{title}</div>{children && <div className="b">{children}</div>}
        {action && <button className="act" onClick={onAction}>{action}</button>}
      </div>
      {onClose && <button className="x" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button>}
    </div>
  );
}

export function QRow({ test, desc, value, result }) {
  return (
    <div className="qrow"><Icon name="flask" size={22} className="ic" />
      <div className="m"><b>{test}</b><span>{desc}</span></div>
      <span className="v">{value}</span>
      <Badge tone={result === "Fail" ? "error" : "success"}>{result}</Badge>
    </div>
  );
}

export function Sms({ meta, text, n }) {
  return <div className="sms"><span className="meta"><Icon name="chat-text" size={16} />{meta}</span><div className="bubble">{text}</div><span className="n">{n}</span></div>;
}

export function Empty({ icon, title, children, action, onAction }) {
  return (
    <div className="empty">
      <span className="icon-chip" style={{ width: 56, height: 56, background: "var(--surface-high)", color: "var(--icon-default)" }}><Icon name={icon} size={28} /></span>
      <span className="t">{title}</span><span className="s">{children}</span>
      {action && <Button kind="secondary" sm onClick={onAction}>{action}</Button>}
    </div>
  );
}

export function PBar({ label, pct, meta, state, ok }) {
  const ind = state === "ind";
  return (
    <div className={`pbar ${state === "ok" ? "ok" : state === "err" ? "err" : ""} ${ind ? "ind" : ""}`}>
      <div className="h"><span>{label}</span><span>{ind ? "Working…" : `${pct}%`}</span></div>
      <div className="tr"><div className="fl" style={{ width: `${pct}%` }} /></div>
      <div className="m">{state === "ok" && <Icon name="check-circle" size={14} style={{ color: "var(--status-success-icon)" }} />}{state === "err" && <Icon name="x-circle" size={14} style={{ color: "var(--status-error-icon)" }} />}{meta}</div>
    </div>
  );
}

export const Skel = ({ h = 16, w = "100%", r }) => <div className="skel" style={{ height: h, width: w, borderRadius: r }} />;
export function SkelTable({ rows = 8 }) {
  return <div className="stack8">{Array.from({ length: rows }, (_, i) => <Skel key={i} h={44} r={8} />)}</div>;
}

export function ChartCard({ title, sub, takeaway, foot, children, ctx, flag = true }) {
  return (
    <div className="card chart">
      <div className="head"><div><div className="t">{title}</div><div className="s">{sub}</div></div>
        <A onClick={() => ctx && ctx.toast("The table view of this chart isn’t drawn yet")}>View table</A></div>
      {takeaway && <div className="takeaway"><Icon name={flag ? "warning" : "trend-up"} size={20} />{takeaway}</div>}
      {children}
      <div className="foot"><Icon name="cloud-check" size={16} />{foot}</div>
    </div>
  );
}

export const Line = ({ k, v, total }) => <div className={`line ${total ? "total" : ""}`}><span>{k}</span><span>{v}</span></div>;
export const DLine = ({ k, v, compact }) => <div className={`dline ${compact ? "compact" : ""}`}><span>{k}</span><span>{v}</span></div>;
export const SlipL = ({ k, d, a, total }) => <div className={`slipl ${total ? "total" : ""}`}><span>{k}</span>{d && <span className="d">{d}</span>}<span className="a">{a}</span></div>;

// Pay Slip Breakdown
export function Breakdown({ title, sub, status, rows, note }) {
  return (
    <div className="card" style={{ gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div><div className="h6">{title}</div><div className="muted t-body-r3">{sub}</div></div>
        <Badge tone={status[0]}>{status[1]}</Badge>
      </div>
      {rows.map((r, i) => r === "-" ? <hr key={i} style={{ border: 0, borderTop: "1px solid var(--border-default)", margin: "4px 0" }} /> : <Line key={i} k={r[0]} v={r[1]} total={r[2]} />)}
      {note && <div className="muted t-body-r3">{note}</div>}
    </div>
  );
}

// Android components for the Maziwa Bora field app, matching the 03 Main Components library.
import { useEffect, useRef, useState } from "react";
import { Icon, Logo } from "../shared/Icon.jsx";

export { Icon };
export const haptic = (ms = 10) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

const TONE_ICON = { success: "check-circle", warning: "warning", error: "x-circle", info: "info", pending: "hourglass-medium", neutral: "minus-circle" };

export function Badge({ tone = "neutral", icon, children }) {
  const ic = icon === false ? null : icon || TONE_ICON[tone];
  return (
    <span className={`badge tone-${tone} ${ic ? "" : "noicon"}`}>
      {ic && <Icon name={ic} size={14} />}
      {children}
    </span>
  );
}

export function Sync({ state = "synced", children, onClick }) {
  const icon = state === "offline" ? "cloud-slash" : state === "syncing" ? "arrows-clockwise" : "cloud-check";
  const El = onClick ? "button" : "div";
  return (
    <El className={`sync ${state}`} onClick={onClick} role={onClick ? undefined : "status"}>
      <Icon name={icon} size={20} />
      <span>{children}</span>
    </El>
  );
}

export function Seg({ options, value, onChange }) {
  return (
    <div className="seg" role="radiogroup">
      {options.map((o) => (
        <button key={o} role="radio" aria-checked={value === o} className={value === o ? "on" : ""} onClick={() => { haptic(6); onChange && onChange(o); }}>
          {value === o && <Icon name="check" size={18} />}
          {o}
        </button>
      ))}
    </div>
  );
}

export function Sec({ children }) { return <div className="sec">{children}</div>; }
export function P({ children, muted, style }) { return <p className={`p ${muted ? "muted" : ""}`} style={{ margin: 0, ...style }}>{children}</p>; }

export function Button({ kind = "primary", disabled, icon, onClick, children, hug, type }) {
  return (
    <button type={type || "button"} className={`btn ${kind} ${hug ? "hug" : ""}`} disabled={disabled} onClick={(e) => { if (kind === "primary" || kind === "danger") haptic(12); onClick && onClick(e); }}>
      {icon && <Icon name={icon} size={20} />}
      {children}
    </button>
  );
}

export function Link({ children, onClick }) { return <button className="link" onClick={onClick}>{children}</button>; }

export function Fab({ icon, label, onClick, lift = 0 }) {
  return (
    <button className="fab" style={{ bottom: 16 + lift }} onClick={() => { haptic(14); onClick && onClick(); }}>
      <Icon name={icon} size={24} />
      {label}
    </button>
  );
}

export function Chip({ on, icon, assist, onClick, children }) {
  return (
    <button className={`chip ${on ? "on" : ""} ${assist ? "assist" : ""}`} aria-pressed={assist ? undefined : !!on} onClick={() => { haptic(6); onClick && onClick(); }}>
      {on && !assist && <Icon name="check" size={18} />}
      {assist && icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  );
}
export function Chips({ children, scroll }) { return <div className={`chips ${scroll ? "scroll" : ""}`}>{children}</div>; }

export function Card({ children, className = "", style }) { return <div className={`card ${className}`} style={style}>{children}</div>; }

export function Facts({ rows }) {
  return rows.map(([k, v]) => (
    <div className="fact" key={k}><span>{k}</span><span>{v}</span></div>
  ));
}

export function Avatar({ initials, size }) { return <div className={`avatar ${size || ""}`} aria-hidden="true">{initials}</div>; }

export function Who({ initials, title, sub, size }) {
  return (
    <div className="who">
      <Avatar initials={initials} size={size} />
      <div><div className="t">{title}</div><div className="s">{sub}</div></div>
    </div>
  );
}

export function Alert({ tone = "info", title, children, action, onAction, closable, icon }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  const ic = icon || (tone === "error" ? "warning-circle" : tone === "warning" ? "warning" : tone === "success" ? "check-circle" : "info");
  return (
    <div className={`alert tone-${tone}`} role="alert">
      <Icon name={ic} size={24} className="ic" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="t">{title}</div>
        {children && <div className="b">{children}</div>}
        {action && <button className="act" onClick={onAction}>{action}</button>}
      </div>
      {closable && <button className="icon-btn x" aria-label="Close" onClick={() => setOpen(false)}><Icon name="x" size={20} /></button>}
    </div>
  );
}

export function Stop({ state = "next", num, title, sub, badge, onClick }) {
  return (
    <button className={`stop ${state}`} onClick={onClick}>
      <span className="num">{state === "done" ? <Icon name="check" size={18} /> : num}</span>
      <span className="txt"><div className="t">{title}</div><div className="s">{sub}</div></span>
      {badge && <Badge tone={badge[0]} icon={badge[2]}>{badge[1]}</Badge>}
    </button>
  );
}
// Common badges for route stops (Figma: Status Badge, Style Filled)
export const B = {
  done: ["success", "Done", "check-circle"],
  now: ["info", "Now", "info"],
  next: ["neutral", "Next", "minus-circle"],
  rejected: ["error", "Rejected", "x-circle"],
  skipped: ["warning", "Skipped", "warning"],
  queued: ["warning", "Queued", "warning"],
};

export function RouteProgress({ value, heading, right, stats }) {
  return (
    <Card className="progress">
      <div className="head"><span className="t-a-title-m-e">{heading}</span><span className="t-a-body-s muted">{right}</span></div>
      <div className="track"><div className="fill" style={{ width: `${value}%` }} /></div>
      <div className="stats">{stats.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
    </Card>
  );
}

export function TextField({ label, value, onChange, helper, error, unit, placeholder, inputMode, short, autoFocus, focus, leadIcon, type }) {
  return (
    <div className={`field ${error ? "error" : ""} ${short ? "short" : ""} ${focus ? "focus" : ""}`}>
      {label && <label>{label}</label>}
      <div className="box">
        {leadIcon && <span className="lead"><Icon name={leadIcon} size={20} /></span>}
        <input value={value} placeholder={placeholder} inputMode={inputMode} type={type || "text"} autoFocus={autoFocus} aria-label={label || placeholder}
          aria-invalid={!!error} onChange={(e) => onChange && onChange(e.target.value)} readOnly={!onChange} />
        {unit && <span className="unit">{unit}</span>}
      </div>
      {(error || helper) && <div className="msg">{error && <Icon name="warning-circle" size={16} />}<span>{error || helper}</span></div>}
    </div>
  );
}

export function CodeInput({ label, length = 6, value = "", masked, state, helper, error, onChange, onComplete, autoFocus, disabled }) {
  const ref = useRef(null);
  const [shake, setShake] = useState(false);
  useEffect(() => { if (error) { setShake(true); const t = setTimeout(() => setShake(false), 450); return () => clearTimeout(t); } }, [error]);
  useEffect(() => { if (autoFocus && ref.current && !matchMedia("(pointer: coarse)").matches) ref.current.focus({ preventScroll: true }); }, [autoFocus]);
  const cells = Array.from({ length }, (_, i) => value[i]);
  const focusIdx = disabled || error ? -1 : Math.min(value.length, length - 1);
  const editable = !!onChange && !disabled;
  return (
    <div className={`field code ${error ? "error" : ""} ${disabled ? "disabled" : ""}`}>
      <span className="lab">{label}</span>
      <div className={`cells ${shake ? "shake" : ""}`} onClick={() => ref.current && ref.current.focus()}>
        {cells.map((c, i) => (
          <div key={i} className={`cell ${editable && i === focusIdx && value.length < length ? "focus" : ""}`}>{c ? (masked ? "•" : c) : ""}</div>
        ))}
        {editable && (
          <input ref={ref} className="hidden-input" inputMode="numeric" autoComplete="one-time-code" aria-label={label} value={value} maxLength={length}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "").slice(0, length);
              onChange(v); haptic(5);
              if (v.length === length && onComplete) setTimeout(() => onComplete(v), 180);
            }} />
        )}
      </div>
      {(error || helper) && <div className="msg">{error && <Icon name="warning-circle" size={16} />}<span>{error || helper}</span></div>}
    </div>
  );
}

export function TestRow({ icon, title, sub, result, onClick }) {
  const map = { pass: ["success", "Pass"], fail: ["error", "Fail"], pending: ["pending", "Waiting"], notrun: ["neutral", "Not run"] };
  const [tone, label] = map[result];
  const El = onClick ? "button" : "div";
  return (
    <El className="test" onClick={onClick}>
      <Icon name={icon} size={24} className="ic" />
      <div className="mid"><div className="t">{title}</div><div className="s">{sub}</div></div>
      <Badge tone={tone}>{label}</Badge>
    </El>
  );
}

export function ListItem({ icon, avatar, badge, title, sub, meta, chevron, onClick }) {
  const El = onClick ? "button" : "div";
  return (
    <El className="li" onClick={onClick}>
      {icon && <span className="lead"><Icon name={icon} size={24} /></span>}
      {avatar && <Avatar initials={avatar} />}
      <span className="mid">
        {badge && <Badge tone={badge[0]} icon={badge[2]}>{badge[1]}</Badge>}
        <span className="t">{title}</span>
        {sub && <span className="s">{sub}</span>}
      </span>
      {meta && <span className="meta">{meta}</span>}
      {chevron && <Icon name="caret-right" size={20} className="chev" />}
    </El>
  );
}

export function Hero({ icon = "check-circle", tone, title, children }) {
  return (
    <div className="hero">
      <div className={`icon-chip pop ${tone || ""}`} style={{ width: 64, height: 64 }}><Icon name={icon} size={32} /></div>
      <div className="h">{title}</div>
      <P muted>{children}</P>
    </div>
  );
}

export function Choice({ icon, title, sub, on, onClick }) {
  return (
    <button className={`choice ${on ? "on" : ""}`} role="radio" aria-checked={on} onClick={() => { haptic(6); onClick(); }}>
      <div className="top">
        <div className="icon-chip" style={{ width: 40, height: 40, background: on ? "var(--surface-default)" : undefined }}><Icon name={icon} size={20} /></div>
        <span className={`radio-dot ${on ? "on" : ""}`} />
      </div>
      <div className="t">{title}</div>
      <div className="s">{sub}</div>
    </button>
  );
}

export function RadioGroup({ label, options, value, onChange, help }) {
  return (
    <div className="rg" role="radiogroup" aria-label={label}>
      <div className="lab">{label}</div>
      {options.map((o, i) => (
        <button key={o.label} className="opt" role="radio" aria-checked={value === i} onClick={() => { haptic(6); onChange(i); }}>
          <span className={`radio-dot ${value === i ? "on" : ""}`} />
          <span><div className="t">{o.label}</div>{o.helper && <div className="s">{o.helper}</div>}</span>
        </button>
      ))}
      {help && <div className="help">{help}</div>}
    </div>
  );
}

export function Checkbox({ on, onClick, children }) {
  return (
    <button className={`cb ${on ? "on" : ""}`} role="checkbox" aria-checked={on} onClick={() => { haptic(8); onClick(); }}>
      <span className="box">{on && <Icon name="check" size={14} />}</span>
      {children}
    </button>
  );
}

export function Sms({ rejection, text, meta }) {
  return (
    <div className="sms stack-4">
      <div className="h"><Icon name="chat-text" size={16} />SMS to farmer</div>
      <div className={`bubble ${rejection ? "rej" : ""}`}>{text}</div>
      <div className="m">{meta}</div>
    </div>
  );
}

export function Empty({ icon, title, children }) {
  return (
    <div className="empty">
      <div className="icon-chip neutral" style={{ width: 48, height: 48 }}><Icon name={icon} size={24} /></div>
      <div className="t">{title}</div>
      <div className="s">{children}</div>
    </div>
  );
}

export function Skeleton() {
  return (
    <div className="skel" aria-hidden="true">
      <i style={{ width: 32, height: 32, borderRadius: 16 }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
        <i style={{ width: "70%", height: 12 }} /><i style={{ width: "45%", height: 10 }} />
      </div>
      <i style={{ width: 48, height: 20, borderRadius: 10 }} />
    </div>
  );
}

export function BrandCard() {
  return (
    <div className="brand">
      <span className="decor" style={{ left: 212, top: -96, width: 200, height: 200 }} />
      <span className="decor" style={{ left: 256, top: -52, width: 112, height: 112 }} />
      <Logo />
      <div className="msg">
        <div className="ov">Maziwa Bora Cooperative · Nyandarua</div>
        <div className="t-h3" style={{ marginTop: 8 }}>Every litre tested. Every shilling explained.</div>
      </div>
    </div>
  );
}

export function Sheet({ title, sub, children, actions }) {
  return (
    <>
      <div className="handle" />
      <div><div className="st">{title}</div>{sub && <P muted>{sub}</P>}</div>
      {children}
      <div className="acts">{actions}</div>
    </>
  );
}

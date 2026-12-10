// Maziwa Bora dashboard (PWA) prototype. Three personas: clerk (Grace N.), payments (Faith W.), executive (Joseph M.).
// Screens route on a plain hash, so the same build runs on the Node server (#module-screen) and as an artifact (#dashboard-<persona>-module-screen).
import "../shared/fonts.js";
import "./dash.css";
import { createRoot } from "react-dom/client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon, Logo, Avatar, IconBtn, AlertBox } from "./ui.jsx";
import { PERSONAS, OWN, initialData, JUMPS, TIPS } from "./story.js";
import { signin } from "./screens/signin.jsx";
import { intake, dayview, farmers } from "./screens/clerk.jsx";
import { payrun, slips, disb, rules } from "./screens/payments.jsx";
import { centres, pm, trace } from "./screens/exec.jsx";

const SCREENS = { ...signin, ...intake, ...dayview, ...farmers, ...payrun, ...slips, ...disb, ...rules, ...centres, ...pm, ...trace };
const THEME_KEY = "mb.theme.dashboard";
let PID = "clerk", P = PERSONAS.clerk, KEY = "", LINKS = { prefix: "#", home: "/", others: [] };

const allowed = (id) => !!SCREENS[id] && (id.startsWith("signin.") || OWN[PID].test(id));
const toHash = (id) => LINKS.prefix + id.replace(".", "-");
const fromHash = () => {
  const h = location.hash;
  if (!h.startsWith(LINKS.prefix)) return null;
  const m = h.slice(LINKS.prefix.length).match(/^([a-z]+)-([a-z0-9]+)$/);
  return m && allowed(`${m[1]}.${m[2]}`) ? `${m[1]}.${m[2]}` : null;
};
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };

function applyTheme(pref) {
  const dark = pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.dataset.themePref = pref;
}

// Alert flags cleared before each demo-panel jump, so a jump shows the frame as drawn.
const RESET = { clerk: { frAlert: null, receiptAlert: null }, payments: { excLast: null, resendAlert: false, v4Alert: false }, executive: { exported: null, visitsAlert: false, heldAlert: false } };

const NAV = [
  ["OPERATIONS", [["Overview", "house"], ["Deliveries", "truck"], ["Quality", "flask"], ["Farmers", "users"]]],
  ["PAYMENTS", [["Pay rules", "sliders-horizontal"], ["Pay runs", "calculator", 3], ["Payments", "receipt"]]],
  ["INSIGHTS", [["Centres", "buildings"], ["Reports", "chart-bar"]]],
];

function AuthShell({ spec, ctx }) {
  return (
    <div className="auth">
      <div className="form">
        <div className="topline">
          <div className="stepinfo">
            {spec.back && <IconBtn icon="arrow-left" label="Back" onClick={() => ctx.back(spec.back)} />}
            {spec.step && <div><div className="s">{spec.step[0]}</div><div className="t">{spec.step[1]}</div></div>}
          </div>
          <button className="link" style={{ textDecoration: "none" }} onClick={() => ctx.toast("Kiswahili isn’t drawn in this prototype")}>Kiswahili</button>
        </div>
        <div className="col" key={ctx.id}>{spec.body}</div>
        <div className="foot"><span>© 2026 Maziwa Bora Dairy Cooperative Society</span><span>Need help? Call the cooperative office</span></div>
      </div>
      <div className="brand" aria-hidden="false">
        <span className="decor" style={{ width: 420, height: 420, right: -140, top: -120 }} /><span className="decor" style={{ width: 260, height: 260, right: 80, bottom: -90 }} />
        <Logo className="logo" />
        <div style={{ position: "relative" }}>
          <div className="ov">MAZIWA BORA COOPERATIVE · NYANDARUA</div>
          <h2>Every litre tested. Every shilling explained.</h2>
          <p>Record deliveries at the counter, run farmer pay and see how every centre is doing, in one place.</p>
          <div className="stats"><div><b>8</b><span>collection centres</span></div><div><b>2,914</b><span>farmers paid in November</span></div><div><b>1.28 M L</b><span>milk tested in November</span></div></div>
        </div>
      </div>
    </div>
  );
}

function Shell({ spec, ctx, children }) {
  const navTo = (label) => {
    const id = P.nav[label];
    if (id) return ctx.swap(id === "payrun.calc" && ctx.s.prApproved ? "payrun.approved" : id, { overlay: null });
    ctx.toast(`${label} isn’t part of ${P.name}’s prototype`);
  };
  return (
    <div className={`app ${spec.cool ? "cool" : ""}`}>
      <header className="hdr">
        <a className="logo" href={LINKS.home} aria-label="Maziwa Bora, all prototypes"><Logo /></a>
        <label className="omni"><Icon name="magnifying-glass" size={20} /><input placeholder="Search farmers, deliveries, centres…" aria-label="Search farmers, deliveries, centres" onKeyDown={(e) => e.key === "Enter" && ctx.toast("Search isn’t drawn in this prototype")} /><kbd>Ctrl K</kbd></label>
        <div className="right">
          <button className="bell" aria-label="Notifications" onClick={() => ctx.toast("Notifications aren’t drawn in this prototype")}><Icon name="bell" size={22} /><i /></button>
          <span className="me"><Avatar initials={P.initials} size={40} />{P.name}</span>
        </div>
      </header>
      <div className="body">
        <nav className="side" aria-label="Main">
          {NAV.map(([sec, items]) => <div key={sec} style={{ display: "contents" }}>
            <div className="sec">{sec}</div>
            {items.map(([l, ic, n]) => (
              <button key={l} className={`nav ${spec.active === l ? "on" : ""}`} aria-current={spec.active === l ? "page" : undefined} onClick={() => navTo(l)} title={l}>
                <Icon name={ic} size={20} /><span className="lbl">{l}</span>{n && <span className="cnt">{n}</span>}
              </button>))}
          </div>)}
          <div className="grow" />
          {[["Help", "info"], ["Settings", "gear"], ["Collapse sidebar", "sidebar-simple"]].map(([l, ic]) => (
            <button key={l} className="nav" title={l} onClick={() => ctx.toast(`${l} isn’t drawn in this prototype`)}><Icon name={ic} size={20} /><span className="lbl">{l}</span></button>))}
        </nav>
        <main className="main" id="main" key={ctx.id}>
          <div className="info">
            <div className="tt">
              <div className="crumbs">{spec.crumbs.map((c, i) => {
                const last = i === spec.crumbs.length - 1;
                const [label, to] = Array.isArray(c) ? c : [c, null];
                return <span key={i} style={{ display: "contents" }}>
                  {last ? <b>{label}</b> : to ? <button onClick={() => ctx.back(to, { overlay: null })}>{label}</button> : <span>{label}</span>}
                  {!last && <Icon name="caret-right" size={12} />}
                </span>;
              })}</div>
              <h1>{spec.title}</h1>
              {spec.desc && <div className="desc">{spec.desc}</div>}
            </div>
            {spec.actions && spec.actions.length > 0 && <div className="acts">{spec.actions.filter(Boolean).map((a) => (
              <button key={a.label} type="button" className={`btn ${a.kind || "primary"}`} disabled={a.disabled} title={a.title} onClick={a.on}>{a.icon && <Icon name={a.icon} size={20} />}{a.label}</button>))}</div>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

function App() {
  const stored = load();
  const [data, setData] = useState(() => ({ ...initialData(PID), ...(stored && stored.data), overlay: null }));
  const [nav, setNav] = useState(() => ({ id: fromHash() || (stored && allowed(stored.id) && stored.id) || P.start, n: 0 }));
  const [toastMsg, setToast] = useState(null);
  const [dismissed, setDismissed] = useState(() => new Set());
  const [demo, setDemo] = useState(false);
  const [themePref, setThemePref] = useState(() => { try { return localStorage.getItem(THEME_KEY) || document.documentElement.dataset.themePref || "system"; } catch (e) { return "system"; } });
  const timer = useRef(null);

  useEffect(() => { save({ id: nav.id, data: { ...data, overlay: null } }); }, [nav.id, data]);
  useEffect(() => { if (fromHash() !== nav.id) history.pushState(null, "", toHash(nav.id)); }, [nav.id, nav.n]);
  useEffect(() => {
    const onPop = () => { const id = fromHash(); if (id) setNav((n) => ({ id, n: n.n + 1 })); };
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    applyTheme(themePref);
    try { localStorage.setItem(THEME_KEY, themePref); } catch (e) {}
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const on = () => themePref === "system" && applyTheme("system");
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [themePref]);

  const toast = useCallback((text) => {
    clearTimeout(timer.current);
    setToast({ text, k: Date.now() });
    timer.current = setTimeout(() => setToast(null), 3400);
  }, []);
  const set = useCallback((patch) => setData((d) => ({ ...d, ...patch })), []);
  const move = (id, patch) => {
    if (!allowed(id)) return toast("That screen isn’t part of this persona");
    if (patch) set(patch);
    setToast(null);
    setNav((n) => ({ id, n: n.n + 1 }));
    scrollTo({ top: 0 });
  };
  const ctx = {
    P, id: nav.id, s: data, set, toast,
    go: (id, patch) => move(id, { overlay: null, ...patch }),
    back: (id, patch) => move(id, { overlay: null, ...patch }),
    swap: (id, patch) => move(id, { overlay: null, ...patch }),
    home: () => move(P.home, { overlay: null, code: "", codeErr: false }),
    signOut: () => move(P.start, { overlay: null, code: "", codeTries: 0, codeErr: false, pw: "", pwWrong: false }),
  };

  const spec = SCREENS[nav.id](ctx);
  const alertKey = spec.alert ? spec.alert.title : null;
  const dismiss = (k) => setDismissed((d) => new Set(d).add(k));
  // Success alerts float for a few seconds; warnings and errors stay until closed.
  useEffect(() => {
    if (!spec.alert || spec.alert.tone !== "success" || dismissed.has(alertKey)) return;
    const t = setTimeout(() => dismiss(alertKey), 6000);
    return () => clearTimeout(t);
  }, [alertKey, nav.n]);
  useEffect(() => { document.title = `${spec.auth ? "Sign in" : spec.title} · Maziwa Bora`; }, [nav.id, spec.title]);

  const jumps = JUMPS[PID];
  const reset = () => { setDismissed(new Set()); try { localStorage.removeItem(KEY); } catch (e) {} setData(initialData(PID)); move(P.start); toast("Prototype reset"); };
  const alert = spec.alert && !dismissed.has(alertKey) && !spec.overlay ? spec.alert : null;

  return (
    <>
      {spec.auth ? <AuthShell spec={spec} ctx={ctx} /> : <Shell spec={spec} ctx={ctx}>{spec.body}</Shell>}
      {alert && (
        <div className="float-alert" key={alertKey}>
          <AlertBox tone={alert.tone} title={alert.title} action={alert.action} onAction={alert.onAction} onClose={() => dismiss(alertKey)}>{alert.body}</AlertBox>
        </div>
      )}
      {!spec.auth && spec.overlay}
      {toastMsg && <div className="toast" role="status" key={toastMsg.k}><Icon name="info" size={18} />{toastMsg.text}</div>}

      <button className="demo-fab" onClick={() => setDemo(!demo)} aria-expanded={demo}><Icon name={demo ? "x" : "sliders-horizontal"} size={18} />Prototype</button>
      {demo && (
        <aside className="demo" aria-label="Prototype controls">
          <div><h1>Maziwa Bora · Dashboard</h1><div className="who2">{P.name} · {P.label} · {P.where}</div></div>
          <div className="stack8">
            <span className="k">Theme</span>
            <div className="themes" role="radiogroup">
              {[["light", "Light", "sun"], ["dark", "Dark", "moon"], ["system", "System", "monitor"]].map(([v, l, ic]) => (
                <button key={v} role="radio" aria-checked={themePref === v} className={themePref === v ? "on" : ""} onClick={() => setThemePref(v)}><Icon name={ic} size={16} />{l}</button>))}
            </div>
          </div>
          <div className="stack8">
            <span className="k">Jump to a Figma frame</span>
            {jumps.map((g) => (
              <details key={g.module} open={g.items.some(([, id]) => id === nav.id)}>
                <summary>{g.module}<Icon name="caret-down" size={16} /></summary>
                <div className="jumps">{g.items.map(([label, id, patch]) => (
                  <button key={label} onClick={() => { setDismissed(new Set()); move(id, { overlay: null, ...RESET[PID], ...(patch || {}) }); }}>{label}</button>))}</div>
              </details>
            ))}
          </div>
          <div className="stack8">
            <span className="k">Tips</span>
            {TIPS[PID].map((t) => <div key={t} className="tip">{t}</div>)}
          </div>
          <div className="stack8">
            <div className="row">
              <button className="btn secondary sm" onClick={reset}><Icon name="arrow-counter-clockwise" size={16} />Reset</button>
              <button className="btn tertiary sm" onClick={() => { setDemo(false); ctx.signOut(); }}>Sign out</button>
            </div>
            <a className="btn tertiary sm" href={LINKS.home} style={{ justifyContent: "flex-start" }}>All personas</a>
            {LINKS.others.map(([href, label]) => <a key={href} className="btn tertiary sm" href={href} style={{ justifyContent: "flex-start" }}>Switch to {label}</a>)}
            <div className="now">{toHash(nav.id)}</div>
          </div>
        </aside>
      )}
    </>
  );
}

// links: { prefix: hash prefix for screens, home: chooser URL, others: [[href, label]] }
export function mountDashboard(el, persona, links) {
  PID = PERSONAS[persona] ? persona : "clerk";
  P = PERSONAS[PID];
  KEY = `mb.dashboard.${PID}.v1`;
  LINKS = links;
  try { applyTheme(localStorage.getItem(THEME_KEY) || document.documentElement.dataset.themePref || "system"); } catch (e) {}
  createRoot(el).render(<App />);
}

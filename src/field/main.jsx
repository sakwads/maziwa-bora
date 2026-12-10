// Maziwa Bora field app (Android) in a browser device shell. Two personas: grader and officer.
// Screens are routed on a plain hash, e.g. #grader-route-onroute, so the same build runs on the Node server and as an artifact.
import "../shared/fonts.js";
import "./field.css";
import { createRoot } from "react-dom/client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Icon, haptic } from "./ui.jsx";
import { PERSONAS, initialData, JUMPS, TIPS } from "./story.js";
import { signin } from "./screens/signin.jsx";
import { route } from "./screens/route.jsx";
import { intake, tests, decide, history as testHistory } from "./screens/work.jsx";
import { account, farmers, alerts } from "./screens/shared.jsx";
import { officer } from "./screens/officer.jsx";

const SCREENS = { ...signin, ...route, ...intake, ...tests, ...decide, ...testHistory, ...account, ...farmers, ...alerts, ...officer };
const GRADER_ONLY = /^(route|intake|tests|decide|sync)\./;
const OFFICER_ONLY = /^(visits|visit|followup)\./;

let personaId = "grader", P = PERSONAS.grader, KEY = "", LINKS = { home: "/", other: "/android/officer" };
const THEME_KEY = "mb.theme.android";

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
const allowed = (id) => !!SCREENS[id] && !(personaId === "officer" && GRADER_ONLY.test(id)) && !(personaId === "grader" && OFFICER_ONLY.test(id));
export const toHash = (persona, id) => `#${persona}-${id.replace(".", "-")}`;
const fromHash = () => {
  const m = location.hash.match(/^#(grader|officer)-([a-z]+)-([a-z0-9]+)$/);
  if (!m || m[1] !== personaId) return null;
  const id = `${m[2]}.${m[3]}`;
  return allowed(id) ? id : null;
};

// Real phones get the app full screen; desktops get the device frame and the demo panel.
const isPhone = () => new URLSearchParams(location.search).get("frame") !== "1" && matchMedia("(max-width: 600px) and (pointer: coarse)").matches;

function applyTheme(pref) {
  const dark = pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.dataset.themePref = pref;
}

function StatusBar({ time }) {
  return (
    <div className="statusbar" aria-hidden="true">
      <span>{time}</span>
      <span className="sys">
        <svg width="18" height="14" viewBox="0 0 18 14"><path d="M9 14 0 3.5a13 13 0 0 1 18 0Z" /></svg>
        <svg width="14" height="14" viewBox="0 0 14 14"><path d="M14 0v14H0Z" /></svg>
        <svg width="10" height="16" viewBox="0 0 10 16"><path d="M3 0h4v2h3v14H0V2h3Z" /></svg>
      </span>
    </div>
  );
}

function App() {
  const stored = load();
  const [data, setData] = useState(() => ({ ...initialData(P), ...(stored && stored.data) }));
  const [nav, setNav] = useState(() => ({ id: fromHash() || (stored && allowed(stored.id) && stored.id) || P.start, anim: "fade", n: 0 }));
  const [toastMsg, setToast] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [themePref, setThemePref] = useState(() => document.documentElement.dataset.themePref || "system");
  const [phone, setPhone] = useState(isPhone);
  const [scale, setScale] = useState(1);
  const toastTimer = useRef(null);
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => { save({ id: nav.id, data }); }, [nav.id, data]);
  useEffect(() => { if (fromHash() !== nav.id) history.pushState(null, "", toHash(personaId, nav.id)); }, [nav.id, nav.n]);
  useEffect(() => {
    const onPop = () => { const id = fromHash(); if (id) setNav((n) => ({ id, anim: "pop", n: n.n + 1 })); };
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
  useLayoutEffect(() => {
    const fit = () => {
      setPhone(isPhone());
      setScale(Math.min(1, (innerHeight - 48) / 934, (innerWidth - (innerWidth > 900 ? 380 : 48)) / 430));
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);
  useEffect(() => { document.documentElement.classList.toggle("app-fullscreen", phone); }, [phone]);
  // The browser's own bar (theme-color) and the page behind the app match the persona's background,
  // so the status area, top bar and title area read as one colour (officer: background/cool).
  useEffect(() => {
    const paint = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      const c = getComputedStyle(document.documentElement).getPropertyValue(P.cool ? "--background-cool" : "--background-default").trim();
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", c || (dark ? "#17181b" : "#fdfbf0")));
      document.documentElement.style.setProperty("--persona-bg", `var(${P.cool ? "--background-cool" : "--background-default"})`);
    };
    paint();
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", paint);
    return () => mq.removeEventListener("change", paint);
  }, [themePref]);

  const toast = useCallback((text, opts = {}) => {
    clearTimeout(toastTimer.current);
    setToast({ text, ...opts, k: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), opts.action ? 5000 : 3200);
  }, []);

  const set = useCallback((patch) => setData((d) => ({ ...d, ...patch })), []);
  const move = (id, patch, anim) => {
    if (!allowed(id)) return toast("That screen isn’t part of this persona");
    if (patch) set(patch);
    setToast(null);
    setScrolled(false);
    setNav((n) => ({ id, anim, n: n.n + 1 }));
  };
  const ctx = {
    P, id: nav.id, s: data, set, toast,
    go: (id, patch, anim) => move(id, { sheet: null, ...patch }, anim || "push"),
    back: (id, patch) => move(id, { sheet: null, ...patch }, "pop"),
    swap: (id, patch) => move(id, { sheet: null, ...patch }, "fade"),
    tab: (tabId, id, patch) => move(id || P.tabs.find((t) => t.id === tabId).home, { sheet: null, ...patch }, "fade"),
    signOut: () => { haptic(20); move("signin.phone", { sheet: null, code: "", pin: "", unlock: "", unlockError: false, syncState: "done", lang: "en" }, "fade"); },
  };

  const spec = SCREENS[nav.id](ctx);

  // One-off effects when a screen opens: its snackbar and a small success buzz.
  useEffect(() => {
    if (spec.toastOnEnter) toast(spec.toastOnEnter.text, spec.toastOnEnter);
    if (spec.celebrate) haptic([12, 60, 18]);
  }, [nav.n]);

  const tabHome = (t) => (t.id === "route" ? data.routeList || t.home : t.home);
  const cool = P.cool ? "cool" : "";
  const bg = P.cool ? "var(--background-cool)" : "var(--background-default)";
  const bottomBg = spec.sheet ? "var(--surface-default)" : spec.nav ? "var(--surface-default)" : bg;
  const sw = data.lang === "sw";
  const jumps = JUMPS[personaId];
  const curModule = jumps.find((g) => g.items.some(([, id]) => id === nav.id));

  const jump = (id, patch = {}) => {
    const extra = id === "tests.strip" ? { stripStart: Date.now(), strip: null } : {};
    move(id, { sheet: null, ...patch, ...extra }, "fade");
  };
  const reset = () => { localStorage.removeItem(KEY); setData(initialData(P)); move(P.start, null, "fade"); toast("Prototype reset"); };

  const screen = (
    <div className={`screen ${cool}`} style={{ background: bg }}>
      <div className="camera" />
      <StatusBar time={spec.time} />
      {spec.bar && (
        <div className={`topbar ${spec.bar.back ? "has-back" : ""} ${scrolled ? "scrolled" : ""}`} style={{ background: bg }}>
          {spec.bar.back && (
            <button className="icon-btn" aria-label="Back" onClick={() => ctx.back(spec.bar.back)}><Icon name="arrow-left" size={24} /></button>
          )}
          <div className="titles">
            <div className="title">{spec.bar.title}</div>
            {spec.bar.sub && <div className="subtitle">{spec.bar.sub}</div>}
          </div>
          {(spec.bar.actions || []).map((a) => (
            <button key={a.icon} className="icon-btn" aria-label={a.label} onClick={a.onClick}><Icon name={a.icon} size={24} /></button>
          ))}
        </div>
      )}
      <div className="body">
        <div key={nav.n} className={`page anim-${nav.anim}`}>
          <main className={`content ${spec.flush ? "flush" : ""} ${spec.fab ? "with-fab" : ""}`} style={spec.bar ? undefined : { paddingTop: 16 }}
            onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 4)}>
            {spec.body}
          </main>
        </div>
        {spec.fab && !spec.flush && (
          <button className="fab" style={{ bottom: 16 + (toastMsg ? 72 : 0) }} onClick={() => { haptic(14); spec.fab.onClick(); }}>
            <Icon name={spec.fab.icon} size={24} />{spec.fab.label}
          </button>
        )}
        {toastMsg && (
          <div className="toast" key={toastMsg.k} role="status">
            <Icon name="info" size={20} className="ic" />
            <span className="m">{toastMsg.text}</span>
            {toastMsg.action && <button className="u" onClick={() => { setToast(null); toastMsg.onAction && toastMsg.onAction(); }}>{toastMsg.action}</button>}
            <button className="icon-btn" style={{ width: 40, height: 40 }} aria-label="Dismiss" onClick={() => setToast(null)}><Icon name="x" size={18} /></button>
          </div>
        )}
      </div>
      {spec.nav && (
        <nav className="navbar" aria-label="Main">
          {P.tabs.map((t) => {
            const on = spec.nav === t.id;
            return (
              <button key={t.id} className={`nav-item ${on ? "on" : ""}`} aria-current={on ? "page" : undefined}
                onClick={() => { haptic(6); on && nav.id === tabHome(t) ? document.querySelector(".content")?.scrollTo({ top: 0, behavior: "smooth" }) : ctx.tab(t.id, tabHome(t)); }}>
                <span className="ind"><Icon name={on ? t.on : t.icon} size={24} /></span>
                <span className="lbl">{sw ? t.sw : t.label}</span>
              </button>
            );
          })}
        </nav>
      )}
      <div className="gesturebar" style={{ background: bottomBg }}><i /></div>
      {spec.sheet && <>
        <div className="scrim" onClick={() => set({ sheet: null })} />
        <div className="sheet" role="dialog" aria-modal="true">
          {spec.sheet}
          <div className="gesturebar" style={{ background: "var(--surface-default)" }}><i /></div>
        </div>
      </>}
    </div>
  );

  return (
    <div className="stage">
      {!phone && (
        <aside className="demo" aria-label="Prototype controls">
          <div>
            <h1>Maziwa Bora · Field app</h1>
            <div className="who2">{P.name} · {P.label} · Android</div>
          </div>
          <div className="grp">
            <span className="k">Theme</span>
            <div className="themes" role="radiogroup">
              {[["light", "Light", "sun"], ["dark", "Dark", "moon"], ["system", "System", "monitor"]].map(([v, l, ic]) => (
                <button key={v} role="radio" aria-checked={themePref === v} className={themePref === v ? "on" : ""} onClick={() => setThemePref(v)}><Icon name={ic} size={16} />{l}</button>
              ))}
            </div>
          </div>
          <div className="grp">
            <span className="k">Jump to a screen</span>
            {jumps.map((g) => (
              <details key={g.module} open={g === curModule}>
                <summary>{g.module}<Icon name="caret-right" size={16} /></summary>
                <div className="jumps">
                  {g.items.map(([label, id, patch]) => (
                    <button key={label} className={id === nav.id ? "on" : ""} onClick={() => jump(id, patch)}>{label}</button>
                  ))}
                </div>
              </details>
            ))}
          </div>
          <div className="grp">
            <span className="k">Tips</span>
            {TIPS[personaId].map((t) => <div key={t} className="t-body-r3 muted">{t}</div>)}
          </div>
          <div className="grp">
            <div className="row">
              <button className="btn secondary" onClick={reset}><Icon name="arrow-counter-clockwise" size={16} />Reset</button>
              <a className="btn tertiary" href={LINKS.home}>All personas</a>
            </div>
            <a className="btn tertiary" href={LINKS.other}>Switch to {P.other.label}</a>
            <div className="now">{toHash(personaId, nav.id)}</div>
          </div>
        </aside>
      )}
      <div className="device-wrap" style={phone ? undefined : { width: 430 * scale, height: 934 * scale }}>
        <div className="device" style={phone ? undefined : { transform: `scale(${scale})` }}>
          <span className="hw vol" /><span className="hw pwr" />
          {screen}
        </div>
      </div>
    </div>
  );
}

export function mountField(el, persona, links) {
  personaId = persona === "officer" ? "officer" : "grader";
  P = PERSONAS[personaId];
  KEY = `mb.android.${personaId}.v1`;
  LINKS = links;
  createRoot(el).render(<App />);
}

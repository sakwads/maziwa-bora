// Persona chooser: the presentation page that links to every persona's prototype.
import "../shared/fonts.js";
import "./home.css";
import { useEffect, useState } from "react";
import { Icon, Logo } from "../shared/Icon.jsx";
import { PERSONAS } from "../shared/personas.js";

const THEME_KEY = "mb.theme.home";
function applyTheme(pref) {
  const dark = pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

function Card({ p, href }) {
  const ready = p.status === "ready";
  return (
    <a className={`pcard ${p.product}`} href={href}>
      <div className="top">
        <span className="av">{p.initials}</span>
        <span className={`state ${ready ? "ready" : "next"}`}>{ready ? <><Icon name="check-circle" size={14} />Clickable</> : <><Icon name="hourglass-medium" size={14} />Next round</>}</span>
      </div>
      <div>
        <div className="role">{p.role}</div>
        <div className="name">{p.name} · {p.where}</div>
      </div>
      <p className="goal">{p.goal}</p>
      <div className="mods">{p.modules}</div>
      <span className="open">{ready ? "Open prototype" : "See what’s planned"}<Icon name="caret-right" size={16} /></span>
    </a>
  );
}

export function Home({ hrefFor = (p) => p.href }) {
  const [pref, setPref] = useState(() => { try { return localStorage.getItem(THEME_KEY) || "system"; } catch (e) { return "system"; } });
  useEffect(() => { applyTheme(pref); try { localStorage.setItem(THEME_KEY, pref); } catch (e) {} }, [pref]);
  const field = PERSONAS.filter((p) => p.product === "field");
  const dash = PERSONAS.filter((p) => p.product === "dashboard");
  return (
    <div className="home">
      <header className="cover">
        <div className="wrap">
          <div className="bar">
            <Logo className="logo" />
            <div className="themes" role="radiogroup" aria-label="Theme">
              {[["light", "sun"], ["dark", "moon"], ["system", "monitor"]].map(([v, ic]) => (
                <button key={v} role="radio" aria-checked={pref === v} aria-label={v} className={pref === v ? "on" : ""} onClick={() => setPref(v)}><Icon name={ic} size={18} /></button>
              ))}
            </div>
          </div>
          <div className="ov">Maziwa Bora Cooperative · Nyandarua · Case study</div>
          <h1>Every litre tested. Every shilling explained.</h1>
          <p>Clickable prototypes for the five people who use Maziwa Bora. Pick a persona to walk through their day. Farmers are served by SMS, so they have no app of their own. Want to dive deeper? <a href="https://medium.com/@sakwads/1044763ef1eb" target="_blank" rel="noopener noreferrer">Read the full case study on Medium<Icon name="arrow-square-out" size={16} /></a></p>
        </div>
      </header>
      <main className="wrap">
        <section>
          <div className="sh">
            <h2>Field app</h2>
            <span>Native Android (Kotlin, Jetpack Compose) · shown in a device frame · works offline on routes</span>
          </div>
          <div className="grid two">{field.map((p) => <Card key={p.id} p={p} href={hrefFor(p)} />)}</div>
        </section>
        <section>
          <div className="sh">
            <h2>Dashboard</h2>
            <span>PWA on desktop and on Android tablets at collection centres · one product, opened by role</span>
          </div>
          <div className="grid three">{dash.map((p) => <Card key={p.id} p={p} href={hrefFor(p)} />)}</div>
        </section>
        <footer>Fictional cooperative; prices, tests and rollout follow Kenyan quality-based milk pricing. Data as of Wed 9 Dec 2026.</footer>
      </main>
    </div>
  );
}


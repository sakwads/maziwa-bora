// Dashboard (PWA) entry. The three dashboard personas are wired next; for now each link explains what is coming.
import "../shared/fonts.js";
import "../home/home.css";
import { Icon, Logo } from "../shared/Icon.jsx";
import { PERSONAS } from "../shared/personas.js";

try {
  const t = localStorage.getItem("mb.theme.dashboard") || localStorage.getItem("mb.theme.home") || "system";
  const dark = t === "dark" || (t === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
} catch (e) {}

export function Next({ id, home = "/" }) {
  const p = PERSONAS.find((x) => x.product === "dashboard" && x.id === id) || PERSONAS.find((x) => x.id === "clerk");
  return (
    <div className="home">
      <header className="cover">
        <div className="wrap">
          <div className="bar"><Logo className="logo" /></div>
          <div className="ov">Dashboard prototype · {p.role}</div>
          <h1>{p.name} is next.</h1>
          <p>The dashboard designs are closed for this round (04 Dashboard, desktop 1440). This persona’s clickable prototype is the next build: {p.modules}.</p>
        </div>
      </header>
      <main className="wrap">
        <section>
          <a className="pcard" href={home} style={{ maxWidth: 360 }}>
            <span className="open"><Icon name="arrow-left" size={16} />Back to all personas</span>
          </a>
        </section>
      </main>
    </div>
  );
}


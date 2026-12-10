// Single-page build for a claude.ai artifact: everything routes on a plain hash.
//   (no hash)        persona chooser
//   #grader / #grader-<module>-<screen>, #officer-...   field app
//   #dashboard-clerk[-<module>-<screen>], #dashboard-payments..., #dashboard-executive...   dashboard
import "../shared/fonts.js";
import { createRoot } from "react-dom/client";
import { Home } from "../home/Home.jsx";
import { mountDashboard } from "../dashboard/App.jsx";
import { PERSONAS as DASH } from "../dashboard/story.js";
import { mountField } from "../field/main.jsx";

const root = document.getElementById("root");
const area = (h) => (h.match(/^#(grader|officer|dashboard-[a-z]+)/) || [])[1] || "home";
const mounted = area(location.hash);

// Moving between personas (or back to the chooser) starts that app fresh.
addEventListener("hashchange", () => { if (area(location.hash) !== mounted) location.reload(); });

if (mounted === "grader" || mounted === "officer") {
  try { const t = localStorage.getItem("mb.theme.home"); if (t && !localStorage.getItem("mb.theme.android")) localStorage.setItem("mb.theme.android", t); } catch (e) {}
  mountField(root, mounted, { home: "#home", other: mounted === "grader" ? "#officer" : "#grader" });
} else if (mounted.startsWith("dashboard-")) {
  const id = mounted.slice(10);
  try { const t = localStorage.getItem("mb.theme.home"); if (t && !localStorage.getItem("mb.theme.dashboard")) localStorage.setItem("mb.theme.dashboard", t); } catch (e) {}
  const others = Object.values(DASH).filter((p) => p.id !== id).map((p) => [`#dashboard-${p.id}`, `${p.name} (${p.label.toLowerCase()})`]);
  mountDashboard(root, id, { prefix: `#dashboard-${id}-`, home: "#home", others });
} else {
  createRoot(root).render(<Home hrefFor={(p) => (p.product === "field" ? `#${p.id}` : `#dashboard-${p.id}`)} />);
}

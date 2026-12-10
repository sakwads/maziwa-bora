// Server entry: /dashboard/<persona>, screens on the hash (#module-screen).
import { mountDashboard } from "./App.jsx";
import { PERSONAS } from "./story.js";

const persona = location.pathname.split("/")[2] || "clerk";
const others = Object.values(PERSONAS).filter((p) => p.id !== persona).map((p) => [`/dashboard/${p.id}`, `${p.name} (${p.label.toLowerCase()})`]);
mountDashboard(document.getElementById("root"), persona, { prefix: "#", home: "/", others });

// Server entry: /android/grader and /android/officer.
import { mountField } from "./main.jsx";

const seg = location.pathname.split("/")[2];
const persona = seg === "officer" ? "officer" : "grader";
if (seg !== persona) history.replaceState(null, "", `/android/${persona}${location.hash}`);
mountField(document.getElementById("root"), persona, { home: "/", other: `/android/${persona === "grader" ? "officer" : "grader"}` });

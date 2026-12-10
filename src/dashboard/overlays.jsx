// Drawer and Modal (03 Main Components): scrim, Esc to close, focus moved into the panel.
import { useEffect, useRef } from "react";
import { Icon } from "./ui.jsx";

function useEsc(onClose, ref) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose && onClose();
    addEventListener("keydown", k);
    const el = ref.current && ref.current.querySelector("button, input, textarea, [tabindex]");
    el && el.focus({ preventScroll: true });
    return () => removeEventListener("keydown", k);
  }, []);
}

export function Drawer({ title, sub, onClose, footer, size, low, children }) {
  const ref = useRef(null);
  useEsc(onClose, ref);
  return <>
    <div className="scrim" onClick={onClose} />
    <aside ref={ref} className={`drawer ${size === "lg" ? "lg" : ""} ${low ? "low" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="dh"><div style={{ flex: 1, minWidth: 0 }}><div className="t">{title}</div>{sub && <div className="s">{sub}</div>}</div>
        <button className="btn icon" aria-label="Close" onClick={onClose}><Icon name="x" size={20} /></button></div>
      <div className="db">{children}</div>
      {footer && <div className="df">{footer}</div>}
    </aside>
  </>;
}

export function Modal({ title, sub, onClose, footer, size, children }) {
  const ref = useRef(null);
  useEsc(onClose, ref);
  return <>
    <div className="scrim" onClick={onClose} />
    <div ref={ref} className={`modal ${size === "lg" ? "lg" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="mh"><div style={{ flex: 1 }}><div className="t">{title}</div>{sub && <div className="s">{sub}</div>}</div>
        <button className="btn icon" aria-label="Close" onClick={onClose}><Icon name="x" size={20} /></button></div>
      <div className="mb">{children}</div>
      {footer && <div className="mf">{footer}</div>}
    </div>
  </>;
}

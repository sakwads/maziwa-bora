import { phosphorIcons } from "./icons.gen.js";
import { customIcons } from "./custom-icons.js";
import { logoHorizontal } from "./logo.js";

// Icon names follow Figma 02 Assets: "icon / x-circle" -> "x-circle", "icon-fill / users" -> "users-fill".
export function Icon({ name, size = 24, className = "", style, label }) {
  const custom = customIcons[name];
  const body = custom || phosphorIcons[name];
  if (!body) {
    if (typeof console !== "undefined") console.warn("Missing icon", name);
    return null;
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox={custom ? "0 0 24 24" : "0 0 256 256"}
      fill="currentColor"
      className={className}
      style={{ display: "block", flex: "none", ...style }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}

export function Logo({ className = "logo" }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: logoHorizontal }} />;
}

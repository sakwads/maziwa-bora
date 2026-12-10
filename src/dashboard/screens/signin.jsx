// 00. Sign in (04 Dashboard, page 3003:4). Auth Shell: form panel left, brand panel right.
// Flow 1 Grace (SMS code) · Flow 2 Joseph (another way to verify) · Flows 3–5 Faith (invite onboarding, app set-up, expired invite).
import { useState } from "react";
import { A, Button, Check, CodeCells, Field, Icon } from "../ui.jsx";

const WRONG = "482913"; // the code drawn as wrong in Figma
const Heading = ({ icon, title, children }) => (
  <div className="heading">
    {icon && <span className="icon-chip" style={{ width: 48, height: 48 }}><Icon name={icon} size={24} /></span>}
    <h2>{title}</h2><p>{children}</p>
  </div>
);
const Callout = ({ icon = "warning", title, children, info }) => (
  <div className={`callout ${info ? "info" : ""}`}><Icon name={icon} size={20} /><div><b>{title}</b>{children}</div></div>
);
const Choice = ({ on, onClick, title, sub }) => (
  <button type="button" className={`choice ${on ? "on" : ""}`} role="radio" aria-checked={on} onClick={onClick}>
    <span className={`radio ${on ? "on" : ""}`} /><span><div className="t">{title}</div><div className="s">{sub}</div></span>
  </button>
);
function Pw({ label, value, onChange, error }) {
  const [show, setShow] = useState(false);
  return (
    <div className={`field ${error ? "error" : ""}`}>
      <label htmlFor={"pw-" + label}>{label}</label>
      <div className="box"><input id={"pw-" + label} type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} />
        <button className="trail" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}><Icon name={show ? "eye-slash" : "eye"} size={18} /></button></div>
      {error && <span className="msg"><Icon name="warning-circle" size={16} />{error}</span>}
    </div>
  );
}
const auth = (o) => ({ auth: true, ...o });

export const signin = {
  "signin.default": (ctx) => {
    const wrong = ctx.s.pwWrong;
    return auth({
      body: <>
        <Heading title="Sign in to Maziwa Bora">Use the phone number or email your cooperative registered for you.</Heading>
        {wrong && <Callout icon="warning-circle" title="Sign in failed">The phone number or password is not right. 4 tries left before the account locks for 15 minutes.</Callout>}
        <Field label="Phone number or email" value={ctx.s.login} onChange={(v) => ctx.set({ login: v })} />
        <div className="stack8">
          <Pw label="Password" value={ctx.s.pw} onChange={(v) => ctx.set({ pw: v, pwWrong: false })} error={wrong ? "Password is not right." : null} />
          <div><A onClick={() => ctx.toast("Password reset isn’t drawn yet")}>Forgot password?</A></div>
        </div>
        <Button block onClick={() => ctx.s.pw.length < 6 ? ctx.set({ pwWrong: true }) : ctx.go("signin.code", { code: "", codeTries: 0 })}>Sign in</Button>
        <p className="muted t-body-r3" style={{ margin: 0, textAlign: "center" }}>On a shared centre device, sign out when your shift ends.</p>
      </>,
    });
  },

  "signin.code": (ctx) => {
    const tries = ctx.s.codeTries;
    const err = ctx.s.codeErr;
    const verify = (v) => {
      if (v !== WRONG) return ctx.home();
      if (tries + 1 >= 3) return ctx.go("signin.locked");
      ctx.set({ codeTries: tries + 1, codeErr: true });
    };
    return auth({
      back: "signin.default",
      body: <>
        <Heading icon="chat-text" title="Enter the code we sent">We sent a 6-digit code by SMS to 0722 ••• 307. It expires in 5 minutes.</Heading>
        <CodeCells label="Verification code" value={ctx.s.code} autoFocus
          onChange={(v) => ctx.set({ code: v, codeErr: false })} onComplete={verify}
          error={err ? `That code is not right. ${3 - tries} tries left.` : null}
          helper={ctx.s.code.length === 6 ? "Code entered." : "Didn’t get it? You can ask for a new code in 0:24."} />
        <Button block disabled={ctx.s.code.length < 6} onClick={() => verify(ctx.s.code)}>Verify</Button>
        <div style={{ display: "flex", justifyContent: "center", gap: 24 }}>
          {err && <A onClick={() => { ctx.set({ code: "", codeErr: false }); ctx.toast("New code sent to 0722 ••• 307"); }}>Send a new code</A>}
          <A onClick={() => ctx.go("signin.method", { method: "app" })}>Use another method</A>
        </div>
      </>,
    });
  },

  "signin.locked": (ctx) => auth({
    back: "signin.default",
    body: <>
      <Heading icon="lock" title="Sign in is paused">Too many wrong codes for this account. This keeps farmer pay safe if someone else has the password.</Heading>
      <CodeCells label="Verification code" value={WRONG} state="disabled" helper="Try again at 10:57 (in 15 minutes)." />
      <Callout title="Can’t wait?">Call the cooperative office on 0709 118 200. An admin can check your staff ID and unlock the account.</Callout>
      <Button block disabled>Verify</Button>
      <div style={{ textAlign: "center" }}><A onClick={() => ctx.back("signin.default", { pw: "", pwWrong: false })}>Back to sign in</A></div>
    </>,
  }),

  "signin.method": (ctx) => {
    const m = ctx.s.method, none = ctx.s.noAccess;
    const next = { sms: ["signin.code", { code: "" }], app: ["signin.codeapp", { code: "" }], backup: ["signin.backup", { backup: "7KQ4-M2XD" }] }[m];
    return auth({
      back: "signin.code",
      body: <>
        <Heading title="Choose another way to verify">Pick how you want to prove it is you. Codes expire after 5 minutes.</Heading>
        <div className="stack8" role="radiogroup">
          <Choice on={m === "sms" && !none} onClick={() => ctx.set({ method: "sms", noAccess: false })} title="Text message" sub="A code to 0722 ••• 307" />
          <Choice on={m === "app" && !none} onClick={() => ctx.set({ method: "app", noAccess: false })} title="Authenticator app" sub="A code from Google Authenticator or Microsoft Authenticator" />
          <Choice on={m === "backup" && !none} onClick={() => ctx.set({ method: "backup", noAccess: false })} title="Backup code" sub="One of the 8 codes you saved when you set up your account" />
        </div>
        {none && <Callout info icon="info" title="Call the cooperative office">An admin can reset two-step verification after checking your staff ID. Office: 0709 118 200, Monday to Saturday, 7:00 to 17:00.</Callout>}
        <Button block disabled={none} onClick={() => ctx.go(next[0], next[1])}>Continue</Button>
        <div style={{ textAlign: "center" }}><A onClick={() => ctx.set({ noAccess: true })}>I can’t use any of these</A></div>
      </>,
    });
  },

  "signin.codeapp": (ctx) => auth({
    back: "signin.method",
    body: <>
      <Heading icon="device-mobile" title="Enter the code from your app">Open your authenticator app and enter the 6-digit code shown for Maziwa Bora.</Heading>
      <CodeCells label="Verification code" value={ctx.s.code} autoFocus onChange={(v) => ctx.set({ code: v })} onComplete={() => ctx.home()} helper="The code changes every 30 seconds." />
      <Button block disabled={ctx.s.code.length < 6} onClick={() => ctx.home()}>Verify</Button>
      <div style={{ textAlign: "center" }}><A onClick={() => ctx.back("signin.method")}>Use another method</A></div>
    </>,
  }),

  "signin.backup": (ctx) => auth({
    back: "signin.method",
    body: <>
      <Heading icon="file-text" title="Enter a backup code">Each code works once. You have 6 unused codes left.</Heading>
      <Field label="Backup code" value={ctx.s.backup} onChange={(v) => ctx.set({ backup: v.toUpperCase() })} helper="Codes look like XXXX-XXXX. Capitals or small letters both work." />
      <Button block disabled={!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(ctx.s.backup)} onClick={() => ctx.home()}>Verify</Button>
      <div style={{ textAlign: "center" }}><A onClick={() => ctx.back("signin.method")}>Use another method</A></div>
    </>,
  }),

  // ---- Flow 3 to 5: Faith’s invite onboarding ----
  "signin.invite": (ctx) => auth({
    step: ["Step 1 of 4", "Check your details"],
    body: <>
      <Heading icon="identification-card" title="You’re invited to Maziwa Bora">Ann Njeri, the cooperative admin, added you as a payments officer. Check your details, then set a password.</Heading>
      <div className="card tight" style={{ gap: 0 }}>
        {[["Name", "Faith Wambui"], ["Role", "Payments officer"], ["Phone", "0733 205 914"], ["Email", "faith.wambui@maziwabora.co.ke"], ["Access", "All 8 centres · Pay run, Pay slips, Disbursement, Pay rules"]].map(([k, v]) => <div key={k} className="dline compact" style={{ gridTemplateColumns: "80px 1fr", fontSize: 14, lineHeight: "20px" }}><span>{k}</span><span>{v}</span></div>)}
      </div>
      <Button block onClick={() => ctx.go("signin.password")}>Continue</Button>
      <div style={{ textAlign: "center" }}><A onClick={() => ctx.toast("Ann gets an SMS to fix your details")}>Details wrong? Ask Ann to fix them</A></div>
    </>,
  }),

  "signin.password": (ctx) => {
    const a = ctx.s.pw1, b = ctx.s.pw2;
    const rules = [[a.length >= 10, "At least 10 characters"], [/[\d\W_]/.test(a), "A number or a symbol"], [!/faith|wambui|0733205914/i.test(a.replace(/\s/g, "")), "Not your phone number or name"], [a && a === b, "Both passwords the same"]];
    const mismatch = b && a !== b && b.length >= 4;
    return auth({
      back: "signin.invite", step: ["Step 2 of 4", "Set your password"],
      body: <>
        <Heading icon="lock" title="Set your password">You’ll use it with your phone number or email each time you sign in.</Heading>
        <Pw label="New password" value={a} onChange={(v) => ctx.set({ pw1: v })} />
        <Pw label="Confirm password" value={b} onChange={(v) => ctx.set({ pw2: v })} error={mismatch ? "The passwords don’t match." : null} />
        <div className="req" aria-live="polite"><b style={{ color: "var(--text-primary)" }}>Your password needs</b>
          {rules.map(([ok, t]) => <span key={t} className={ok ? "ok" : "no"}><Icon name={ok ? "check-circle" : "x-circle"} size={16} />{t}</span>)}</div>
        <Button block disabled={!rules.every((r) => r[0])} onClick={() => ctx.go("signin.twostep")}>Continue</Button>
      </>,
    });
  },

  "signin.twostep": (ctx) => {
    const app = ctx.s.twoStep === "app";
    return auth({
      back: "signin.password", step: ["Step 3 of 4", "Turn on two-step verification"],
      body: <>
        <Heading icon="lock" title="Turn on two-step verification">When you sign in on a new device we’ll ask for a code as well as your password. It protects farmer pay and members’ details.</Heading>
        <div className="stack8" role="radiogroup">
          <Choice on={!app} onClick={() => ctx.set({ twoStep: "sms" })} title="Text message (recommended)" sub="Codes to 0733 ••• 914. Works on any phone." />
          <Choice on={app} onClick={() => ctx.set({ twoStep: "app" })} title="Authenticator app" sub="For smartphones. Codes work without network." />
        </div>
        <Button block onClick={() => app ? ctx.go("signin.appscan", { code: "" }) : ctx.go("signin.confirm", { code: "" })}>{app ? "Set up the app" : "Send code"}</Button>
        <p className="muted t-body-r3" style={{ margin: 0, textAlign: "center" }}>You can switch methods later in Settings.</p>
      </>,
    });
  },

  "signin.confirm": (ctx) => auth({
    back: "signin.twostep", step: ["Step 3 of 4", "Confirm your phone"],
    body: <>
      <Heading icon="chat-text" title="Confirm your phone">We sent a 6-digit code to 0733 ••• 914. Enter it to turn on two-step verification.</Heading>
      <CodeCells label="Verification code" value={ctx.s.code} autoFocus onChange={(v) => ctx.set({ code: v })} onComplete={() => ctx.go("signin.codes", { saved: false })} helper="Didn’t get it? Send a new code below." />
      <Button block disabled={ctx.s.code.length < 6} onClick={() => ctx.go("signin.codes", { saved: false })}>Verify</Button>
      <div style={{ textAlign: "center" }}><A onClick={() => ctx.toast("New code sent to 0733 ••• 914")}>Send a new code</A></div>
    </>,
  }),

  "signin.appscan": (ctx) => auth({
    back: "signin.twostep", step: ["Step 3 of 4", "Set up your authenticator app"],
    body: <>
      <Heading icon="device-mobile" title="Set up your authenticator app">Open Google Authenticator or Microsoft Authenticator, add an account and scan this code.</Heading>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <QR />
        <div className="stack8"><span className="muted t-body-r3">Can’t scan? Enter this key in the app instead:</span>
          <span style={{ font: "600 16px/24px var(--font-mono)" }}>JBSW Y3DP EHPK 3PXP</span>
          <A onClick={() => { try { navigator.clipboard.writeText("JBSWY3DPEHPK3PXP"); } catch (e) {} ctx.toast("Key copied"); }}>Copy key</A></div>
      </div>
      <CodeCells label="Verification code" value={ctx.s.code} onChange={(v) => ctx.set({ code: v })} helper="Enter the 6-digit code the app shows for Maziwa Bora." />
      <Button block disabled={ctx.s.code.length < 6} onClick={() => ctx.go("signin.codes", { saved: false })}>Verify</Button>
      <div style={{ textAlign: "center" }}><A onClick={() => ctx.back("signin.twostep", { twoStep: "sms" })}>Use text message instead</A></div>
    </>,
  }),

  "signin.codes": (ctx) => auth({
    step: ["Step 4 of 4", "Save backup codes"],
    body: <>
      <Heading icon="file-text" title="Save your backup codes">If you lose your phone, each code lets you sign in once. Keep them somewhere safe, away from your phone.</Heading>
      <div className="codes">{["7KQ4-M2XD", "P9WT-3HFA", "C2NB-8RJE", "XT6M-4QKW", "H3VD-9LAP", "M8EZ-2GUC", "R5KJ-7WNB", "F4YQ-6DTS"].map((c) => <span key={c}>{c}</span>)}</div>
      <div style={{ display: "flex", gap: 8 }}>
        <Button kind="secondary" icon="download-simple" onClick={() => ctx.toast("Backup codes downloaded")}>Download</Button>
        <Button kind="secondary" icon="copy" onClick={() => { try { navigator.clipboard.writeText("7KQ4-M2XD P9WT-3HFA C2NB-8RJE XT6M-4QKW H3VD-9LAP M8EZ-2GUC R5KJ-7WNB F4YQ-6DTS"); } catch (e) {} ctx.toast("Codes copied"); }}>Copy</Button>
      </div>
      <Check on={ctx.s.saved} onClick={() => ctx.set({ saved: !ctx.s.saved })}>I have saved these codes somewhere safe</Check>
      <Button block disabled={!ctx.s.saved} onClick={() => ctx.go("signin.done", {}, "fade")}>Finish setup</Button>
    </>,
  }),

  "signin.done": (ctx) => auth({
    body: <>
      <Heading icon="check-circle" title="You’re all set, Faith">Two-step verification is on. Next time you sign in on a new device, we’ll send a code to 0733 ••• 914.</Heading>
      <Button block onClick={() => ctx.home()}>Go to Pay run</Button>
    </>,
  }),

  "signin.expired": (ctx) => auth({
    body: <>
      <Heading icon="clock" title="This invite has expired">Invites last 72 hours. The one Ann Njeri sent you ended on Sat 6 Dec at 14:20.</Heading>
      <Button block onClick={() => ctx.go("signin.requested", {}, "fade")}>Ask Ann for a new invite</Button>
      <p className="muted t-body-r3" style={{ margin: 0, textAlign: "center" }}>We tell Ann by SMS. Your new link comes to 0733 ••• 914.</p>
    </>,
  }),

  "signin.requested": (ctx) => auth({
    body: <>
      <Heading icon="check-circle" title="Request sent to Ann">When Ann sends a new invite, the link comes to 0733 ••• 914 by SMS and to your email. It lasts 72 hours.</Heading>
      <Button kind="secondary" block onClick={() => ctx.go("signin.invite")}>Back to sign in</Button>
    </>,
  }),
};

// Sample QR pattern (black on a white tile in both modes, as in Figma; not a working code).
function QR() {
  const cells = [];
  let seed = 7;
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) {
    const finder = (x < 7 && y < 7) || (x > 17 && y < 7) || (x < 7 && y > 17);
    if (finder) continue;
    seed = (seed * 9301 + 49297) % 233280;
    if (seed / 233280 > 0.55) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
  }
  const F = ({ x, y }) => <g><rect x={x} y={y} width="7" height="7" /><rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" /><rect x={x + 2} y={y + 2} width="3" height="3" /></g>;
  return <div className="qrbox"><svg viewBox="0 0 25 25" width="100%" height="100%" fill="#000" aria-label="Sample QR code"><F x={0} y={0} /><F x={18} y={0} /><F x={0} y={18} />{cells}</svg></div>;
}
export { QR };

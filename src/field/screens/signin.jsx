// 00. Sign in (05 Field app, page 4004:13). Copy is the Figma copy; officer variants are marked ADAPTED.
import { BrandCard, Button, CodeInput, Icon, Link, P, Sync, TextField } from "../ui.jsx";

const Top = ({ ctx, title, back }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: back ? "space-between" : "space-between", minHeight: 48 }}>
    {back ? (
      <button className="icon-btn" style={{ marginLeft: -12 }} aria-label="Back" onClick={() => ctx.back(back)}><Icon name="arrow-left" size={24} /></button>
    ) : (
      <div className="t-a-headline-s">{title}</div>
    )}
    <Link onClick={() => ctx.toast("Kiswahili sign-in isn’t drawn yet")}>Kiswahili</Link>
  </div>
);

const Heading = ({ icon, title, children }) => (
  <div className="stack-8">
    <div className="icon-chip" style={{ width: 48, height: 48 }}><Icon name={icon} size={24} /></div>
    <div className="t-h3">{title}</div>
    <P muted>{children}</P>
  </div>
);

const Help = ({ ctx }) => <Link onClick={() => ctx.toast("Calls the cooperative office, 0709 118 200")}>Need help? Call the cooperative office</Link>;

const noBars = (time, body) => ({ time, bar: null, nav: null, body });

export const signin = {
  "signin.phone": (ctx) => noBars("16:10", <>
    <BrandCard />
    <Top ctx={ctx} title="Sign in" />
    <P muted>Use the phone number the cooperative registered for you. We send a code to it once; after that you open the app with a PIN.</P>
    <TextField label="Phone number" value={ctx.s.phone} onChange={(v) => ctx.set({ phone: v })} inputMode="tel" helper="Safaricom or Airtel. Standard SMS is free." />
    <div className="spacer" />
    <div className="actions">
      <Button onClick={() => ctx.go("signin.code", { code: "731" })}>Send code</Button>
      <Help ctx={ctx} />
    </div>
  </>),

  "signin.code": (ctx) => noBars("16:11", <>
    <Top ctx={ctx} back="signin.phone" />
    <Heading icon="chat-text" title="Enter the code we sent">We sent a 6-digit code by SMS to {ctx.P.phoneMasked}. It expires in 5 minutes.</Heading>
    <CodeInput label="Verification code" length={6} value={ctx.s.code} onChange={(v) => ctx.set({ code: v })} autoFocus
      helper={ctx.s.code.length === 6 ? "Code entered." : "Didn’t get it? Ask for a new code in 0:24."} onComplete={() => ctx.go("signin.setpin", { pin: "" })} />
    <div className="spacer" />
    <div className="actions">
      <Button disabled={ctx.s.code.length < 6} onClick={() => ctx.go("signin.setpin", { pin: "" })}>Verify</Button>
      <Link onClick={() => ctx.back("signin.phone")}>Use a different number</Link>
      <Help ctx={ctx} />
    </div>
  </>),

  "signin.setpin": (ctx) => noBars("16:12", <>
    <Top ctx={ctx} back="signin.code" />
    <Heading icon="lock" title="Set a PIN for this phone">You open the app with it every morning, even without signal. Don’t use your M-Pesa PIN.</Heading>
    <CodeInput label="New PIN" length={4} masked value={ctx.s.pin} onChange={(v) => ctx.set({ pin: v })} autoFocus helper="4 digits. Only you should know it." />
    <div className="spacer" />
    <div className="actions">
      <Button disabled={ctx.s.pin.length < 4} onClick={() => ctx.go("signin.ready", { savedPin: ctx.s.pin })}>Save PIN</Button>
      <Help ctx={ctx} />
    </div>
  </>),

  "signin.ready": (ctx) => noBars("16:14", <>
    <Top ctx={ctx} back="signin.setpin" />
    <Heading icon="check-circle" title={`You’re set, ${ctx.P.first}`}>{ctx.P.readyText}</Heading>
    <Sync>{ctx.P.readySync}</Sync>
    <div className="spacer" />
    <div className="actions">
      <Button onClick={() => ctx.tab(ctx.P.tabs[0].id, ctx.P.afterSignIn)}>Open the app</Button>
      <Help ctx={ctx} />
    </div>
  </>),

  "signin.unlock": (ctx) => {
    const wrong = ctx.s.unlockError;
    const check = (v) => {
      // Any PIN unlocks except 0000, unless a PIN was set in this session; then only that one.
      const ok = ctx.s.savedPin ? v === ctx.s.savedPin : v !== "0000";
      if (ok) return ctx.tab(ctx.P.tabs[0].id, ctx.P.home, { pinTries: 0, unlock: "" });
      const tries = ctx.s.pinTries + 1;
      if (tries >= 3) ctx.go("signin.locked", { pinTries: 0, unlock: "", unlockError: false });
      else ctx.set({ pinTries: tries, unlockError: true });
    };
    return noBars(wrong ? "5:32" : "5:31", <>
      <Sync state="offline">No signal · your PIN works offline</Sync>
      <BrandCard />
      <Top ctx={ctx} title={`Welcome back, ${ctx.P.first}`} />
      <P muted>{ctx.P.unlockText}</P>
      <CodeInput label="PIN" length={4} masked value={ctx.s.unlock} autoFocus
        error={wrong ? `Wrong PIN. ${3 - ctx.s.pinTries} tries left before the app locks for 15 minutes.` : null}
        helper="The PIN is checked on this phone."
        onChange={(v) => ctx.set({ unlock: v, unlockError: false })}
        onComplete={check} />
      <div className="spacer" />
      <div className="actions">
        {wrong
          ? <Button onClick={() => ctx.set({ unlock: "", unlockError: false })}>Try again</Button>
          : <Button disabled={ctx.s.unlock.length < 4} onClick={() => check(ctx.s.unlock)}>Unlock</Button>}
        <Link onClick={() => ctx.go("signin.locked")}>Forgot PIN?</Link>
      </div>
    </>);
  },

  "signin.locked": (ctx) => noBars("5:33", <>
    <Sync state="offline">No signal · your PIN works offline</Sync>
    <BrandCard />
    <Top ctx={ctx} title="App locked" />
    <P muted>5 wrong PINs in a row. Try again at 05:48, or reset your PIN with an SMS code when you have signal.</P>
    <CodeInput label="PIN" length={4} value="" disabled helper="Locked until 05:48." />
    <div className="spacer" />
    <div className="actions">
      <Button onClick={() => ctx.go("signin.resetcode", { code: "" })}>Reset PIN by SMS</Button>
      <Link onClick={() => ctx.toast("Calls your supervisor")}>Call your supervisor</Link>
    </div>
  </>),

  "signin.resetcode": (ctx) => noBars("5:51", <>
    <Top ctx={ctx} back="signin.locked" />
    <Heading icon="chat-text" title="Reset your PIN">We sent a 6-digit code by SMS to {ctx.P.phoneMasked}. Enter it to set a new PIN.</Heading>
    <CodeInput label="Verification code" length={6} value={ctx.s.code} onChange={(v) => ctx.set({ code: v })} autoFocus
      helper={ctx.s.code.length === 6 ? "Code entered. It expires at 05:56." : "It expires at 05:56."} onComplete={() => ctx.go("signin.newpin", { pin: "" })} />
    <div className="spacer" />
    <div className="actions">
      <Button disabled={ctx.s.code.length < 6} onClick={() => ctx.go("signin.newpin", { pin: "" })}>Verify</Button>
      <Link onClick={() => ctx.go("signin.phone")}>Use a different number</Link>
      <Help ctx={ctx} />
    </div>
  </>),

  "signin.newpin": (ctx) => noBars("5:52", <>
    <Top ctx={ctx} back="signin.resetcode" />
    <Heading icon="lock" title="Set a new PIN">{ctx.P.newPinText}</Heading>
    <CodeInput label="New PIN" length={4} masked value={ctx.s.pin} onChange={(v) => ctx.set({ pin: v })} autoFocus helper="4 digits. Not your M-Pesa PIN." />
    <div className="spacer" />
    <div className="actions">
      <Button disabled={ctx.s.pin.length < 4} onClick={() => { ctx.set({ savedPin: ctx.s.pin, pinTries: 0 }); ctx.tab(ctx.P.tabs[0].id, ctx.P.home); }}>Save PIN</Button>
      <Help ctx={ctx} />
    </div>
  </>),
};

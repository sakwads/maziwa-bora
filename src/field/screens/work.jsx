// 02. Farm gate intake, 03. Field tests, 04. Accept or reject, 05. Test history (05 Field app).
import { useEffect, useState } from "react";
import { Alert, Avatar, Badge, Button, Card, Chip, Chips, Choice, Empty, Facts, Hero, Icon, ListItem, P, Sec, Sheet, Sms, Sync, TestRow, TextField, Who, haptic } from "../ui.jsx";

const bar = (title, sub, back) => ({ title, sub, back });
const W = { initials: "WK", title: "Wanjiru Kamau · M-0412" };
const E = { initials: "EN", title: "Esther Njeri · M-0405" };

// ---------- 02. Farm gate intake ----------
const FarmerCard = ({ initials, name, sub, facts }) => (
  <Card>
    <div className="who"><Avatar initials={initials} size="lg" /><div><div className="t">{name}</div><div className="s">{sub}</div></div></div>
    <Facts rows={facts} />
  </Card>
);

export const intake = {
  "intake.confirm": (ctx) => ({
    time: "7:13", bar: bar("Record delivery", "Stop 8 · Wanjiru Kamau", ctx.s.routeList || "route.onroute"), nav: "route",
    body: <>
      <Sync>Synced 07:10 · 7 deliveries sent</Sync>
      <Sec>Stop 8 of 18 · is this the farmer?</Sec>
      <FarmerCard initials="WK" name="Wanjiru Kamau" sub="M-0412 · Magumu · Route 2" facts={[["Usual morning", "63 L"], ["Last delivery", "Tue 8 Dec · 62.5 L"], ["Last grade", "A · KSh 65.00 / L"], ["Paid by", "M-Pesa"]]} />
      <div className="spacer" />
      <div className="actions">
        <Button onClick={() => ctx.go("intake.litres", { litres: "" })}>Yes, record milk</Button>
        <Button kind="tertiary" onClick={() => ctx.go("route.search", { search: "Wanjiru" })}>Not this farmer</Button>
      </div>
    </>,
  }),

  "intake.flagged": (ctx) => ({
    time: "6:18", bar: bar("Record delivery", "Stop 2 · Esther Njeri", ctx.s.routeList || "route.ready"), nav: "route",
    body: <>
      <Sync>Synced 06:10 · route saved for offline</Sync>
      <Alert tone="error" title="Rejected for antibiotics on 2 Dec" action="See her tests" onAction={() => ctx.go("intake.hertests")} closable>
        Do the antibiotic strip test before this milk goes in the can.
      </Alert>
      <Sec>Stop 2 of 18 · is this the farmer?</Sec>
      <FarmerCard initials="EN" name="Esther Njeri" sub="M-0405 · Magumu · Route 2" facts={[["Usual morning", "24 L"], ["Last delivery", "Tue 8 Dec · 23.5 L"], ["Last grade", "B · KSh 62.50 / L"], ["Paid by", "M-Pesa"]]} />
      <div className="spacer" />
      <div className="actions">
        <Button onClick={() => ctx.go("tests.strip", { stripStart: Date.now(), strip: null })}>Yes, record milk</Button>
        <Button kind="tertiary" onClick={() => ctx.go("route.search", { search: "Esther" })}>Not this farmer</Button>
      </div>
    </>,
  }),

  "intake.hertests": (ctx) => ({
    time: "6:18", bar: bar("Esther Njeri", "M-0405 · past tests", "intake.flagged"), nav: "route",
    body: <>
      <Sync>Synced 06:10 · tests saved for offline</Sync>
      <P>Failed antibiotics at the centre on 2 Dec, passed the strip on 8 Dec. Test again before her milk goes in the can.</P>
      <Sec>Last 30 days · 3 of 6 tests</Sec>
      <div className="li-list">
        <ListItem icon="test-tube" badge={["success", "Passed"]} title="Antibiotic strip" sub="Tue 8 Dec · farm gate · Daniel" meta="23.5 L" />
        <ListItem icon="test-tube" badge={["error", "Failed"]} title="Antibiotics (beta-lactam)" sub="Wed 2 Dec · Njabini centre · rejected" meta="23.0 L" />
        <ListItem icon="drop" badge={["success", "Passed"]} title="Alcohol test" sub="Tue 1 Dec · farm gate · Daniel" meta="24.0 L" />
      </div>
      <div className="spacer" />
      <Button onClick={() => ctx.go("tests.strip", { stripStart: Date.now(), strip: null })}>Do the strip test</Button>
    </>,
  }),

  "intake.litres": (ctx) => {
    const v = ctx.s.litres;
    const n = parseFloat(v);
    const ratio = n / 63;
    const valid = /^\d{1,3}(\.\d)?$/.test(v) && n > 0;
    const unusual = valid && ratio >= 1.5;
    const helper = !v ? "Up to one decimal place." : !valid ? "Up to one decimal place." : n === 63 ? "Same as her usual morning." : `${ratio < 0.7 ? "Less than" : "Close to"} her usual 63 L.`;
    const error = v && !/^\d{0,3}(\.\d?)?$/.test(v) ? "Use numbers, with up to one decimal place." :
      unusual ? (ratio >= 1.8 ? "About twice her usual 63 L. Check the can and the reading." : "Much more than her usual 63 L. Check the can and the reading.") : null;
    const next = () => ctx.go("tests.gate", { tests: { alcohol: "pending", lacto: "notrun", strip: "notrun", analyser: "notrun" }, litres: valid ? n.toFixed(1) : v });
    return {
      time: v ? "7:14" : "7:13", bar: bar("Record delivery", "Stop 8 · Wanjiru Kamau", "intake.confirm"), nav: "route",
      body: <>
        <Sync>Synced 07:10 · 7 deliveries sent</Sync>
        <Sec>Step 1 of 3 · Litres</Sec>
        <Who initials="WK" title={W.title} sub="Usually 63 L in the morning" />
        <TextField label="Litres in the can" value={v} unit="Litres" short inputMode="decimal" autoFocus
          onChange={(x) => ctx.set({ litres: x.replace(",", ".") })} helper={helper} error={error} />
        <div className="spacer" />
        <div className="actions">
          {unusual ? <>
            <Button onClick={next}>It is right, next</Button>
            <Button kind="tertiary" onClick={() => ctx.set({ litres: "" })}>Change litres</Button>
          </> : <Button disabled={!valid} onClick={next}>Next: field tests</Button>}
        </div>
      </>,
    };
  },

  "intake.savedoffline": (ctx) => ({
    time: "7:58", bar: bar("Record delivery", "Stop 10 · Lucy Muthoni", "route.offline"), nav: "route",
    body: <>
      <Sync state="offline">No signal · saved on this device</Sync>
      <Hero title="38.0 L saved">Lucy Muthoni · M-0423 at 07:58. It sends by itself when there is signal; nothing else to do.</Hero>
      <div className="spacer" />
      <Button onClick={() => ctx.go("decide.acceptedoffline", {}, "fade")}>Next: field tests</Button>
    </>,
  }),
};

// ---------- 03. Field tests ----------
function AutoPass({ ctx }) {
  useEffect(() => {
    if (ctx.s.tests.alcohol !== "pending") return;
    const t = setTimeout(() => { haptic(10); ctx.set({ tests: { ...ctx.s.tests, alcohol: "pass" } }); }, 2600);
    return () => clearTimeout(t);
  }, [ctx.s.tests.alcohol]);
  return null;
}

function Countdown({ ctx }) {
  const total = 180; // 3 minutes, shown from 01:48 as in Figma; runs 6x fast in the prototype.
  const [left, setLeft] = useState(108);
  useEffect(() => {
    if (left <= 0) { haptic([20, 40, 20]); return; }
    const t = setTimeout(() => setLeft((x) => Math.max(0, x - 6)), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");
  const pct = Math.round(((total - left) / total) * 100);
  return <>
    <div className="countdown" aria-live="polite">{mm}:{ss}</div>
    <P muted style={{ textAlign: "center" }}>Strip in the milk at 06:18. Read it at 06:21.</P>
    <div className="pbar">
      <div className="head"><span>{left ? "Waiting for the strip" : "Ready to read"}</span><span>{pct}%</span></div>
      <div className="track"><div className="fill" style={{ width: `${pct}%` }} /></div>
    </div>
    <div className="spacer" />
    <div className="actions">
      <Button disabled={left > 0} onClick={() => ctx.go("tests.read", { strip: "positive" })}>Read the strip</Button>
      <Button kind="tertiary" onClick={() => ctx.back("intake.flagged")}>Cancel test</Button>
    </div>
  </>;
}

const TESTS = {
  alcohol: { icon: "drop", title: "Alcohol test", pending: "Mixed at 68%, waiting", pass: "Clear at 68%" },
  lacto: { icon: "scales", title: "Lactometer", pass: "1.029 at 20 °C" },
  strip: { icon: "test-tube", title: "Antibiotic strip", pass: "Negative, two lines" },
  analyser: { icon: "gauge", title: "Analyser", pass: "BF 4.1 · P 3.3 · SNF 8.6" },
};

export const tests = {
  "tests.gate": (ctx) => {
    const t = ctx.s.tests;
    const all = Object.values(t).every((x) => x === "pass");
    const tap = (k) => () => {
      if (k === "analyser") return ctx.go("tests.analyser", { analyser: "searching" });
      if (t[k] === "notrun") { haptic(8); ctx.set({ tests: { ...t, [k]: "pass" } }); }
    };
    return {
      time: all ? "7:17" : "7:15", bar: bar("Field tests", "Stop 8 · Wanjiru Kamau", "intake.litres"), nav: "route",
      body: <>
        <AutoPass ctx={ctx} />
        <Sync>{all ? "Synced 07:17 · 7 deliveries sent" : "Synced 07:10 · 7 deliveries sent"}</Sync>
        <Sec>Step 2 of 3 · Tests</Sec>
        <Who initials="WK" title={W.title} sub={`${ctx.s.litres || "63.0"} L in the can`} />
        <Card className="tight">
          <TestRow icon="eye" title="Smell, colour, look" sub="Normal" result="pass" />
          {Object.entries(TESTS).map(([k, d]) => (
            <TestRow key={k} icon={d.icon} title={d.title} result={t[k]} onClick={t[k] === "pass" || t[k] === "pending" ? undefined : tap(k)}
              sub={t[k] === "pass" ? d.pass : t[k] === "pending" ? d.pending : "Not done yet"} />
          ))}
        </Card>
        <div className="spacer" />
        <Button disabled={!all} onClick={() => ctx.go("decide.accept")}>Next: accept or reject</Button>
      </>,
    };
  },

  "tests.strip": (ctx) => ({
    time: "6:19", bar: bar("Field tests", "Stop 2 · Esther Njeri", "intake.flagged"), nav: "route",
    body: <>
      <Sync>Synced 06:10 · tests saved for offline</Sync>
      <Sec>Antibiotic strip</Sec>
      <Who initials="EN" title={E.title} sub="Flagged: antibiotics on 2 Dec" />
      <Countdown key={ctx.s.stripStart} ctx={ctx} />
    </>,
  }),

  "tests.read": (ctx) => ({
    time: "6:21", bar: bar("Field tests", "Stop 2 · Esther Njeri", "tests.strip"), nav: "route",
    body: <>
      <Sync>Synced 06:10 · tests saved for offline</Sync>
      <Sec>Antibiotic strip · what do you see?</Sec>
      <Who initials="EN" title={E.title} sub="Strip in at 06:18" />
      <div className="stack-12" role="radiogroup">
        <Choice icon="check-circle" title="Negative" sub="Two lines: no antibiotics found" on={ctx.s.strip === "negative"} onClick={() => ctx.set({ strip: "negative" })} />
        <Choice icon="x-circle" title="Positive" sub="One line: antibiotics in the milk" on={ctx.s.strip === "positive"} onClick={() => ctx.set({ strip: "positive" })} />
      </div>
      <div className="spacer" />
      <Button disabled={!ctx.s.strip} onClick={() => ctx.s.strip === "positive" ? ctx.go("tests.positive", {}, "fade") : ctx.toast("The negative result path isn’t drawn yet")}>Save result</Button>
    </>,
  }),

  "tests.positive": (ctx) => ({
    time: "6:21", bar: bar("Field tests", "Stop 2 · Esther Njeri", "tests.read"), nav: "route",
    body: <>
      <Sync>Synced 06:10 · tests saved for offline</Sync>
      <Alert tone="error" title="Antibiotics found" closable>Do not pour this milk into the can. Reject it and tell Esther why.</Alert>
      <Who initials="EN" title={E.title} sub="24.0 L · strip read at 06:21" />
      <Card className="tight">
        <TestRow icon="eye" title="Smell, colour, look" sub="Normal" result="pass" />
        <TestRow icon="test-tube" title="Antibiotic strip" sub="Positive, one line" result="fail" />
      </Card>
      <div className="spacer" />
      <div className="actions">
        <Button kind="danger" onClick={() => ctx.go("decide.reject", { rejectReason: "Antibiotics" })}>Reject delivery</Button>
        <Button kind="tertiary" onClick={() => ctx.go("tests.strip", { stripStart: Date.now(), strip: null })}>Test again</Button>
      </div>
    </>,
  }),
};

// Portable analyser: searching pairs by itself after a moment (PairTimer); demo panel can force "Could not pair".
tests["tests.analyser"] = (ctx) => {
  const st = ctx.s.analyser;
  const head = {
    searching: { chip: "", icon: "bluetooth", t: "Looking for the analyser", s: "Switch the analyser on and keep it within 2 metres.", badge: ["pending", "Searching"] },
    paired: { chip: "ok", icon: "bluetooth-connected", t: "Paired with MA-0412", s: "Readings fill in automatically. Edit any value to override.", badge: ["success", "Paired"] },
    failed: { chip: "err", icon: "bluetooth-x", t: "Could not pair", s: "Check the analyser is on and not paired to another phone.", badge: ["error", "Failed"] },
  }[st];
  const r = ctx.s.readings;
  const save = () => { ctx.back("tests.gate", { tests: { ...ctx.s.tests, analyser: "pass" } }); };
  return {
    time: st === "paired" ? "7:17" : "7:16", bar: bar("Field tests", "Stop 8 · Wanjiru Kamau", "tests.gate"), nav: "route",
    body: <>
      {st === "searching" && <PairTimer ctx={ctx} />}
      <Sync>Synced 07:10 · 7 deliveries sent</Sync>
      <Sec>Analyser readings</Sec>
      <Card className={`pair ${st === "paired" ? "ok" : ""}`}>
        <div className="head">
          <div className={`icon-chip ${head.chip || "neutral"} ${st === "searching" ? "pulse" : ""}`} style={{ width: 40, height: 40 }}><Icon name={head.icon} size={20} /></div>
          <div><div className="t">{head.t}</div><div className="s">{head.s}</div></div>
        </div>
        <div className="foot">
          <Badge tone={head.badge[0]}>{head.badge[1]}</Badge>
          {st === "searching" && <Button kind="tertiary" hug onClick={() => ctx.back("tests.gate")}>Cancel</Button>}
          {st === "paired" && <Button kind="secondary" hug onClick={() => ctx.set({ analyser: "failed" })}>Disconnect</Button>}
          {st === "failed" && <Button hug onClick={() => ctx.set({ analyser: "searching" })}>Try again</Button>}
        </div>
      </Card>
      {st === "searching" && <>
        <P muted>Readings fill in by themselves once the analyser is paired.</P>
        <div className="spacer" />
        <Button kind="tertiary" onClick={() => ctx.set({ analyser: "failed" })}>Type the readings instead</Button>
      </>}
      {st !== "searching" && <>
        {st === "failed" && <P muted>Type the readings from the analyser screen.</P>}
        <div className="row2">
          {[["bf", "Butterfat"], ["p", "Protein"], ["snf", "SNF"], ["w", "Added water"]].map(([k, l]) => (
            <div className="field reading" key={k}>
              <label htmlFor={`rd-${k}`}>{l}</label>
              <div className="box"><input id={`rd-${k}`} inputMode="decimal" value={r[k]} onChange={(e) => ctx.set({ readings: { ...r, [k]: e.target.value } })} /><span className="unit">%</span></div>
              <div className="src"><Icon name={st === "paired" ? "bluetooth" : "pencil-simple"} size={14} />{st === "paired" ? "Bluetooth · 07:17" : "Typed in"}</div>
            </div>
          ))}
        </div>
        {st === "paired" && <P muted>Tap a reading to change it.</P>}
        <div className="spacer" />
        <Button onClick={save}>Save readings</Button>
      </>}
    </>,
  };
};

function PairTimer({ ctx }) {
  useEffect(() => { const t = setTimeout(() => { haptic([10, 30, 10]); ctx.set({ analyser: "paired" }); }, 2400); return () => clearTimeout(t); }, []);
  return null;
}

// ---------- 04. Accept or reject ----------
const rejectSheet = (ctx) => ctx.s.sheet === "reject" && (
  <Sheet title="Why reject this milk?" sub="Esther Njeri · M-0405 · 24.0 L" actions={<>
    <Button kind="tertiary" hug onClick={() => ctx.set({ sheet: null })}>Cancel</Button>
    <Button kind="danger" hug onClick={() => ctx.go("decide.rejected", { sheet: null }, "fade")}>Reject and send SMS</Button>
  </>}>
    <div className="stack-12">
      <P muted>The reason goes in the farmer’s SMS and the record.</P>
      <Chips>
        {["Antibiotics", "Alcohol test", "Added water", "Smell or colour", "Low density", "Dirty can"].map((r) => (
          <Chip key={r} on={ctx.s.rejectReason === r} onClick={() => ctx.set({ rejectReason: r })}>{r}</Chip>
        ))}
      </Chips>
    </div>
  </Sheet>
);

export const decide = {
  "decide.accept": (ctx) => {
    const l = parseFloat(ctx.s.litres) || 63;
    const pay = (l * 65).toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const sms = `Maziwa Bora: ${l.toFixed(1)} L received at the gate 9 Dec 07:17. Grade A, KSh 65.00 per L, KSh ${pay}. Asante.`;
    return {
      time: "7:17", bar: bar("Accept or reject", "Stop 8 · Wanjiru Kamau", "tests.gate"), nav: "route",
      body: <>
        <Sync>Synced 07:10 · 7 deliveries sent</Sync>
        <Sec>Step 3 of 3 · Accept or reject</Sec>
        <Who initials="WK" title={W.title} sub="Stop 8 · all 5 tests passed" />
        <Card>
          <div><Badge tone="success">Grade A</Badge></div>
          <Facts rows={[["Litres", `${l.toFixed(1)} L`], ["Price", "KSh 65.00 / L"], ["Pay for this delivery", `KSh ${pay}`]]} />
        </Card>
        <Sms text={sms} meta={`${sms.length} characters · 1 SMS`} />
        <div className="spacer" />
        <div className="actions">
          <Button onClick={() => ctx.go("decide.accepted", { paid: pay, acceptedL: l.toFixed(1) }, "fade")}>Accept and send receipt</Button>
          <Button kind="tertiary" onClick={() => ctx.toast("Rejecting Wanjiru’s milk isn’t drawn; see Esther Njeri at stop 2")}>Reject instead</Button>
        </div>
      </>,
    };
  },

  "decide.accepted": (ctx) => ({
    time: "7:18", bar: bar("Accept or reject", "Stop 8 · Wanjiru Kamau", "decide.accept"), nav: "route", celebrate: true,
    body: <>
      <Sync>Synced 07:18 · 8 deliveries sent</Sync>
      <Hero title={`${ctx.s.acceptedL || "63.0"} L accepted`}>Receipt sent to Wanjiru by SMS at 07:18. Grade A, KSh {ctx.s.paid || "4,095.00"}.</Hero>
      <div className="spacer" />
      <Button onClick={() => ctx.tab("route", "route.offline", { routeList: "route.offline" })}>Next stop: John Kamande</Button>
    </>,
  }),

  "decide.reject": (ctx) => ({
    time: "6:21", bar: bar("Accept or reject", "Stop 2 · Esther Njeri", "tests.positive"), nav: "route",
    body: <>
      <Sync>Synced 06:10 · route saved for offline</Sync>
      <Sec>Step 3 of 3 · Accept or reject</Sec>
      <Who initials="EN" title={E.title} sub="Stop 2 · antibiotic strip positive" />
      <Card>
        <div><Badge tone="error">Rejected</Badge></div>
        <Facts rows={[["Litres", "24.0 L"], ["Failed test", "Antibiotic strip"], ["Pay for this delivery", "KSh 0.00"]]} />
      </Card>
      <Sms rejection text="Maziwa Bora: 24.0 L not collected 9 Dec 06:21. Antibiotics found in the strip test. Keep milk from treated cows out until withdrawal ends. Help 0709 118 200." meta="157 characters · 1 SMS" />
      <div className="spacer" />
      <div className="actions">
        <Button kind="danger" onClick={() => ctx.set({ sheet: "reject" })}>Reject delivery</Button>
        <Button kind="tertiary" onClick={() => ctx.go("tests.strip", { stripStart: Date.now(), strip: null })}>Test again</Button>
      </div>
    </>,
    sheet: rejectSheet(ctx),
  }),

  "decide.rejected": (ctx) => ({
    time: "6:22", bar: bar("Accept or reject", "Stop 2 · Esther Njeri", "decide.reject"), nav: "route",
    body: <>
      <Sync>Synced 06:22 · rejection and SMS sent</Sync>
      <Hero icon="x-circle" tone="err" title="24.0 L rejected">Esther keeps the milk. The SMS with the reason went out at 06:22.</Hero>
      <div className="spacer" />
      <Button onClick={() => ctx.tab("route", "route.onroute", { routeList: "route.onroute" })}>Next stop: James Kiarie</Button>
    </>,
  }),

  "decide.acceptedoffline": (ctx) => ({
    time: "7:59", bar: bar("Accept or reject", "Stop 10 · Lucy Muthoni", "intake.savedoffline"), nav: "route", celebrate: true,
    body: <>
      <Sync state="offline" onClick={() => ctx.go("sync.queue", { syncState: "waiting" })}>No signal · 1 delivery waiting</Sync>
      <Hero title="38.0 L accepted">Saved on this device. Lucy’s receipt SMS goes when there is signal.</Hero>
      <div className="spacer" />
      <Button onClick={() => ctx.tab("route", "route.backonline", { routeList: "route.backonline" })}>Next stop: Samuel Gitau</Button>
    </>,
  }),
};

// ---------- 05. Test history ----------
function Trend() {
  const v = [["4.0", "Jun"], ["4.1", "Jul"], ["4.0", "Aug"], ["4.1", "Sep"], ["4.0", "Oct"], ["4.1", "Nov"]];
  return (
    <Card className="trend">
      <div className="head"><span className="t-body-sb2">Butterfat, last 6 tests</span><span className="delta"><Icon name="minus" size={14} />0.0</span></div>
      <div className="bars">{v.map(([n], i) => <i key={i} style={{ height: n === "4.1" ? 52 : 46, animationDelay: `${i * 60}ms` }} />)}</div>
      <div className="labels">{v.map(([n, m]) => <div key={m}><b>{n}</b><span>{m}</span></div>)}</div>
      <div className="t-body-r3 muted">Butterfat steady at 4.0 to 4.1%. Grade A all season.</div>
    </Card>
  );
}

const SourceChips = ({ ctx, value, on }) => (
  <Chips scroll>
    {["All", "Farm gate", "Centre", "Lab"].map((c) => (
      <Chip key={c} on={value === c} onClick={() => on ? on(c) : ctx.toast(`${c} filter isn’t drawn for this farmer`)}>{c}</Chip>
    ))}
  </Chips>
);

export const history = {
  "history.wanjiru": (ctx) => {
    const lab = ctx.s.historyFilter === "Lab";
    return {
      time: lab ? "7:21" : "7:20", bar: bar("Test history", "Wanjiru Kamau · M-0412", ctx.s.historyBack || "farmers.record"), nav: "farmers",
      body: <>
        <Sync>Synced 07:18 · 8 deliveries sent</Sync>
        <Who initials="WK" title={W.title} sub={lab ? "Magumu · Route 2 · 3 lab tests in 90 days" : "Magumu · Route 2 · 14 tests in 90 days"} />
        <SourceChips ctx={ctx} value={lab ? "Lab" : "All"} on={(c) => c === "All" || c === "Lab" ? ctx.set({ historyFilter: c }) : ctx.toast(`${c} filter isn’t drawn yet`)} />
        {lab ? <>
          <P muted>Lab tests come monthly from the cooperative lab in Ol Kalou.</P>
          <Card className="tight">
            <TestRow icon="flask" title="Bacterial count · lab" sub="28 Nov · band 1" result="pass" />
            <TestRow icon="flask" title="Somatic cells · lab" sub="28 Nov · 180,000 per ml" result="pass" />
            <TestRow icon="test-tube" title="Antibiotics · lab" sub="28 Nov · none found" result="pass" />
          </Card>
        </> : <>
          <Trend />
          <Card className="tight">
            <TestRow icon="gauge" title="Analyser · farm gate" sub="Today · BF 4.1 · SNF 8.6" result="pass" />
            <TestRow icon="flask" title="Butterfat · centre" sub="2 Dec · 4.0% · Grade A" result="pass" />
          </Card>
        </>}
      </>,
    };
  },

  "history.esther": (ctx) => ({
    time: "6:23", bar: bar("Test history", "Esther Njeri · M-0405", ctx.s.historyBack || "farmers.list"), nav: "farmers",
    body: <>
      <Sync>Synced 06:22 · rejection and SMS sent</Sync>
      <Alert tone="warning" title="Antibiotics twice in 7 days" closable>Likely a treated cow milked before the withdrawal ended. An extension visit is planned.</Alert>
      <Who initials="EN" title={E.title} sub="Magumu · Route 2 · 12 tests in 90 days" />
      <SourceChips ctx={ctx} value="All" />
      <Card className="tight">
        <TestRow icon="test-tube" title="Strip · farm gate" sub="Today 06:21 · positive" result="fail" />
        <TestRow icon="test-tube" title="Strip · farm gate" sub="8 Dec · negative" result="pass" />
        <TestRow icon="test-tube" title="Antibiotics · centre" sub="2 Dec · beta-lactam found" result="fail" />
      </Card>
    </>,
  }),

  "history.lucy": (ctx) => ({
    time: "8:00", bar: bar("Test history", "Lucy Muthoni · M-0423", "farmers.list"), nav: "farmers",
    body: <>
      <Sync state="offline">No signal · history saved on this device</Sync>
      <Who initials="LM" title="Lucy Muthoni · M-0423" sub="Kanjuiri · Route 2 · joined October" />
      <SourceChips ctx={ctx} value="Lab" />
      <Empty icon="magnifying-glass" title="No lab tests yet">Her first lab test is due with the December samples.</Empty>
    </>,
  }),
};

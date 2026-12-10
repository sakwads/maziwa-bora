// Grace N., Njabini clerk: 01. Intake, 02. Centre day view, 03. Farmer record (04 Dashboard).
import { useEffect, useState } from "react";
import { A, AlertBox, Avatar, Badge, Button, Check, ChartCard, DLine, Empty, Field, Icon, IconBtn, Kpi, Line, PBar, QRow, Radio, RowActs, Seg, Skel, SkelTable, Sms, Stepper, SyncBar, Table, Tabs, TFoot, Toolbar, Two, Breakdown } from "../ui.jsx";
import { Drawer, Modal } from "../overlays.jsx";

const STEPS = ["Farmer and litres", "Quality tests", "Decision"];
const intakeInfo = { active: "Deliveries", crumbs: [["Deliveries", "dayview.deliveries"], "New delivery"], title: "New delivery", desc: "Njabini Centre · Morning session · Tue 9 Dec 2026" };
const L = (ctx) => (parseFloat(ctx.s.litres) || 63).toFixed(1);

// ---------- 01. Intake ----------
const LOOKUP = [
  ["WK", "Wanjiru Kamau", "M-0412 · Njabini", ["success", "Active"]],
  ["JK", "Joseph Kamau", "M-0418 · Njabini", ["success", "Active"]],
  ["WM", "Wanjiru Mwangi", "M-0733 · Ol Kalou", ["warning", "On hold"]],
  ["PN", "Peter Njoroge", "M-0157 · Njabini", ["success", "Active"]],
  ["MW", "Mary Wambui", "M-0233 · Njabini", ["success", "Active"]],
  ["EW", "Esther Wanjiku", "M-0611 · Njabini", ["success", "Active"]],
];

export const intake = {
  "intake.find": (ctx) => {
    const q = ctx.s.lookup.trim().toLowerCase();
    const res = q ? LOOKUP.filter((r) => (r[1] + r[2]).toLowerCase().includes(q)).slice(0, 3) : [];
    return { ...intakeInfo, body: <>
      <Stepper steps={STEPS} at={0} />
      <div className="narrow">
        <label className="field"><span className="sr-only" style={{ position: "absolute", left: -9999 }}>Find a farmer</span>
          <span className="box" style={{ height: 48, paddingLeft: 14, gap: 8 }}><Icon name="magnifying-glass" size={20} />
            <input autoFocus value={ctx.s.lookup} placeholder="Member number, phone or name" onChange={(e) => ctx.set({ lookup: e.target.value })} aria-label="Find a farmer" /></span></label>
        {q && (res.length ? (
          <div className="card" style={{ padding: 8, gap: 4 }}>
            {res.map(([ini, n, sub, b], i) => (
              <button key={n} className="choice" style={{ border: 0, background: i === 0 ? "var(--surface-low)" : undefined, alignItems: "center" }}
                onClick={() => n === "Wanjiru Kamau" ? ctx.go("intake.litres") : ctx.toast("Only Wanjiru Kamau’s delivery is drawn in this prototype")}>
                <Avatar initials={ini} size={32} /><span style={{ flex: 1 }}><div className="t">{n}</div><div className="s" style={{ fontFamily: "var(--font-mono)" }}>{sub}</div></span><Badge tone={b[0]}>{b[1]}</Badge>
              </button>
            ))}
          </div>
        ) : (
          <div className="card">
            <div className="t-body-sb2">No farmer matches {ctx.s.lookup}.</div>
            <div className="muted t-body-r2">Check the number or try the phone number. New members are registered at the cooperative office.</div>
            <div><A onClick={() => ctx.set({ lookup: "0712" })}>Search by phone number instead</A></div>
          </div>
        ))}
      </div>
    </> };
  },

  "intake.litres": (ctx) => ({ ...intakeInfo, body: <>
    <Stepper steps={STEPS} at={0} />
    <div className="narrow">
      <div className="card">
        <div className="h6">Farmer and litres</div>
        <div className="field"><span className="lab">Farmer</span>
          <div className="choice" style={{ background: "var(--surface-low)", alignItems: "center" }}><Avatar initials="WK" size={32} />
            <span style={{ flex: 1 }}><div className="t">Wanjiru Kamau</div><div className="s" style={{ fontFamily: "var(--font-mono)" }}>M-0412 · Njabini Centre</div></span><Badge tone="success">Active</Badge></div></div>
        <div className="field"><span className="lab">Session</span><div><Seg options={["Morning", "Evening"]} value={ctx.s.session} onChange={(v) => ctx.set({ session: v })} /></div></div>
        <Field label="Litres received" value={ctx.s.litres} onChange={(v) => ctx.set({ litres: v.replace(",", ".") })} unit="Litres" short inputMode="decimal" />
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <Button kind="tertiary" onClick={() => ctx.back("dayview.deliveries")}>Cancel</Button>
          <Button disabled={!(parseFloat(ctx.s.litres) > 0)} onClick={() => ctx.go("intake.tests")}>Save and test</Button>
        </div>
      </div>
    </div>
  </> }),

  "intake.tests": (ctx) => {
    const v = ctx.s.testsVariant, manual = v === "manual", failed = v === "failed";
    const R = ctx.s.readings;
    return { ...intakeInfo, body: <>
      <Stepper steps={STEPS} at={1} />
      {manual && <SyncBar state="offline" text="Offline · saved on this device" />}
      <div className="grid2">
        <div className="card">
          <h3>Field tests</h3>
          <div>
            <QRow test="Organoleptic check" desc="Smell, colour and look" value="Normal" result="Pass" />
            <QRow test="Alcohol test" desc="68% ethanol, no clotting" value="Negative" result="Pass" />
            <QRow test="Lactometer" desc="Density at 20 °C" value="1.029 g/mL" result="Pass" />
            <button style={{ width: "100%", textAlign: "left" }} title="Click to switch the strip result" onClick={() => ctx.set({ testsVariant: failed ? "analyser" : "failed" })}>
              <QRow test="Antibiotic strip" desc={failed ? "Beta-lactam strip, test line seen" : "Beta-lactam and tetracycline strip"} value={failed ? "Positive" : "Negative"} result={failed ? "Fail" : "Pass"} />
            </button>
          </div>
        </div>
        <div className="card">
          <h3>{manual ? "Readings (typed in, no analyser at this centre)" : "Analyser readings"}</h3>
          <div className="fgrid">
            {[["bf", "Butterfat"], ["p", "Protein"], ["snf", "SNF"], ["w", "Added water"]].map(([k, l]) => (
              <Field key={k} label={l} value={R[k]} unit="%" inputMode="decimal" onChange={(x) => ctx.set({ readings: { ...R, [k]: x } })}
                right={<Badge tone={manual ? "neutral" : "info"} icon={manual ? false : "info"}>{manual ? "Typed in" : "Analyser"}</Badge>}
                helper={manual ? "Enter the reading from the paper slip." : "Filled at 07:42. Edit to override."} />
            ))}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
        <Button kind="tertiary" onClick={() => ctx.back("intake.litres")}>Back</Button>
        <Button onClick={() => ctx.go("intake.decision", { decision: failed ? "rejecting" : "undecided", reason: "Antibiotic residue" })}>{manual ? "Save and continue" : "Continue to decision"}</Button>
      </div>
    </> };
  },

  "intake.decision": (ctx) => {
    const d = ctx.s.decision, l = L(ctx), failed = ctx.s.testsVariant === "failed" || d === "rejecting" || d === "rejected";
    const pay = "Grade A · KSh 65.00 / L · All tests passed";
    const why = `${ctx.s.reason || "Antibiotic residue"} test positive · KSh 0.00 / L`.replace("residue test", "residue test");
    const reasonLow = (ctx.s.reason || "Antibiotic residue").toLowerCase();
    const smsAcc = `Maziwa Bora: ${l} L received at Njabini 9 Dec. Grade A, KSh 65.00 per L. Thank you.`;
    const smsRej = `Maziwa Bora: ${l} L rejected at Njabini 9 Dec. Reason: ${reasonLow}. Ask at your centre for help.`;
    const done = d === "accepted" || d === "rejected";
    return { ...intakeInfo, body: <>
      <Stepper steps={STEPS} at={done ? 3 : 2} />
      <div className="narrow">
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
            <div><div className="t-body-sb1">Njabini Centre · Farmer 0412 · {l} L</div>
              <div className="muted t-body-r2">{d === "undecided" || d === "accepted" ? pay : (reasonLow === "antibiotic residue" ? "Antibiotic residue test positive · KSh 0.00 / L" : `${ctx.s.reason} · KSh 0.00 / L`)}</div></div>
            {done && <Badge tone={d === "accepted" ? "success" : "error"}>{d === "accepted" ? "Accepted" : "Rejected"}</Badge>}
          </div>
          {d === "rejecting" && <div className="field"><span className="lab">Reason for rejecting (required)</span>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{["Antibiotic residue", "Alcohol positive", "Sour smell", "Added water", "Too warm", "Other"].map((r) => (
              <button key={r} className={`fchip ${ctx.s.reason === r ? "on" : ""}`} style={{ fontSize: 14, height: 36 }} onClick={() => ctx.set({ reason: r })}>{ctx.s.reason === r && <Icon name="check" size={16} />}{r}</button>))}</div></div>}
          {d === "accepted" && <div className="muted t-body-r2">SMS receipt queued for the farmer with litres, results and price per litre.</div>}
          {d === "rejected" && <div className="muted t-body-r2">SMS queued: milk rejected, reason {ctx.s.reason}. Nothing is added to this month’s pay.</div>}
          <Sms meta={d === "undecided" ? "SMS if accepted" : d === "rejecting" ? "SMS on rejection" : "SMS to farmer"} text={d === "undecided" || d === "accepted" ? smsAcc : smsRej}
            n={`${(d === "undecided" || d === "accepted" ? smsAcc : smsRej).length} characters · 1 SMS`} />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            {d === "undecided" && <><Button kind="secondary" onClick={() => ctx.set({ decision: "rejecting" })}>Reject</Button><Button onClick={() => ctx.set({ decision: "accepted" })}>Accept milk</Button></>}
            {d === "rejecting" && <><Button kind="tertiary" onClick={() => ctx.set({ decision: failed && ctx.s.testsVariant === "failed" ? "rejecting" : "undecided" })}>Back</Button><Button kind="danger" disabled={!ctx.s.reason} onClick={() => ctx.set({ decision: "rejected" })}>Confirm rejection</Button></>}
            {done && <Button kind="tertiary" onClick={() => ctx.set({ decision: d === "accepted" ? "undecided" : "rejecting" })}>Undo</Button>}
          </div>
        </div>
      </div>
    </> };
  },
};

// ---------- 02. Centre day view ----------
const HOURS = [["06:00", 320], ["07:00", 780], ["08:00", 910], ["09:00", 640], ["10:00", 520], ["11:00 (now)", 242]];
function LitresByHour() {
  return (
    <div className="cols" style={{ gridTemplateColumns: "repeat(6, 1fr)", height: 220 }}>
      {HOURS.map(([h, v], i) => (
        <div className="col" key={h}>
          <span className="v">{v} L{i === 5 ? " so far" : ""}</span>
          <div className={`bar ${i === 5 ? "part" : "brand"}`} style={{ height: (v / 910) * 150, width: 56, animationDelay: `${i * 60}ms` }} />
          <span className="lab">{h}</span>
        </div>
      ))}
    </div>
  );
}
function Cooler({ name, temp, hot }) {
  return (
    <div className="card tight" style={hot ? { borderColor: "var(--status-error-border)", borderWidth: 2 } : undefined}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon name="thermometer" size={20} /><span className="t-body-sb2" style={{ flex: 1 }}>{name}</span><Badge tone={hot ? "error" : "success"}>{hot ? "Too warm" : "Normal"}</Badge></div>
      <span style={{ font: "600 32px/40px var(--font-display)", color: hot ? "var(--status-error-text)" : undefined }}>{temp}</span>
      <span className="muted t-body-r3">Safe range 2 to 4 °C · Updated 10:42</span>
    </div>
  );
}

const DELIVERIES = [
  ["10:41", "Wanjiru Kamau", "M-0412", "63.0 L", "A", "acc"], ["10:36", "Peter Njoroge", "M-0157", "41.5 L", "B", "acc"],
  ["10:29", "Joseph Kamau", "M-0418", "28.0 L", "—", "Alcohol positive"], ["10:22", "Mary Wambui", "M-0233", "55.0 L", "A", "acc"],
  ["10:15", "Samuel Kariuki", "M-0390", "37.5 L", "C", "acc"], ["10:09", "Esther Wanjiku", "M-0611", "22.0 L", "B", "acc"],
  ["10:02", "David Mwangi", "M-0702", "48.0 L", "A", "acc"], ["09:55", "Francis Kimani", "M-0322", "52.0 L", "A", "acc"],
  ["09:51", "Jane Wangari", "M-0514", "33.5 L", "B", "acc"], ["09:47", "Ann Nyokabi", "M-0526", "34.0 L", "—", "Antibiotic residue"],
];
const REJECTED = [
  ["10:29", "Joseph Kamau", "M-0418", "28.0 L", "—", "Alcohol positive"], ["09:47", "Ann Nyokabi", "M-0526", "34.0 L", "—", "Antibiotic residue"],
  ["09:12", "Daniel Gitau", "M-0288", "46.0 L", "—", "Added water"], ["08:40", "Lucy Wairimu", "M-0675", "18.5 L", "—", "Sour smell"],
  ["07:55", "John Mburu", "M-0134", "30.0 L", "—", "Alcohol positive"], ["06:48", "Rose Njeri", "M-0459", "25.0 L", "—", "Too warm"],
];
const result = (r) => r === "acc" ? <Badge tone="success">Accepted</Badge> : <span className="stack8" style={{ gap: 2, alignItems: "flex-start" }}><Badge tone="error">Rejected</Badge><span className="muted t-body-r3">{r}</span></span>;
const syncCell = (t) => t === "q" ? <span className="stack8" style={{ gap: 2, alignItems: "flex-start" }}><Badge tone="warning">Queued</Badge><span className="muted t-body-r3">Waiting for signal</span></span>
  : t === "c" ? <span className="stack8" style={{ gap: 2, alignItems: "flex-start" }}><Badge tone="error">Conflict</Badge><span className="muted t-body-r3">Edited on two devices</span></span>
  : <Badge tone="success">Synced</Badge>;

const SYNC = {
  waiting: ["waiting", "3 deliveries wait for a signal", "Last tried 10:42 · retries every 5 minutes", "Sync now"],
  syncing: ["syncing", "Syncing 2 of 3 deliveries", "Started 10:44", { label: "Syncing…", disabled: true }],
  failed: ["offline", "Offline · 3 saved on this device", "Failed 10:44 · next try 10:49", "Try again"],
  done: ["attention", "1 delivery needs resolving", "Synced 10:44 · 2 of 3 sent", null],
  allsynced: ["synced", "Synced 10:46 · all deliveries are saved", "Last synced 10:46", null],
};

function Timer({ ms, run }) { useEffect(() => { const t = setTimeout(run, ms); return () => clearTimeout(t); }, []); return null; }

export const dayview = {
  "dayview.overview": (ctx) => {
    const v = ctx.s.dayVariant;
    const loading = v === "loading";
    const off = v === "offline";
    return {
      active: "Overview", crumbs: [["Overview", null], "Njabini Centre"], title: "Njabini Centre today", desc: "Tue 9 Dec 2026 · Morning session, open since 06:00",
      actions: [{ kind: "secondary", icon: "download-simple", label: "Export day", on: () => ctx.toast("Day export isn’t drawn yet") }, { icon: "truck", label: "New delivery", on: () => ctx.go("intake.find", { lookup: "Wanjiru", decision: "undecided", testsVariant: "analyser" }) }],
      alert: v === "cooler" && { tone: "error", title: "Cooler 2 is too warm", body: "7.2 °C since 10:38. Check the cooler and hold its milk until it is back under 4 °C." },
      body: <>
        {loading && <Timer ms={1400} run={() => ctx.set({ dayVariant: "morning" })} />}
        {off ? <SyncBar state="offline" text="Offline · 5 saved on this device" right="Lost signal 09:58 · next try 10:47" action="Try again" onAction={() => ctx.set({ dayVariant: "morning" })} />
          : <SyncBar text="Synced 10:42 · all deliveries are saved" right="Last synced 10:42" />}
        <div className="grid4">
          {loading ? [0, 1, 2, 3].map((i) => <div className="tile" key={i}><Skel h={16} w="50%" /><Skel h={40} w="70%" /><Skel h={14} w="60%" /></div>) : <>
            <Kpi label="Litres in today" value="3,412 L" delta="+4.2%" trend="up" tone="good" sub="vs yesterday at this time" />
            <Kpi label="Deliveries" value="142" delta="+6" trend="up" tone="good" sub="vs yesterday at this time" />
            <Kpi label="Rejected" value="6 · 1.8%" delta="−0.4 pts" trend="down" tone="good" sub="vs yesterday at this time" />
            <Kpi label="Average butterfat" value="3.9%" delta="+0.1 pts" trend="up" tone="good" sub="vs yesterday at this time" />
          </>}
        </div>
        <div className="split">
          {loading ? <div className="card"><Skel h={20} w="30%" /><Skel h={220} /></div> :
            <ChartCard ctx={ctx} flag={false} title="Litres by hour" sub="Njabini Centre · Tue 9 Dec · morning session" takeaway="Deliveries peaked at 08:00 with 910 L." foot={off ? "Saved on this device · last synced 09:58" : "Synced 10:42 · Njabini Centre"}>
              <LitresByHour />
            </ChartCard>}
          <div className="stack">
            {loading ? [0, 1].map((i) => <div className="card tight" key={i}><Skel h={16} w="40%" /><Skel h={36} w="50%" /></div>) : <>
              <Cooler name="Cooler 1" temp="3.6 °C" />
              <Cooler name="Cooler 2" temp={v === "cooler" ? "7.2 °C" : "3.8 °C"} hot={v === "cooler"} />
            </>}
          </div>
        </div>
      </>,
    };
  },

  "dayview.deliveries": (ctx) => {
    const tab = ctx.s.dvTab, sy = ctx.s.dvSync;
    const [st, text, right, action] = SYNC[sy];
    const nNot = { waiting: 3, syncing: 3, failed: 3, done: 1, allsynced: 0 }[sy];
    const notRows = [["10:41", "Wanjiru Kamau", "M-0412", "63.0 L", "A", "acc", "q"], ["10:36", "Peter Njoroge", "M-0157", "41.5 L", "B", "acc", "q"], ["10:15", "Samuel Kariuki", "M-0390", "37.5 L", "C", "acc", "c"]].slice(sy === "done" ? 2 : 0, nNot ? 3 : 0);
    const src = tab === "rejected" ? REJECTED : tab === "notsynced" ? notRows : DELIVERIES;
    const q = ctx.s.dvSearch.trim().toLowerCase();
    const rows = src.filter((r) => !q || (r[1] + r[2]).toLowerCase().includes(q));
    const open = (r) => r[1] === "Joseph Kamau" ? ctx.set({ overlay: "detail" }) : r[1] === "Wanjiru Kamau" ? ctx.set({ overlay: "receipt", printer: 0 }) : ctx.toast("Only Joseph Kamau’s rejection and Wanjiru Kamau’s receipt are drawn");
    const startSync = () => { ctx.set({ dvSync: "syncing", alertKey: null }); };
    const alert = sy === "failed" ? { tone: "error", title: "Sync failed", body: "No connection to the server. Nothing is lost: all 3 deliveries are saved on this device." }
      : sy === "done" ? { tone: "success", title: "2 deliveries synced", body: "Samuel Kariuki’s 37.5 L was edited on two devices. Resolve it to finish." }
      : sy === "allsynced" && ctx.s.resolved ? { tone: "success", title: "Samuel Kariuki’s delivery kept as 35.7 L", body: "The 37.5 L version is in the history, and a corrected SMS receipt went to Samuel." }
      : ctx.s.receiptAlert === "printed" ? { tone: "success", title: "Receipt printed at Counter 1", body: "Invoice NJB-RI-2026-014211 for Wanjiru Kamau, KSh 4,095.00." }
      : ctx.s.receiptAlert === "sent" ? { tone: "success", title: "Receipt link sent to 0712 345 678", body: "Wanjiru can open the invoice and check it with KRA." } : null;
    const cols = [{ label: "Time", sort: "down" }, { label: "Farmer", sort: "both" }, { label: "Litres", r: true, sort: "both" }, { label: "Grade" }, { label: "Result" }, { label: "Sync" }, { label: "", r: true }];
    return {
      active: "Deliveries", crumbs: [["Deliveries", null], "Today"], title: "Today’s deliveries", desc: "Njabini Centre · Tue 9 Dec 2026",
      actions: [{ kind: "secondary", icon: "download-simple", label: "Export", on: () => ctx.toast("Export isn’t drawn yet") }, { icon: "truck", label: "New delivery", on: () => ctx.go("intake.find", { lookup: "Wanjiru", decision: "undecided", testsVariant: "analyser" }) }],
      alert,
      body: <>
        {sy === "syncing" && <Timer ms={2600} run={() => ctx.set({ dvSync: "done", dvTab: "notsynced" })} />}
        <SyncBar state={st} text={text} right={right} action={action} onAction={startSync} />
        <div className="tgroup">
          <Tabs value={tab} onChange={(t) => ctx.set({ dvTab: t })} items={[["all", "All deliveries", 142], ["rejected", "Rejected", 6], ["notsynced", "Not synced", nNot]]} />
          <Toolbar search={ctx.s.dvSearch} onSearch={(v) => ctx.set({ dvSearch: v })} placeholder="Search farmer or member number" chips={["Session: Morning", { label: "Grade", on: true }, "Date: Today"]} />
          {tab === "notsynced" && !nNot ? <Empty icon="milk-can" title="Everything is synced">All 142 of today’s deliveries are on the server.</Empty> : <>
            <Table cols={cols} onRow={(i) => open(rows[i])} rows={rows.map((r) => [
              r[0], <Two a={r[1]} b={r[2]} />, r[3], r[4], result(r[5]), syncCell(r[6]),
              r[6] === "c" ? <span className="acts" onClick={(e) => e.stopPropagation()}><Button kind="secondary" sm onClick={() => ctx.set({ overlay: "conflict", keep: null })}>Resolve</Button></span> : <RowActs ctx={ctx} />,
            ])} />
            <TFoot text={tab === "all" ? (q ? `${rows.length} deliveries match “${ctx.s.dvSearch}”` : "Showing 1–10 of 142 deliveries") : tab === "rejected" ? "Showing 1–6 of 6 rejected deliveries" : sy === "done" ? "1 delivery needs resolving before it can sync" : "Showing 1–3 of 3 deliveries waiting to sync"}
              pages={tab === "all" && !q ? [1, 2, 3, "…", 15] : [1]} onPage={(p) => p !== 1 && ctx.toast("Only page 1 is drawn")} />
          </>}
        </div>
      </>,
      overlay: ctx.s.overlay === "detail" ? <DetailDrawer ctx={ctx} /> : ctx.s.overlay === "conflict" ? <ConflictDrawer ctx={ctx} /> : ctx.s.overlay === "receipt" ? <ReceiptModal ctx={ctx} /> : null,
    };
  },
};

function DetailDrawer({ ctx }) {
  const close = () => ctx.set({ overlay: null });
  return (
    <Drawer title="Joseph Kamau · 28.0 L" sub="M-0418 · 10:29 · Njabini Centre, morning session" onClose={close}
      footer={<><Button kind="tertiary" onClick={close}>Close</Button><Button onClick={() => { close(); ctx.toast("Receipt printed at Counter 1"); }}>Print receipt</Button></>}>
      <div><Badge tone="error">Rejected</Badge></div>
      <p className="muted t-body-r2" style={{ margin: 0 }}>Alcohol test positive. The milk went back to the farmer and nothing is added to this month’s pay.</p>
      <div>{[["Litres", "28.0 L"], ["Session", "Morning"], ["Recorded", "10:29 by Grace"], ["Synced", "10:30"]].map(([k, v]) => <div className="srow lg" key={k}><span>{k}</span><span>{v}</span></div>)}</div>
      <h3 className="h5">Field tests</h3>
      <div>
        <QRow test="Organoleptic check" desc="Smell, colour and look" value="Normal" result="Pass" />
        <QRow test="Alcohol test" desc="68% ethanol, clots formed" value="Positive" result="Fail" />
        <QRow test="Lactometer" desc="Density at 20 °C" value="1.029 g/mL" result="Pass" />
        <QRow test="Antibiotic strip" desc="Beta-lactam and tetracycline strip" value="Negative" result="Pass" />
      </div>
      <Sms meta="SMS sent to farmer · 10:29" text="Maziwa Bora: 28.0 L rejected at Njabini 9 Dec. Reason: alcohol positive. Ask at your centre for help." n="101 characters · 1 SMS" />
    </Drawer>
  );
}

function ConflictDrawer({ ctx }) {
  const k = ctx.s.keep;
  const close = () => ctx.set({ overlay: null });
  const Opt = ({ id, title, sub, litres }) => (
    <button className={`choice ${k === id ? "on" : ""}`} style={{ flexDirection: "column", gap: 8 }} role="radio" aria-checked={k === id} onClick={() => ctx.set({ keep: id })}>
      <span style={{ display: "flex", gap: 12 }}><span className={`radio ${k === id ? "on" : ""}`} /><span><div className="t">{title}</div><div className="s">{sub}</div></span></span>
      <span style={{ width: "100%" }}>{[["Litres", litres], ["Grade", "C"], ["Tests", "All passed"]].map(([a, b]) => <div className="srow" key={a}><span>{a}</span><span>{b}</span></div>)}</span>
    </button>
  );
  return (
    <Drawer title="Resolve Samuel Kariuki · 10:15" sub="M-0390 · edited on two devices before either synced" onClose={close}
      footer={<><Button kind="tertiary" onClick={close}>Cancel</Button><Button disabled={!k} onClick={() => ctx.set({ overlay: null, dvSync: "allsynced", dvTab: "notsynced", resolved: true })}>{k === "b" ? "Keep 35.7 L" : k === "a" ? "Keep 37.5 L" : "Keep this version"}</Button></>}>
      <p className="muted t-body-r2" style={{ margin: 0 }}>Samuel’s 10:15 delivery was edited on two devices before either synced. The litres differ, so pick the version that matches the can. The other is kept in the history.</p>
      <div className="stack8" role="radiogroup">
        <Opt id="a" title="This device · Grace · 10:15" sub="Recorded at Counter 1" litres="37.5 L" />
        <Opt id="b" title="Counter 2 · Joyce · 10:18" sub="Re-measured after the can was topped up" litres="35.7 L" />
      </div>
      <p className="muted t-body-r2" style={{ margin: 0 }}>{k === "b" ? "Keeping 35.7 L changes his receipt, so Samuel gets a corrected SMS." : "If you keep a different litre figure, Samuel gets a corrected SMS receipt."}</p>
    </Drawer>
  );
}

function ReceiptModal({ ctx }) {
  const close = () => ctx.set({ overlay: null });
  const R = ({ a, b }) => <div className="row"><span>{a}</span><span>{b}</span></div>;
  const dash = "- - - - - - - - - - - - - - - - - - - -";
  return (
    <Modal size="lg" title="Receipt · Wanjiru Kamau · 63.0 L" sub="eTIMS reverse invoice NJB-RI-2026-014211 · today 10:41" onClose={close}
      footer={<><Button kind="secondary" onClick={() => ctx.set({ overlay: null, receiptAlert: "sent" })}>Send link by SMS</Button><Button onClick={() => ctx.set({ overlay: null, receiptAlert: "printed" })}>Print receipt</Button></>}>
      <div className="grid2" style={{ gridTemplateColumns: "344px 1fr", alignItems: "start" }}>
        <div className="receipt"><div className="paper">
          <div className="c"><b>MAZIWA BORA DAIRY COOPERATIVE</b><br />PIN P051234567X<br />Njabini Centre, Nyandarua</div>
          <div className="c">{dash}</div><div className="c"><b>TAX INVOICE · REVERSE INVOICE</b><br />Issued by the buyer for the seller</div><div className="c">{dash}</div>
          <R a="Seller" b="Wanjiru Kamau" /><R a="Member" b="M-0412" /><R a="Seller PIN" b="A009876543Z" /><R a="Date" b="09/12/2026 10:41" /><R a="Invoice" b="NJB-RI-2026-014211" />
          <div className="c">{dash}</div><div>Raw milk, Grade A (E)</div><R a="63.0 L x 65.00" b="4,095.00" /><div>Butterfat 3.9% · Protein 3.2%</div>
          <div className="c">{dash}</div><R a={<b>TOTAL KSh</b>} b={<b>4,095.00</b>} /><R a="Exempt (E)" b="4,095.00" /><R a="VAT" b="0.00" />
          <div className="c">{dash}</div><div className="c"><b>SCU INFORMATION</b></div><R a="CU serial no." b="KRACU0300012345" /><R a="CU invoice no." b="0300012345/0142" />
          <div>Internal data<br />4KJH7QWE2MNBXZ8L5TRA9VPC6D</div><div>Receipt signature<br />X7P2LQ9MRA4B8KZW</div>
          <svg className="qr" viewBox="0 0 21 21" aria-label="Sample KRA QR code"><rect width="21" height="21" fill="#fff" />{Array.from({ length: 120 }, (_, i) => { const x = (i * 7) % 21, y = Math.floor((i * 11) % 21); return <rect key={i} x={x} y={y} width="1" height="1" fill="#000" />; })}<rect x="0" y="0" width="7" height="7" fill="none" stroke="#000" /><rect x="14" y="0" width="7" height="7" fill="none" stroke="#000" /><rect x="0" y="14" width="7" height="7" fill="none" stroke="#000" /></svg>
          <div className="c">Scan or check the invoice number on the KRA eTIMS portal</div><div className="c">{dash}</div>
          <div className="c">Paid with the December pay run on 12 Jan 2027. Questions: ask at your centre.</div>
        </div></div>
        <div className="stack">
          <h3 className="h5">Print</h3>
          <div className="stack8" role="radiogroup">
            <Radio on={ctx.s.printer === 0} onClick={() => ctx.set({ printer: 0 })} help="80 mm thermal · ready">Counter 1 printer</Radio>
            <Radio on={ctx.s.printer === 1} onClick={() => ctx.set({ printer: 1 })} help="80 mm thermal · ready">Counter 2 printer</Radio>
          </div>
          <h3 className="h5">Send by SMS</h3>
          <Field label="Wanjiru’s phone" value="0712 345 678" helper="From her member record." />
          <p className="muted t-body-r3" style={{ margin: 0 }}>This is an eTIMS reverse invoice: the cooperative issues it on Wanjiru’s behalf, as she agreed when she joined. The link opens the same invoice with its KRA QR code.</p>
        </div>
      </div>
    </Modal>
  );
}

// ---------- 03. Farmer record ----------
const FARMERS = [
  ["M-0412", "WK", "Wanjiru Kamau", "0712 345 678", "512.0 L", "4.1%", "acc", "Today 10:41", "M-Pesa"],
  ["M-0157", "PN", "Peter Njoroge", "0722 118 940", "386.5 L", "3.8%", "acc", "Today 10:36", "M-Pesa"],
  ["M-0418", "JK", "Joseph Kamau", "0710 552 031", "241.0 L", "3.6%", "rej", "Today 10:29", "Airtel Money"],
  ["M-0233", "MW", "Mary Wambui", "0733 904 612", "468.0 L", "4.0%", "acc", "Today 10:22", "M-Pesa"],
  ["M-0390", "SK", "Samuel Kariuki", "0701 227 845", "322.5 L", "3.7%", "acc", "Today 10:15", "Bank transfer"],
  ["M-0611", "EW", "Esther Wanjiku", "0745 610 283", "198.0 L", "3.9%", "acc", "Today 10:09", "M-Pesa"],
  ["M-0702", "DM", "David Mwangi", "0720 783 416", "430.0 L", "4.2%", "acc", "Today 10:02", "M-Pesa"],
  ["M-0322", "FK", "Francis Kimani", "0757 341 960", "455.5 L", "4.0%", "acc", "Today 09:55", "Airtel Money"],
  ["M-0514", "JW", "Jane Wangari", "0711 829 504", "290.5 L", "3.9%", "acc", "Today 09:51", "M-Pesa"],
  ["M-0526", "AN", "Ann Nyokabi", "0729 016 377", "301.0 L", "3.8%", "rej", "Today 09:47", "M-Pesa"],
];
const NAOMI = ["P-0031", "NW", "Naomi Wairimu", "0723 418 552", "20.5 L", "3.9%", "acc", "Today 08:07 · field", "M-Pesa"];

export const farmers = {
  "farmers.list": (ctx) => {
    const tab = ctx.s.frTab;
    const q = ctx.s.frSearch.trim().toLowerCase();
    const members = 486 + (ctx.s.registered ? 1 : 0);
    const waiting = ctx.s.approved ? 0 : 1;
    let rows = tab === "waiting" ? (waiting ? [NAOMI] : []) : FARMERS;
    if (q) rows = rows.filter((r) => (r[0] + r[2] + r[3].replace(/\s/g, "")).toLowerCase().includes(q.replace(/\s/g, "")));
    const ov = ctx.s.overlay;
    const alert = ctx.s.frAlert === "saved" ? { tone: "success", title: "Grace Wambui Njoroge registered", body: "Member M-1409. Welcome SMS sent to 0722 418 905." }
      : ctx.s.frAlert === "exported" ? { tone: "success", title: "Farmer list exported", body: `486 farmers in farmers-njabini-2026-12-09.xlsx, ${ctx.s.exPersonal ? "with" : "without"} phone or payout numbers.` } : null;
    return {
      active: "Farmers", crumbs: [["Farmers", null], "Njabini Centre"], title: "Farmers", desc: `Njabini Centre · ${members} active members`,
      actions: [
        { kind: "tertiary", icon: "download-simple", label: "Export list", on: () => ctx.set({ overlay: "export", exState: "options", exScope: "view", exFormat: "Excel (.xlsx)", exPersonal: false }) },
        { kind: "secondary", icon: "truck", label: "New delivery", on: () => ctx.go("intake.find", { lookup: "Wanjiru", decision: "undecided", testsVariant: "analyser" }) },
        { icon: "plus", label: "New farmer", on: () => ctx.set({ overlay: "register", reg: { name: "", id: "", phone: "", mpesa: "", kra: "", agree: false, payout: "M-Pesa" } }) },
      ],
      alert,
      body: <div className="tgroup">
        <Tabs value={tab} onChange={(t) => t === "all" || t === "waiting" ? ctx.set({ frTab: t }) : ctx.toast("This tab isn’t drawn yet")} items={[["all", "All farmers", members], ["rejected", "Rejected this month", 23], ["missing", "Missing payout details", 4], ["waiting", "Waiting for approval", waiting]]} />
        <Toolbar search={ctx.s.frSearch} onSearch={(v) => ctx.set({ frSearch: v })} placeholder="Search name, member number or phone" chips={["Centre: Njabini", "Payout", tab === "waiting" ? { label: "Status: Waiting", on: true } : "Status: Active"]} />
        {rows.length ? <>
          <Table cols={[{ label: "Member", sort: "both" }, { label: "Farmer", sort: "both" }, { label: "Litres in Dec", r: true, sort: "both" }, { label: "Butterfat", r: true }, { label: "Last delivery", sort: "down" }, { label: "Payout" }, { label: "", r: true }]}
            onRow={(i) => rows[i][0] === "M-0412" ? ctx.set({ overlay: "farmer", fTab: "Overview" }) : rows[i][0] === "P-0031" ? ctx.set({ overlay: "approval" }) : ctx.toast("Only Wanjiru Kamau’s record is drawn")}
            rows={rows.map((r) => [<span className="mono">{r[0]}</span>, <span style={{ display: "flex", gap: 10, alignItems: "center" }}><Avatar initials={r[1]} size={32} /><Two a={r[2]} b={r[3]} /></span>, r[4], r[5],
              <span className="stack8" style={{ gap: 2, alignItems: "flex-start" }}><Badge tone={r[6] === "acc" ? "success" : "error"}>{r[6] === "acc" ? "Accepted" : "Rejected"}</Badge><span className="muted t-body-r3">{r[7]}</span></span>, r[8], <RowActs ctx={ctx} />])} />
          <TFoot text={tab === "waiting" ? "Showing 1 of 1 farmer waiting for approval" : q ? `${rows.length} farmers match “${ctx.s.frSearch}”` : `Showing 1–10 of ${members} farmers`} pages={tab === "waiting" || q ? null : [1, 2, 3, "…", 49]} rpp={tab !== "waiting"} onPage={(p) => p !== 1 && ctx.toast("Only page 1 is drawn")} />
        </> : <Empty icon="magnifying-glass" title={`No farmer matches “${ctx.s.frSearch}”`} action={q ? "Clear search" : null} onAction={() => ctx.set({ frSearch: "" })}>{q ? "Check the member number, or search by name or phone." : "Nobody is waiting for approval."}</Empty>}
      </div>,
      overlay: ov === "register" ? <Register ctx={ctx} /> : ov === "export" ? <Export ctx={ctx} /> : ov === "farmer" ? <FarmerDrawer ctx={ctx} /> : ov === "approval" ? <Approval ctx={ctx} /> : null,
    };
  },
};

const PayoutCards = ({ value, onChange }) => (
  <div className="opt3" role="radiogroup">
    {[["device-mobile", "M-Pesa", "Mobile money, same day"], ["device-mobile", "Airtel Money", "Mobile money, same day"], ["money", "Bank", "Bank account, 1–2 days"]].map(([ic, t, s]) => (
      <button key={t} className={`optc ${value === t ? "on" : ""}`} role="radio" aria-checked={value === t} onClick={() => onChange(t)}><Icon name={ic} size={20} /><b>{t}</b><span>{s}</span></button>
    ))}
  </div>
);

function Register({ ctx }) {
  const r = ctx.s.reg, set = (p) => ctx.set({ reg: { ...r, ...p } });
  const dup = r.phone.replace(/\s/g, "") === "0712345678";
  const ok = r.name && r.id && r.phone && !dup;
  const close = () => ctx.set({ overlay: null });
  return (
    <Drawer title="New farmer" sub="Njabini Centre · member number M-1409" onClose={close}
      footer={<><Button kind="tertiary" onClick={close}>Cancel</Button><Button disabled={!ok} onClick={() => ctx.set({ overlay: null, registered: true, frAlert: "saved" })}>Save farmer</Button></>}>
      <h3 className="h5">Farmer</h3>
      <Field label="Full name" value={r.name} placeholder="As on the national ID" onChange={(v) => set({ name: v })} />
      <div className="fgrid">
        <Field label="National ID number" value={r.id} placeholder="e.g. 23456789" inputMode="numeric" onChange={(v) => set({ id: v })} />
        <Field label="Phone number" value={r.phone} placeholder="07XX XXX XXX" inputMode="tel" onChange={(v) => set({ phone: v, mpesa: r.mpesa || v })} error={dup ? "Belongs to M-0412, Wanjiru Kamau." : null} />
      </div>
      <div className="fgrid">
        <Field label="Collection centre" value="Njabini Centre" select helper="Where the farmer delivers milk." />
        <Field label="Member number" value="M-1409" ro helper="Assigned when you save." />
      </div>
      <h3 className="h5">Payout</h3>
      <PayoutCards value={r.payout} onChange={(v) => set({ payout: v })} />
      <Field label={`${r.payout === "Bank" ? "Bank account" : r.payout + " number"}`} value={r.mpesa} placeholder="07XX XXX XXX" onChange={(v) => set({ mpesa: v })} helper="Usually the same as the phone number." />
      <h3 className="h5">Tax</h3>
      <Field label="KRA PIN" value={r.kra} placeholder="e.g. A012345678Z" onChange={(v) => set({ kra: v.toUpperCase() })} helper="Optional. Printed on eTIMS invoices for this farmer." />
      <Check on={r.agree} onClick={() => set({ agree: !r.agree })} help="The cooperative issues eTIMS invoices for milk bought from this farmer.">Farmer agrees to reverse invoicing</Check>
    </Drawer>
  );
}

function Export({ ctx }) {
  const st = ctx.s.exState, close = () => ctx.set({ overlay: null });
  const [pct, setPct] = useState(0);
  useEffect(() => {
    if (st !== "exporting") return;
    const t = setInterval(() => setPct((p) => { if (p >= 100) { clearInterval(t); setTimeout(() => ctx.set({ overlay: null, frAlert: "exported" }), 300); return 100; } return p + 5; }), 90);
    return () => clearInterval(t);
  }, [st]);
  const n = ctx.s.exScope === "all" ? "2,914" : "486";
  return (
    <Modal title="Export farmer list" sub="Choose who is in the file and how it is saved." onClose={close}
      footer={<><Button kind="tertiary" onClick={close}>Cancel</Button><Button disabled={st === "exporting"} onClick={() => ctx.set({ exState: "exporting" })}>{st === "exporting" ? "Exporting" : `Export ${n} farmers`}</Button></>}>
      {st === "exporting" ? (
        <PBar label={`farmers-${ctx.s.exScope === "all" ? "all-centres" : "njabini"}-2026-12-09.${{ "Excel (.xlsx)": "xlsx", CSV: "csv", PDF: "pdf" }[ctx.s.exFormat]}`} pct={pct}
          meta={`${Math.round((pct / 100) * parseInt(n.replace(",", ""), 10)).toLocaleString()} of ${n} farmers · You can close this. The file downloads when it is ready.`} />
      ) : <>
        <h3 className="h5">Farmers</h3>
        <div className="grid2">
          {[["view", "map-pin", "This view", "Njabini Centre · Active · 486 farmers"], ["all", "buildings", "All centres", "Every active member · 2,914 farmers"]].map(([id, ic, t, s]) => (
            <button key={id} className={`optc ${ctx.s.exScope === id ? "on" : ""}`} onClick={() => ctx.set({ exScope: id })}><Icon name={ic} size={20} /><b>{t}</b><span>{s}</span></button>))}
        </div>
        <h3 className="h5">Format</h3>
        <div><Seg options={["Excel (.xlsx)", "CSV", "PDF"]} value={ctx.s.exFormat} onChange={(v) => ctx.set({ exFormat: v })} /></div>
        <h3 className="h5">Personal data</h3>
        <Check on={ctx.s.exPersonal} onClick={() => ctx.set({ exPersonal: !ctx.s.exPersonal })} help="Personal data. Include only if the file stays inside the cooperative.">Include phone and payout numbers</Check>
      </>}
    </Modal>
  );
}

const DELIV = [["Wed 9 Dec", "63.5 L", "4.1%", "acc", "10:41"], ["Tue 8 Dec", "65.0 L", "4.2%", "acc", "10:36"], ["Mon 7 Dec", "62.5 L", "4.0%", "acc", "10:52"], ["Sun 6 Dec", "54.0 L", "4.0%", "rej", "10:44 · Alcohol positive"], ["Sat 5 Dec", "66.0 L", "4.1%", "acc", "10:38"], ["Fri 4 Dec", "64.5 L", "4.2%", "acc", "10:45"], ["Thu 3 Dec", "63.0 L", "4.0%", "acc", "10:40"], ["Wed 2 Dec", "64.0 L", "4.1%", "acc", "10:47"], ["Tue 1 Dec", "63.5 L", "4.1%", "acc", "10:39"]];
const delivTable = (rows) => <Table cols={[{ label: "Date", sort: "down" }, { label: "Litres", r: true }, { label: "Butterfat", r: true }, { label: "Result" }]}
  rows={rows.map((r) => [r[0], r[1], r[2], <span className="stack8" style={{ gap: 2, alignItems: "flex-start" }}><Badge tone={r[3] === "acc" ? "success" : "error"}>{r[3] === "acc" ? "Accepted" : "Rejected"}</Badge><span className="muted t-body-r3">{r[4]}</span></span>])} />;

function FarmerDrawer({ ctx }) {
  const t = ctx.s.fTab, close = () => ctx.set({ overlay: null }), edit = t === "Edit";
  const tabs = <Tabs value={edit ? "Details" : t} onChange={(v) => ctx.set({ fTab: v })} items={[["Overview", "Overview"], ["Deliveries", "Deliveries"], ["Pay", "Pay"], ["Details", "Details"]]} />;
  const footer = edit ? <><Button kind="tertiary" onClick={() => ctx.set({ fTab: "Details" })}>Cancel</Button><Button onClick={() => { ctx.set({ fTab: "Details" }); ctx.toast("Changes saved for Wanjiru Kamau"); }}>Save changes</Button></>
    : <><Button kind="tertiary" onClick={() => ctx.toast("The full record page isn’t drawn yet")}>Open full record</Button>
      {t === "Details" ? <Button onClick={() => ctx.set({ fTab: "Edit" })}>Edit details</Button> : <Button onClick={() => ctx.go("intake.find", { overlay: null, lookup: "Wanjiru", decision: "undecided", testsVariant: "analyser" })}>New delivery</Button>}</>;
  return (
    <Drawer size="lg" low={!edit} title={edit ? "Edit Wanjiru Kamau" : "Wanjiru Kamau"} sub="M-0412 · 0712 345 678 · Njabini Centre" onClose={close} footer={footer}>
      {tabs}
      {t === "Overview" && <>
        <div className="grid3">
          <Kpi label="Litres in December" value="512.0 L" delta="+6.1%" trend="up" tone="good" sub="vs 1–9 Nov" />
          <Kpi label="Average butterfat" value="4.1%" delta="+0.1 pt" trend="up" tone="good" sub="vs November" />
          <Kpi label="Next pay, KSh" value="62,500" delta="+4.8%" trend="up" tone="good" sub="vs October" />
        </div>
        <AlertBox tone="warning" title="1 rejection this month" action="View delivery" onAction={() => ctx.set({ fTab: "Deliveries" })}>Sun 6 Dec, 54.0 L. Alcohol test positive, so the milk was not paid for.</AlertBox>
        <div style={{ display: "flex", justifyContent: "space-between" }}><span className="h6">Recent deliveries</span><A onClick={() => ctx.set({ fTab: "Deliveries" })}>View all 9</A></div>
        {delivTable(DELIV.slice(0, 5))}
      </>}
      {t === "Deliveries" && <><div><h3 className="h5">December</h3><span className="muted t-body-r2">9 deliveries · 512.0 L accepted · 1 rejected (54.0 L)</span></div>{delivTable(DELIV)}</>}
      {t === "Pay" && <>
        <Breakdown title="Pay slip · November 2026" sub="Wanjiru Kamau · M-0412" status={["info", "Approved"]} note="Approved 8 Dec. Pays Fri 12 Dec to M-Pesa 0712 345 678."
          rows={[["Milk delivered", "1,240 L"], ["Average price", "KSh 62.50 / L"], ["Gross pay", "KSh 77,500"], "-", ["Feed", "- KSh 9,000"], ["Loan repayment", "- KSh 6,000"], ["Total deductions", "- KSh 15,000"], "-", ["Net pay", "KSh 62,500", true]]} />
        <h3 className="h5">Earlier months</h3>
        <div className="card" style={{ padding: "4px 16px", gap: 0 }}>
          {[["October 2026", "1,198 L · paid 12 Nov to M-Pesa", "KSh 59,635"], ["September 2026", "1,156 L · paid 12 Oct to M-Pesa", "KSh 55,212"], ["August 2026", "1,210 L · paid 12 Sep to M-Pesa", "KSh 60,870"]].map(([m, s, a]) => (
            <button key={m} className="qrow" style={{ width: "100%", textAlign: "left" }} onClick={() => ctx.toast("Earlier pay slips aren’t drawn yet")}>
              <div className="m"><Badge tone="success">Paid</Badge><b style={{ marginTop: 4 }}>{m}</b><span>{s}</span></div><span className="v t-body-sb2">{a}</span><Icon name="caret-right" size={18} /></button>))}
        </div>
      </>}
      {t === "Details" && <>
        <h3 className="h5">Farmer</h3>
        <div>{[["Member number", "M-0412"], ["Phone", "0712 345 678"], ["National ID", "•••• 5821"], ["Collection centre", "Njabini Centre"], ["Member since", "March 2019"]].map(([k, v]) => <DLine key={k} k={k} v={v} />)}</div>
        <h3 className="h5">Payout</h3>
        <div>{[["Channel", "M-Pesa"], ["M-Pesa number", "0712 345 678"]].map(([k, v]) => <DLine key={k} k={k} v={v} />)}</div>
        <h3 className="h5">Tax</h3>
        <div>{[["KRA PIN", "A0•••••821K"], ["Reverse invoicing", "Agreed on 14 Mar 2024"]].map(([k, v]) => <DLine key={k} k={k} v={v} />)}</div>
      </>}
      {edit && <>
        <h3 className="h5">Farmer</h3>
        <Field label="Full name" value="Wanjiru Kamau" onChange={() => {}} />
        <div className="fgrid"><Field label="National ID number" value="27415821" onChange={() => {}} /><Field label="Phone number" value="0712 345 678" onChange={() => {}} /></div>
        <div className="fgrid"><Field label="Collection centre" value="Njabini Centre" select helper="Where the farmer delivers milk." /><Field label="Member number" value="M-0412" ro helper="Member numbers do not change." /></div>
        <h3 className="h5">Payout</h3>
        <PayoutCards value="M-Pesa" onChange={() => ctx.toast("Changing the payout channel isn’t drawn yet")} />
        <Field label="M-Pesa number" value="0712 345 678" onChange={() => {}} helper="Usually the same as the phone number." />
        <h3 className="h5">Tax</h3>
        <Field label="KRA PIN" value="A004718821K" onChange={() => {}} helper="Optional. Printed on eTIMS invoices for this farmer." />
        <Check on onClick={() => {}} help="The cooperative issues eTIMS invoices for milk bought from this farmer.">Farmer agrees to reverse invoicing</Check>
      </>}
    </Drawer>
  );
}

function Approval({ ctx }) {
  const done = ctx.s.approved, close = () => ctx.set({ overlay: null });
  return (
    <Drawer size="lg" low title="Naomi Wairimu" sub={`${done ? "M-0533" : "P-0031"} · 0723 418 552 · Njabini Centre`} onClose={close}
      footer={done ? <><Button kind="tertiary" onClick={() => ctx.toast("The full record page isn’t drawn yet")}>Open full record</Button><Button onClick={() => ctx.go("intake.find", { overlay: null, lookup: "Wanjiru" })}>New delivery</Button></>
        : <><Button kind="tertiary" onClick={() => ctx.toast("Daniel gets a message to fix the registration")}>Ask Daniel to fix</Button><Button onClick={() => ctx.set({ approved: true })}>Approve</Button></>}>
      <Tabs value="Details" onChange={() => ctx.toast("Only Details is drawn for a field registration")} items={[["Overview", "Overview"], ["Deliveries", "Deliveries"], ["Pay", "Pay"], ["Details", "Details"]]} />
      {done ? <AlertBox tone="success" title="Approved">Naomi Wairimu is now M-0533. An SMS with her number went to 0723 418 552 at 10:05. Her 20.5 L delivery moved to M-0533.</AlertBox>
        : <AlertBox tone="info" title="Registered in the field">Daniel Kariuki (grader, Route 2) registered her at Kanjuiri on Wed 9 Dec at 08:06, with no signal. She has delivered once under the temporary number P-0031.</AlertBox>}
      <h3 className="h5">Farmer</h3>
      <div>{[["Member number", done ? "M-0533" : "P-0031 (temporary)"], ["Phone", "0723 418 552"], ["National ID", "Not taken in the field"], ["Collection centre", "Njabini Centre · Route 2, Kanjuiri"], ["Member since", done ? "Wed 9 Dec 2026" : "Waiting for approval"]].map(([k, v]) => <DLine key={k} k={k} v={v} />)}</div>
      <h3 className="h5">Payout</h3>
      <div>{[["Channel", "M-Pesa"], ["M-Pesa number", "0723 418 552"]].map(([k, v]) => <DLine key={k} k={k} v={v} />)}</div>
      <h3 className="h5">Farm</h3>
      <div>{[["Milking cows", "3"], ["Usual morning", "21 L"], ["Farm pin", "−0.6612, 36.6403 · within 8 m"], ["Duplicate check", "No other member has this phone"]].map(([k, v]) => <DLine key={k} k={k} v={v} />)}</div>
    </Drawer>
  );
}

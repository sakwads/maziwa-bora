// Faith W., payments officer: 04. Pay run, 05. Pay slips, 06. Disbursement, 07. Pay rules (04 Dashboard).
import { useEffect, useState } from "react";
import { A, AlertBox, Avatar, Badge, Breakdown, Button, Check, Empty, Field, Icon, Kpi, Line, PBar, Seg, Skel, SkelTable, SlipL, Sms, Stepper, Table, Tabs, TFoot, Toolbar, Two, DLine } from "../ui.jsx";
import { Drawer, Modal } from "../overlays.jsx";

function Timer({ ms, run }) { useEffect(() => { const t = setTimeout(run, ms); return () => clearTimeout(t); }, []); return null; }
function useCount(on, from, to, ms, done) {
  const [v, setV] = useState(from);
  useEffect(() => {
    if (!on) return;
    setV(from);
    const t0 = performance.now();
    let raf;
    const tick = (t) => { const p = Math.min(1, (t - t0) / ms); setV(from + (to - from) * p); if (p < 1) raf = requestAnimationFrame(tick); else done && setTimeout(done, 350); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  return v;
}
const stack2 = (a, b) => <span className="stack8" style={{ gap: 2, alignItems: "flex-start" }}>{a}<span className="muted t-body-r3">{b}</span></span>;

// ---------- 04. Pay run ----------
const PR_STEPS = ["Calculate", "Check exceptions", "Approve"];
const prInfo = { active: "Pay runs", crumbs: [["Pay runs", null], "November 2026"], title: "November 2026 pay run", desc: "All centres · 2,914 farmers · pay day Fri 12 Dec" };
const KPIS = [["Farmers to pay", "2,914", "+38"], ["Litres accepted", "1,284,560 L", "+3.1%"], ["Gross pay", "KSh 80.67M", "+4.0%"], ["Net pay", "KSh 74.55M", "+3.6%"]];
const RUN_ROWS = [["Milk delivered", "1,284,560 L"], ["Average price", "KSh 62.80 / L"], ["Gross pay", "KSh 80,670,368", true], "-", ["Feed", "- KSh 3,412,000"], ["Loan repayment", "- KSh 2,708,400"], ["Total deductions", "- KSh 6,120,400", true], "-", ["Net pay", "KSh 74,549,968", true]];

function Carried() {
  return (
    <div className="card tight statcard">
      <span className="t-body-sb2">Deductions carried into December</span>
      <span className="big num" style={{ font: "800 36px/44px var(--font-display)" }}>KSh 1.24M</span>
      <span className="sub" style={{ display: "flex", gap: 8, alignItems: "center", font: "400 12px/16px var(--font-body)", color: "var(--text-secondary)" }}>
        <span className="delta"><Icon name="minus" size={14} />112 farmers</span>hit the 50% cap and kept half their pay</span>
    </div>
  );
}

const EXC = [
  ["LW", "Lucy Wairimu", "M-0675", "miss", "No M-Pesa number on file", "KSh 21,300", "Add number"],
  ["RN", "Rose Njeri", "M-0459", "miss", "Bank account closed in November", "KSh 18,760", "Update details"],
  ["PK", "Peter Kahiga", "M-1123", "miss", "Airtel Money number not registered", "KSh 15,430", "Update details"],
  ["SG", "Stephen Gachanja", "M-0219", "miss", "No M-Pesa number on file", "KSh 12,880", "Add number"],
  ["DG", "Daniel Gitau", "M-0288", "cap", "Feed and loan take more than half his gross pay", "KSh 9,840", "Review"],
  ["GM", "Grace Muthoni", "M-0807", "cap", "Feed and loan take more than half her gross pay", "KSh 7,215", "Review"],
  ["JW", "Joseph Waweru", "M-0577", "cap", "Loan repayment above the 50% cap", "KSh 6,980", "Review"],
  ["AW", "Agnes Wambui", "M-1310", "cap", "Feed deduction above the 50% cap", "KSh 5,512", "Review"],
  ["MN", "Mercy Njambi", "M-0941", "disp", "Says two deliveries are missing on 14 Nov", "KSh 4,160", "Open dispute"],
  ["JM", "John Mburu", "M-0134", "disp", "Disputes 30.0 L rejected on 28 Nov", "KSh 1,884", "Open dispute"],
  ["EC", "Esther Chege", "M-1408", "miss", "No M-Pesa number on file", "KSh 3,950", "Add number"],
];
const KIND = { miss: ["error", "Cannot pay"], cap: ["warning", "Held over"], disp: ["info", "In review"] };

function ExRow({ r, onFix }) {
  const [ini, n, m, k, why, amt, act] = r;
  return (
    <div className="xrow">
      <Avatar initials={ini} size={40} />
      <div className="who"><b>{n}</b><span className="mono">{m}</span><div className="why"><Badge tone={KIND[k][0]}>{KIND[k][1]}</Badge>{why}</div></div>
      <span className="amt">{amt}</span>
      <Button kind="secondary" sm onClick={onFix}>{act}</Button>
    </div>
  );
}

export const payrun = {
  "payrun.calc": (ctx) => {
    const calc = ctx.s.prCalc === "calculating";
    return {
      ...prInfo,
      actions: calc ? [] : [{ kind: "secondary", icon: "arrows-clockwise", label: "Recalculate", on: () => ctx.set({ prCalc: "calculating" }) }, { icon: "warning", label: "Review exceptions", on: () => ctx.go("payrun.exceptions", { exTab: "all" }) }],
      alert: !calc && { tone: "info", title: "Approve by Thu 11 Dec, 16:00", body: "Then the M-Pesa, Airtel Money and bank batches go out on pay day." },
      body: <>
        <Stepper steps={PR_STEPS} at={calc ? 0 : 1} />
        {calc ? <CalcProgress ctx={ctx} /> : <>
          <div className="grid4">{KPIS.map(([l, v, d]) => <Kpi key={l} label={l} value={v} delta={d} trend="up" tone="good" sub="vs October" />)}</div>
          <div className="grid2" style={{ alignItems: "start" }}>
            <Breakdown title="Pay run · November 2026" sub="All centres · 2,914 farmers" status={["draft", "Draft"]} rows={RUN_ROWS} note="Draft, figures can still change" />
            <div className="stack">
              <div className="card tight statcard">
                <span className="t-body-sb2">Exceptions to check</span>
                <span className="big num">37 farmers</span>
                <div>{[["Missing payout details", 11], ["Over the deduction cap", 19], ["Disputed litres", 7]].map(([k, v]) => <div className="srow" key={k}><span>{k}</span><span>{v}</span></div>)}</div>
              </div>
              <Carried />
            </div>
          </div>
        </>}
      </>,
    };
  },

  "payrun.exceptions": (ctx) => {
    const cleared = ctx.s.excCleared;
    const fixed = ctx.s.excFixed;
    const left = cleared ? [] : EXC.filter((r) => !fixed.includes(r[1]));
    const n = { all: cleared ? 0 : 37 - fixed.length, miss: cleared ? 0 : 11 - fixed.filter((f) => EXC.find((r) => r[1] === f)[3] === "miss").length, cap: cleared ? 0 : 19 - fixed.filter((f) => EXC.find((r) => r[1] === f)[3] === "cap").length, disp: cleared ? 0 : 7 - fixed.filter((f) => EXC.find((r) => r[1] === f)[3] === "disp").length };
    const tab = ctx.s.exTab;
    const rows = left.filter((r) => tab === "all" || r[3] === tab).slice(0, 10);
    const fix = (r) => {
      const fx = [...fixed, r[1]];
      ctx.set({ excFixed: fx, excLast: r[1], excCleared: fx.length >= 37 });
      if (r[1] !== "Lucy Wairimu") ctx.toast(`${r[1]} is cleared. In the full product this opens their record.`);
    };
    const lucy = ctx.s.excLast === "Lucy Wairimu";
    return {
      ...prInfo,
      actions: [{ kind: "secondary", icon: "arrow-left", label: "Back to summary", on: () => ctx.back("payrun.calc") },
        { icon: "check", label: "Approve pay run", disabled: !cleared, title: cleared ? undefined : "Clear every exception first", on: () => ctx.set({ overlay: "approve" }) }],
      alert: lucy && !cleared ? { tone: "success", title: "Lucy Wairimu’s M-Pesa number added", body: "Her KSh 21,300 is back in Friday’s run." } : null,
      body: <>
        <Stepper steps={PR_STEPS} at={cleared ? 2 : 1} />
        <div className="tgroup">
          <Tabs value={tab} onChange={(t) => ctx.set({ exTab: t })} items={[["all", "All exceptions", n.all], ["miss", "Missing payout details", n.miss], ["cap", "Over the deduction cap", n.cap], ["disp", "Disputed litres", n.disp]]} />
          {cleared || !rows.length ? <Empty icon="check-circle" title="No exceptions left">All 2,914 farmers can be paid. Approve the run to send it to disbursement.</Empty> : <>
            <div className="stack8" style={{ gap: 0 }}>{rows.map((r) => <ExRow key={r[1]} r={r} onFix={() => fix(r)} />)}</div>
            <TFoot text={`Showing 1–${rows.length} of ${n[tab]} exceptions`} pages={tab === "all" ? [1, 2, 3, 4] : [1]} onPage={(p) => p !== 1 && ctx.toast("Only page 1 is drawn")} />
          </>}
        </div>
      </>,
      overlay: ctx.s.overlay === "approve" ? (
        <Modal title="Approve November pay?" sub="KSh 74,549,968 to 2,914 farmers" onClose={() => ctx.set({ overlay: null })}
          footer={<><Button kind="tertiary" onClick={() => ctx.set({ overlay: null })}>Cancel</Button><Button onClick={() => ctx.go("payrun.approved", { overlay: null, prApproved: true })}>Approve pay run</Button></>}>
          <p className="t-body-r3" style={{ margin: 0 }}>Approving locks the figures and sends the run to disbursement. Payouts go out on Fri 12 Dec, grouped by channel:</p>
          <div>{[["M-Pesa · 2,402 farmers", "KSh 61,204,310"], ["Airtel Money · 318 farmers", "KSh 7,912,446"], ["Bank transfer · 194 farmers", "KSh 5,433,212"], ["Total · 2,914 farmers", "KSh 74,549,968"]].map(([k, v]) => <div className="srow" key={k}><span>{k}</span><span>{v}</span></div>)}</div>
          <p className="t-body-r3" style={{ margin: 0 }}>Pay slips go to every farmer by SMS tonight. 112 farmers carry KSh 1.24M of deductions into December.</p>
        </Modal>
      ) : null,
    };
  },

  "payrun.approved": (ctx) => ({
    ...prInfo,
    actions: [{ kind: "secondary", icon: "download-simple", label: "Download report", on: () => ctx.toast("November pay run report downloaded") }, { icon: "arrow-right", label: "Go to disbursement", on: () => ctx.go("disb.channels") }],
    alert: { tone: "success", title: "November pay approved", body: "Sent to disbursement for Fri 12 Dec. Pay slips go out by SMS tonight." },
    body: <>
      <Stepper steps={PR_STEPS} at={3} />
      <div className="grid4">{KPIS.map(([l, v, d]) => <Kpi key={l} label={l} value={v} delta={d} trend="up" tone="good" sub="vs October" />)}</div>
      <div className="grid2" style={{ alignItems: "start" }}>
        <Breakdown title="Pay run · November 2026" sub="All centres · 2,914 farmers" status={["success", "Approved"]} rows={RUN_ROWS} note="Approved 9 Dec by Faith W. · paid on Fri 12 Dec" />
        <div className="stack">
          <div className="card tight statcard"><span className="t-body-sb2">Payout on Fri 12 Dec</span><span className="big num" style={{ font: "800 36px/44px var(--font-display)" }}>KSh 74,549,968</span></div>
          <Carried />
        </div>
      </div>
    </>,
  }),
};

function CalcProgress({ ctx }) {
  const v = useCount(true, 52, 100, 2400, () => ctx.set({ prCalc: "draft" }));
  const done = Math.round((v / 100) * 2914);
  return <>
    <div className="narrow" style={{ maxWidth: "none" }}>
      <PBar label="Calculating November pay" pct={Math.round(v)} meta={`${done.toLocaleString()} of 2,914 farmers · about ${v > 90 ? "a few seconds" : "1 minute"} left`} />
    </div>
    <div className="grid4">{["Farmers to pay", "Litres accepted", "Gross pay", "Net pay"].map((l) => <div className="tile" key={l}><span className="lab">{l}</span><Skel h={40} w="70%" /><Skel h={14} w="50%" /></div>)}</div>
    <div className="grid2"><div className="card"><Skel h={20} w="40%" /><SkelTable rows={6} /></div><div className="card"><Skel h={20} w="40%" /><SkelTable rows={3} /></div></div>
  </>;
}

// ---------- 05. Pay slips ----------
const SLIPS = [
  ["M-0412", "WK", "Wanjiru Kamau", "0712 345 678", "1,240 L", "62,500", "d", "Tue 8 Dec, 18:02", "M-Pesa"],
  ["M-0157", "PN", "Peter Njoroge", "0722 118 940", "1,105 L", "57,180", "d", "Tue 8 Dec, 18:02", "M-Pesa"],
  ["M-0418", "JK", "Joseph Kamau", "0710 552 031", "690 L", "31,240", "f", "Phone switched off", "Airtel Money"],
  ["M-0233", "MW", "Mary Wambui", "0733 904 612", "1,382 L", "74,910", "d", "Tue 8 Dec, 18:03", "M-Pesa"],
  ["M-0390", "SK", "Samuel Kariuki", "0701 227 845", "960 L", "48,060", "d", "Tue 8 Dec, 18:03", "Bank transfer"],
  ["M-0611", "EW", "Esther Wanjiku", "0745 610 283", "588 L", "30,415", "s", "No delivery report yet", "M-Pesa"],
  ["M-0702", "DM", "David Mwangi", "0720 783 416", "1,290 L", "69,640", "d", "Tue 8 Dec, 18:03", "M-Pesa"],
  ["M-0322", "FK", "Francis Kimani", "0757 341 960", "1,174 L", "61,305", "d", "Tue 8 Dec, 18:04", "Airtel Money"],
  ["M-0514", "JW", "Jane Wangari", "0711 829 504", "872 L", "44,980", "d", "Tue 8 Dec, 18:04", "M-Pesa"],
  ["M-0526", "AN", "Ann Nyokabi", "0729 016 377", "905 L", "46,220", "d", "Tue 8 Dec, 18:04", "M-Pesa"],
];
const OFF = "Phone switched off", NIS = "Number not in service", TMO = "Network timeout";
const FAILED = [
  ["M-0418", "JK", "Joseph Kamau", "0710 552 031", "690 L", "31,240", OFF, "Airtel Money"],
  ["M-0807", "GM", "Grace Muthoni", "0724 660 318", "742 L", "36,890", OFF, "M-Pesa"],
  ["M-0288", "DG", "Daniel Gitau", "0715 204 977", "815 L", "40,120", OFF, "M-Pesa"],
  ["M-1188", "PK", "Paul Kinyua", "0798 113 452", "430 L", "21,560", NIS, "M-Pesa"],
  ["M-0950", "FW", "Faith Wanjiru", "0702 845 119", "655 L", "33,410", TMO, "M-Pesa"],
  ["M-0733", "SN", "Simon Ndungu", "0726 371 804", "1,020 L", "52,870", OFF, "M-Pesa"],
  ["M-0401", "MN", "Margaret Njeri", "0717 590 236", "380 L", "18,940", NIS, "Bank transfer"],
  ["M-1022", "JK", "James Kariuki", "0791 442 087", "570 L", "28,330", TMO, "M-Pesa"],
  ["M-0614", "RW", "Ruth Wambui", "0708 236 915", "910 L", "46,740", OFF, "M-Pesa"],
  ["M-0855", "KM", "Kennedy Maina", "0733 518 640", "1,135 L", "58,210", OFF, "Airtel Money"],
];
const STILL = [
  FAILED[3], FAILED[6],
  ["M-1260", "BO", "Beatrice Otieno", "0790 318 224", "295 L", "14,830", NIS, "M-Pesa"],
  ["M-0977", "PM", "Patrick Mwangi", "0712 908 471", "510 L", "25,660", NIS, "M-Pesa"],
  ["M-1345", "LK", "Lilian Kamau", "0723 447 109", "620 L", "31,190", NIS, "Airtel Money"],
  ["M-0569", "TN", "Tom Njuguna", "0706 551 832", "760 L", "38,020", NIS, "M-Pesa"],
];
const smsCell = (k, sub) => k === "d" ? stack2(<Badge tone="success">Delivered</Badge>, sub) : k === "f" ? stack2(<Badge tone="error">Failed</Badge>, sub)
  : k === "s" ? stack2(<Badge tone="info" icon="paper-plane-tilt">Sent</Badge>, sub) : k === "ing" ? stack2(<Badge tone="info" icon="paper-plane-tilt">Sending</Badge>, sub)
  : k === "q" ? stack2(<Badge tone="pending">Queued</Badge>, sub) : stack2(<Badge tone="neutral">Not in service</Badge>, sub);

export const slips = {
  "slips.list": (ctx) => {
    const st = ctx.s.slSend; // sent | sending | loading
    const rs = ctx.s.resend; // null | resending | done
    const tab = ctx.s.slTab;
    const nFailed = st === "sending" ? 0 : rs === "done" ? 6 : 23;
    const q = ctx.s.slSearch.trim().toLowerCase();
    let rows;
    if (tab === "failed") {
      const src = rs === "done" ? STILL : FAILED;
      rows = src.map((r, i) => {
        let sms = [r[6] === NIS && rs ? "nis" : "f", r[6]];
        if (rs === "resending") sms = r[6] === NIS ? ["nis", "Not in service · left out"] : i < 3 ? ["d", "Wed 9 Dec, 20:41"] : ["q", "Waiting to resend"];
        return [r[0], r[1], r[2], r[3], r[4], r[5], sms, r[7]];
      });
    } else if (tab === "awaiting") {
      rows = SLIPS.filter((r) => r[6] === "s").map((r) => [r[0], r[1], r[2], r[3], r[4], r[5], ["s", r[7]], r[8]]);
    } else {
      rows = SLIPS.map((r, i) => [r[0], r[1], r[2], r[3], r[4], r[5], st === "sending" ? (i < 4 ? ["d", r[7].startsWith("Tue") ? r[7] : "Tue 8 Dec, 18:02"] : i === 4 ? ["ing", "Waiting to send"] : ["q", "Waiting to send"]) : [r[6], r[7]], r[8]]);
    }
    if (q) rows = rows.filter((r) => (r[0] + r[2] + r[3].replace(/\s/g, "")).toLowerCase().includes(q.replace(/\s/g, "")));
    const total = tab === "failed" ? nFailed : tab === "awaiting" ? 30 : 2914;
    const alert = rs === "done" && ctx.s.resendAlert ? { tone: "success", title: "17 pay slips delivered", body: "6 still need a working number. Update them in Farmer record, then resend." } : null;
    return {
      active: "Pay runs", crumbs: [["Pay runs", "payrun.approved"], "November 2026"], title: "Pay slips",
      desc: st === "sending" ? "November 2026 · sending 2,914 slips · pay day Fri 12 Dec" : "November 2026 · 2,914 slips sent Tue 8 Dec · pay day Fri 12 Dec",
      actions: [{ kind: "secondary", icon: "download-simple", label: "Download all PDFs", on: () => ctx.toast("2,914 pay slip PDFs are being zipped") },
        { icon: "paper-plane-tilt", label: st === "sending" || rs === "resending" ? "Resend failed" : `Resend ${nFailed} failed`, disabled: st === "sending" || rs === "resending",
          on: () => rs === "done" ? ctx.toast("These 6 need a working number first. Update them in Farmer record.") : ctx.set({ overlay: "resend" }) }],
      alert,
      body: <>
        {st === "loading" && <Timer ms={1300} run={() => ctx.set({ slSend: "sent" })} />}
        {st === "sending" && <SendProgress ctx={ctx} />}
        {rs === "resending" && <ResendProgress ctx={ctx} />}
        <div className="tgroup">
          <Tabs value={tab} onChange={(t) => ctx.set({ slTab: t })} items={[["all", "All slips", 2914], ["failed", "Failed", nFailed], ["awaiting", "Awaiting report", 30]]} />
          <Toolbar search={ctx.s.slSearch} onSearch={(v) => ctx.set({ slSearch: v })} placeholder="Search name, member number or phone" chips={["Centre: All centres", "Channel", "Language: Any"]} />
          {st === "loading" ? <><div className="muted t-body-r3" role="status">Loading slips</div><SkelTable rows={10} /></> : <>
            <Table cols={[{ label: "Member", sort: "both" }, { label: "Farmer", sort: "both" }, { label: "Litres in Nov", r: true, sort: "both" }, { label: "Net pay, KSh", r: true, sort: "both" }, { label: "Pay slip SMS" }, { label: "Payout" }, { label: "", r: true }]}
              onRow={(i) => rows[i][0] === "M-0412" ? ctx.set({ overlay: "slip", slipTab: "Slip", smsLang: "English" }) : ctx.toast("Only Wanjiru Kamau’s pay slip is drawn")}
              rows={rows.map((r) => [<span className="mono">{r[0]}</span>, <span style={{ display: "flex", gap: 10, alignItems: "center" }}><Avatar initials={r[1]} size={32} /><Two a={r[2]} b={r[3]} /></span>, r[4], r[5], smsCell(r[6][0], r[6][1]), r[7],
                <span className="acts"><Icon name="caret-right" size={18} /></span>])} />
            <TFoot text={q ? `${rows.length} slips match “${ctx.s.slSearch}”` : `Showing 1–${rows.length} of ${total.toLocaleString()} slips`} pages={tab === "all" ? [1, 2, 3, "…", 292] : tab === "failed" ? (rs === "done" ? [1] : [1, 2, 3]) : [1, 2, 3]} onPage={(p) => p !== 1 && ctx.toast("Only page 1 is drawn")} />
          </>}
        </div>
      </>,
      overlay: ctx.s.overlay === "slip" ? <SlipDrawer ctx={ctx} /> : ctx.s.overlay === "resend" ? <ResendModal ctx={ctx} /> : null,
    };
  },
};

function SendProgress({ ctx }) {
  const v = useCount(true, 50, 100, 3200, () => ctx.set({ slSend: "sent" }));
  return <PBar label="Sending November pay slips" pct={Math.round(v)} meta={`${Math.round((v / 100) * 2914).toLocaleString()} of 2,914 sent · about ${v > 85 ? "1 minute" : "4 minutes"} left`} />;
}
function ResendProgress({ ctx }) {
  const v = useCount(true, 25, 100, 2600, () => ctx.set({ resend: "done", resendAlert: true, slTab: "failed" }));
  return <PBar label="Resending 17 failed pay slips" pct={Math.round(v)} meta={`${Math.max(3, Math.round((v / 100) * 17))} of 17 sent · 6 left out (not in service)`} />;
}

function ResendModal({ ctx }) {
  const close = () => ctx.set({ overlay: null });
  return (
    <Modal title="Resend 17 pay slips?" sub="Same message, to the same numbers. 6 are left out." onClose={close}
      footer={<><Button kind="tertiary" onClick={close}>Cancel</Button><Button onClick={() => ctx.set({ overlay: null, resend: "resending", slTab: "failed" })}>Resend 17 slips</Button></>}>
      <h3 className="h6">Why they failed</h3>
      <div>{[["Phone switched off", "14 farmers"], ["Number not in service", "6 farmers"], ["Network timeout", "3 farmers"], ["Cost", "17 SMS, about KSh 17"]].map(([k, v]) => <div className="srow lg" key={k}><span>{k}</span><span>{v}</span></div>)}</div>
      <AlertBox tone="warning" title="6 numbers left out" action="Show the 6 farmers" onAction={() => { close(); ctx.set({ slTab: "failed" }); }}>They are not in service and would fail again. Update them in each farmer’s record, then resend.</AlertBox>
    </Modal>
  );
}

const SMS = {
  English: "Maziwa Bora: Nov pay for M-0412. 1,240 L, avg KSh 62.50/L = KSh 77,500. Less feed 9,000, loan 6,000. Net KSh 62,500 to M-Pesa 0712345678 on 12 Dec.",
  Kiswahili: "Maziwa Bora: Malipo ya Nov, M-0412. Lita 1,240, wastani KSh 62.50/L = KSh 77,500. Makato: chakula 9,000, mkopo 6,000. Utalipwa KSh 62,500 kwa M-Pesa 0712345678 tarehe 12 Des.",
};
function SlipDrawer({ ctx }) {
  const close = () => ctx.set({ overlay: null });
  const t = ctx.s.slipTab, lang = ctx.s.smsLang;
  return (
    <Drawer title="Wanjiru Kamau · November pay slip" sub="M-0412 · 0712 345 678 · Njabini Centre" onClose={close} low
      footer={<><Button kind="tertiary" onClick={() => ctx.toast("Pay slip PDF downloaded")}>Download PDF</Button><Button onClick={() => { close(); ctx.toast("Pay slip SMS resent to 0712 345 678"); }}>Resend SMS</Button></>}>
      <Tabs value={t} onChange={(v) => ctx.set({ slipTab: v })} items={[["Slip", "Slip"], ["SMS", "SMS"]]} />
      {t === "Slip" ? <>
        <div className="card tight" style={{ background: "var(--surface-brand-soft)", borderColor: "transparent", flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap" }}>
          <div><div className="t-body-r3">Net pay for November</div><div style={{ font: "800 32px/40px var(--font-display)" }} className="num">KSh 62,500</div></div>
          <div className="stack8" style={{ alignItems: "flex-end" }}><Badge tone="success">Approved</Badge><span className="t-body-r3">Pays Fri 12 Dec to M-Pesa 0712 345 678</span></div>
        </div>
        <div className="card tight" style={{ gap: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}><h3 className="h5">Earnings</h3><span className="muted t-body-r3">1,240 L in November</span></div>
          <SlipL k="Base price" d="1,240 L × KSh 55.00" a="68,200" /><SlipL k="Butterfat bonus" d="4.1% average, target 3.5%" a="5,580" /><SlipL k="Protein bonus" d="3.3% average, target 3.0%" a="1,860" />
          <SlipL k="Solids-not-fat" d="8.6% average, target 8.5%" a="992" /><SlipL k="Hygiene" d="Band A all month" a="868" /><SlipL k="Rejected milk" d="None in November" a="0" /><SlipL k="Gross pay" a="77,500" total />
        </div>
        <div className="card tight" style={{ gap: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}><h3 className="h5">Deductions</h3><span className="muted t-body-r3">19% of gross, under the 50% cap</span></div>
          <SlipL k="Feed" d="Dairy meal from the centre store" a="−9,000" /><SlipL k="Loan repayment" d="Loan L-0412-03, instalment 4 of 12" a="−6,000" /><SlipL k="Total deductions" a="−15,000" total />
        </div>
      </> : <>
        <div><Seg options={["English", "Kiswahili"]} value={lang} onChange={(v) => ctx.set({ smsLang: v })} /></div>
        <Sms meta={lang === "English" ? "English preview · sent in Kiswahili" : "Pay slip SMS as sent · Tue 8 Dec, 18:02"} text={SMS[lang]} n={lang === "English" ? "147 characters · 1 SMS" : "174 characters · 2 SMS"} />
        <h3 className="h5">Delivery</h3>
        <div>{[["Sent to", "0712 345 678 (Safaricom)"], ["Sent", "Tue 8 Dec, 18:02"], ["Delivered", "Tue 8 Dec, 18:02"], ["Language", "Kiswahili, from the member record"]].map(([k, v]) => <DLine key={k} k={k} v={v} />)}</div>
      </>}
    </Drawer>
  );
}

// ---------- 06. Disbursement ----------
const CH = [
  { id: "mpesa", icon: "device-mobile", name: "M-Pesa", sub: "Bulk payment (B2C)", amt: "KSh 61,204,310", n: 2402, ready: "2,402 payouts in one batch" },
  { id: "airtel", icon: "device-mobile", name: "Airtel Money", sub: "Bulk payment", amt: "KSh 7,912,446", n: 318, ready: "318 payouts in one batch" },
  { id: "bank", icon: "buildings", name: "Bank transfer", sub: "Equity Bank EFT file", amt: "KSh 5,433,212", n: 194, ready: "One EFT file for 194 accounts" },
];
// Per state: [badge, pct, meta, foot, ok/err/ind]
const CH_STATE = {
  ready: { mpesa: ["Ready"], airtel: ["Ready"], bank: ["Ready"] },
  sending: { mpesa: ["Sending", 75, "1,802 of 2,402 paid", "Started 06:00 · about 3 min left"], airtel: ["Sending", 50, "159 of 318 paid", "Started 06:00 · about 4 min left"], bank: ["Submitted", 50, "Waiting for Equity Bank", "File sent 06:02 · bank confirms by 14:00", "ind"] },
  paid: { mpesa: ["Paid", 100, "2,402 of 2,402 paid", "Finished 06:09", "ok"], airtel: ["Paid", 100, "318 of 318 paid", "Finished 06:38 after one retry", "ok"], bank: ["Paid", 100, "194 of 194 paid", "Confirmed by Equity Bank 13:42", "ok"] },
  held: { mpesa: ["Paid", 100, "2,402 of 2,402 paid", "Finished 06:09", "ok"], airtel: ["Held", 50, "159 paid · 159 held", "Airtel Money stopped responding at 06:14", "err"], bank: ["Submitted", 50, "Waiting for Equity Bank", "File sent 06:02 · bank confirms by 14:00", "ind"] },
  retrying: { mpesa: ["Paid", 100, "2,402 of 2,402 paid", "Finished 06:09", "ok"], airtel: ["Retrying", 75, "239 of 318 paid", "Retry started 06:31"], bank: ["Submitted", 50, "Waiting for Equity Bank", "File sent 06:02 · bank confirms by 14:00", "ind"] },
};
CH_STATE.recovered = CH_STATE.paid;
const BADGE = { Ready: ["info", "check-circle"], Sending: ["info", "paper-plane-tilt"], Submitted: ["pending", null], Paid: ["success", null], Held: ["error", null], Retrying: ["info", "arrows-clockwise"] };
const TOTALS = {
  ready: ["KSh 0", "Nothing sent yet", "0"], sending: ["KSh 49.88M", "67% of the run", "1,961"], paid: ["KSh 74.55M", "100% · bank confirmed 13:42", "2,914"],
  held: ["KSh 65.16M", "87% · 159 Airtel Money payouts held", "2,561"], retrying: ["KSh 67.15M", "90% of the run", "2,641"],
};
TOTALS.recovered = TOTALS.paid;

function Batch({ c, st, onRetry }) {
  const [b, pct, meta, foot, kind] = st;
  const [tone, ic] = BADGE[b];
  return (
    <div className="card tight" style={{ gap: 12 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <span className="icon-chip" style={{ width: 40, height: 40 }}><Icon name={c.icon} size={20} /></span>
        <div style={{ flex: 1 }}><div className="t-body-sb2">{c.name}</div><div className="muted t-body-r3">{c.sub}</div></div>
        <Badge tone={tone} icon={ic || undefined}>{b}</Badge>
      </div>
      <div><div className="num" style={{ font: "800 30px/38px var(--font-display)" }}>{c.amt}</div><div className="muted t-body-r3">{c.n.toLocaleString()} farmers</div></div>
      {pct === undefined ? <div className="muted t-body-r3" style={{ borderTop: "1px solid var(--border-default)", paddingTop: 12 }}>{c.ready}</div> : <>
        <PBar label="Paid" pct={pct} meta={meta} state={kind === "ok" ? "ok" : kind === "err" ? "err" : kind === "ind" ? "ind" : undefined} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}><span className="muted t-body-r3">{foot}</span>{onRetry && <Button kind="secondary" sm onClick={onRetry}>Retry 159</Button>}</div>
      </>}
    </div>
  );
}

const BOUNCED = [
  ["SK", "Samuel Kariuki", "M-0390", "Bank · Equity account closed", "KSh 48,060", "Update account"],
  ["MN", "Margaret Njeri", "M-0401", "Bank · account name does not match", "KSh 18,940", "Check details"],
  ["TN", "Tom Njuguna", "M-0569", "M-Pesa · number not in service", "KSh 38,020", "Update number"],
  ["LK", "Lilian Kamau", "M-1345", "Airtel Money · number not in service", "KSh 31,190", "Update number"],
  ["PM", "Patrick Mwangi", "M-0977", "M-Pesa · number not in service", "KSh 25,660", "Update number"],
];

export const disb = {
  "disb.channels": (ctx) => {
    const st = ctx.s.dbState;
    const recon = st === "reconcile" || st === "closed";
    const loading = st === "loading";
    const cs = CH_STATE[recon ? "paid" : loading ? "ready" : st];
    const desc = { sending: "November 2026 · sending since 06:00 · pay day Fri 12 Dec", held: "November 2026 · 1 channel held · pay day Fri 12 Dec", reconcile: "November 2026 · statements checked · 5 payouts bounced", closed: "November 2026 · closed Fri 12 Dec, 15:31" }[st] || "November 2026 · KSh 74,549,968 to 2,914 farmers · pay day Fri 12 Dec";
    const main = {
      ready: { icon: "paper-plane-tilt", label: "Send all batches", on: () => ctx.set({ dbState: "sending" }) },
      loading: { icon: "paper-plane-tilt", label: "Send all batches", disabled: true },
      sending: { icon: "paper-plane-tilt", label: "Sending…", disabled: true },
      held: { icon: "arrows-clockwise", label: "Retry Airtel Money", on: () => ctx.set({ dbState: "retrying" }) },
      retrying: { icon: "arrows-clockwise", label: "Retrying…", disabled: true },
      paid: { icon: "scales", label: "Reconcile", on: () => ctx.set({ dbState: "reconcile" }) },
      recovered: { icon: "scales", label: "Reconcile", on: () => ctx.set({ dbState: "reconcile" }) },
      reconcile: { icon: "lock", label: "Close pay run", on: () => ctx.set({ overlay: "close", tellFive: true }) },
      closed: { icon: "lock", label: "Closed", disabled: true },
    }[st];
    const alert = st === "held" ? { tone: "warning", title: "Airtel Money payouts held", body: "Airtel Money stopped responding at 06:14. 159 payouts are held; M-Pesa and the bank are not affected." }
      : st === "recovered" ? { tone: "success", title: "Airtel Money recovered", body: "All 318 Airtel Money payouts went through by 06:38." }
      : st === "paid" ? { tone: "success", title: "November pay sent", body: "KSh 74,549,968 to 2,914 farmers. Reconcile once the statements are in." }
      : st === "closed" ? { tone: "success", title: "November pay run closed", body: "5 bounced payouts (KSh 161,870) carried into December. Farmers told by SMS." } : null;
    const T = TOTALS[recon ? "paid" : loading ? "ready" : st];
    return {
      active: "Payments", crumbs: [["Payments", null], "November 2026"], title: "Disbursement", desc,
      actions: [{ kind: "tertiary", icon: "download-simple", label: "Download batch files", on: () => ctx.toast("M-Pesa, Airtel Money and EFT batch files downloaded") }, main],
      alert,
      body: <>
        {st === "sending" && <Timer ms={2800} run={() => ctx.set({ dbState: "held" })} />}
        {st === "retrying" && <Timer ms={2600} run={() => ctx.set({ dbState: "recovered" })} />}
        {st === "loading" && <Timer ms={1300} run={() => ctx.set({ dbState: "ready" })} />}
        {loading ? <>
          <div className="grid3">{[0, 1, 2].map((i) => <div className="tile" key={i}><Skel h={16} w="40%" /><Skel h={40} w="70%" /><Skel h={14} w="60%" /></div>)}</div>
          <div className="grid3">{[0, 1, 2].map((i) => <div className="card tight" key={i}><Skel h={40} w="60%" /><Skel h={36} w="80%" /><Skel h={12} /><Skel h={14} w="50%" /></div>)}</div>
        </> : <>
          <div className="grid3">
            {recon ? <>
              <Kpi label="Sent" value="KSh 74,549,968" sub="2,914 payouts" />
              <Kpi label="Confirmed by providers" value="KSh 74,388,098" sub="2,909 payouts" />
              <Kpi label="Bounced" value="KSh 161,870" sub="5 payouts to fix" />
            </> : <>
              <Kpi label="To pay" value="KSh 74.55M" sub="2,914 farmers · pay day Fri 12 Dec" />
              <Kpi label="Paid so far" value={T[0]} sub={T[1]} />
              <Kpi label="Farmers paid" value={T[2]} sub="of 2,914" />
            </>}
          </div>
          <div className="grid3" style={{ alignItems: "stretch" }}>
            {CH.map((c) => recon ? (
              <Batch key={c.id} c={c} st={[{ mpesa: "2 bounced", airtel: "1 bounced", bank: "2 bounced" }[c.id], 100, { mpesa: "2,400 of 2,402 confirmed", airtel: "317 of 318 confirmed", bank: "192 of 194 confirmed" }[c.id], { mpesa: "Statement checked 15:10", airtel: "Statement checked 15:12", bank: "Statement checked 15:20" }[c.id], "ok"]} />
            ) : <Batch key={c.id} c={c} st={cs[c.id]} onRetry={st === "held" && c.id === "airtel" ? () => ctx.set({ dbState: "retrying" }) : null} />)}
          </div>
          {recon && <div className="tgroup">
            <div><h3 className="h5">Bounced payouts</h3><span className="muted t-body-r2">{st === "closed" ? "Carried into December. Farmers told by SMS." : "Fix before closing, or they carry into December"}</span></div>
            <div>{BOUNCED.map(([ini, n, m, why, amt, act]) => (
              <div className="xrow" key={n}>
                <Avatar initials={ini} size={40} />
                <div className="who"><b>{n}</b><span className="mono">{m}</span><div className="why"><Badge tone="error">Bounced</Badge>{why}</div></div>
                <span className="amt">{amt}</span>
                <Button kind="secondary" sm onClick={() => ctx.toast("In the full product this opens the farmer record")}>{act}</Button>
              </div>))}</div>
          </div>}
        </>}
      </>,
      overlay: ctx.s.overlay === "close" ? (
        <Modal title="Close November pay run?" sub="You can’t change it after closing." onClose={() => ctx.set({ overlay: null })}
          footer={<><Button kind="tertiary" onClick={() => ctx.set({ overlay: null })}>Cancel</Button><Button onClick={() => ctx.set({ overlay: null, dbState: "closed" })}>Close pay run</Button></>}>
          <div>{[["Paid", "2,909 farmers · KSh 74,388,098"], ["Carried into December", "5 farmers · KSh 161,870"], ["Statements", "M-Pesa, Airtel Money and Equity Bank checked"]].map(([k, v]) => <div className="srow lg" key={k}><span>{k}</span><span>{v}</span></div>)}</div>
          <Check on={ctx.s.tellFive} onClick={() => ctx.set({ tellFive: !ctx.s.tellFive })} help="They get the reason and what to bring to the centre.">Tell the 5 farmers by SMS that their pay is delayed</Check>
        </Modal>
      ) : null,
    };
  },
};

// Batch cards show a bounced count instead of a status word during reconcile.
BADGE["2 bounced"] = ["error", null]; BADGE["1 bounced"] = ["error", null];

// ---------- 07. Pay rules ----------
const RULE = ({ chip, chipTone, title, sub, value, status = ["success", "Active"] }) => (
  <div className="card tight" style={{ flexDirection: "row", alignItems: "center", gap: 16, padding: "14px 16px" }}>
    <span style={{ width: 72, flex: "none" }}><Badge tone={chipTone || "neutral"} icon={chipTone ? undefined : false}>{chip}</Badge></span>
    <span style={{ flex: 1, minWidth: 0 }}><div className="t-body-sb2">{title}</div><div className="muted t-body-r3">{sub}</div></span>
    <span className="num t-body-r1" style={{ whiteSpace: "nowrap" }}>{value}</span>
    <span style={{ width: 92, display: "flex", justifyContent: "flex-end" }}><Badge tone={status[0]}>{status[1]}</Badge></span>
  </div>
);
const Section = ({ title, note, children }) => (
  <div className="stack8" style={{ gap: 12 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}><h2 className="h5" style={{ font: "600 20px/28px var(--font-display)" }}>{title}</h2>{note && <span className="muted t-body-r3">{note}</span>}</div>
    {children}
  </div>
);

export const rules = {
  "rules.inforce": (ctx) => {
    const sch = ctx.s.v4Scheduled, loading = ctx.s.rulesLoading;
    const ov = ctx.s.overlay;
    return {
      active: "Pay rules", crumbs: [["Payments", null], "Pay rules"], title: "Pay rules",
      desc: sch ? "Version 3 in force · version 4 from 1 Jan 2027" : "Version 3 in force since 1 Nov 2026 · all centres",
      actions: [{ kind: "tertiary", icon: "clock", label: "Version history", on: () => ctx.set({ overlay: "history" }) },
        { kind: "secondary", icon: "sparkle", label: "Simulate a change", on: () => ctx.set({ overlay: "simulate", sim: "ask" }) },
        { icon: "plus", label: "New version", disabled: sch, title: sch ? "Version 4 is already scheduled" : undefined, on: () => ctx.set({ overlay: "newver", nvStep: 0, nvDraft: false }) }],
      alert: sch && ctx.s.v4Alert ? { tone: "success", title: "Version 4 scheduled for 1 Jan 2027", body: "December still uses version 3." } : null,
      body: <>
        {loading && <Timer ms={1300} run={() => ctx.set({ rulesLoading: false })} />}
        <div className="split wide">
          {loading ? <div className="stack">{[0, 1, 2].map((i) => <div className="stack8" key={i}><Skel h={24} w="30%" /><Skel h={60} r={12} /><Skel h={60} r={12} /></div>)}</div> : <div className="stack" style={{ gap: 24 }}>
            <Section title="Base price">
              <RULE chip="Base" title="Base price" sub="All accepted milk, every centre" value="KSh 55.00 / L" />
              {sch && <RULE chip="Base" title="Base price from 1 Jan 2027" sub="Version 4 · processor raised its buying price" value="KSh 56.50 / L" status={["pending", "Scheduled"]} />}
            </Section>
            <Section title="Quality bonuses" note="Paid on the farmer’s monthly average">
              <RULE chip="Fat" title="Butterfat bonus" sub="For each 0.1% above 3.5%" value="+KSh 0.75 / L" />
              <RULE chip="Protein" title="Protein bonus" sub="For each 0.1% above 3.0%" value="+KSh 0.50 / L" />
              <RULE chip="SNF" title="Solids-not-fat bonus" sub="For each 0.1% above 8.5%" value="+KSh 0.80 / L" />
            </Section>
            <Section title="Hygiene bands" note="From the monthly bacterial count at the centre lab">
              <RULE chip="Band A" chipTone="success" title="Hygiene band A" sub="Under 100,000 cfu/ml" value="+KSh 0.70 / L" />
              <RULE chip="Band B" chipTone="info" title="Hygiene band B" sub="100,000 to 500,000 cfu/ml" value="KSh 0.00 / L" />
              <RULE chip="Band C" chipTone="warning" title="Hygiene band C" sub="500,000 to 1,000,000 cfu/ml" value="−KSh 1.00 / L" />
              <RULE chip="Band D" chipTone="error" title="Hygiene band D" sub="Over 1,000,000 cfu/ml" value="−KSh 3.00 / L" />
              {sch && <RULE chip="Band D" chipTone="error" title="Hygiene band D from 1 Jan 2027" sub="Version 4 · stricter for the dirtiest milk" value="−KSh 5.00 / L" status={["pending", "Scheduled"]} />}
            </Section>
          </div>}
          <div className="stack">
            <div className="card tight">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h3 className="h5">Version 3</h3><Badge tone="success">In force</Badge></div>
              <div>{[["Effective", "1 Nov 2026"], ["Approved", "Board, 28 Oct 2026"], ["Applies to", "All centres"], ["Next", sch ? "Version 4 from 1 Jan 2027" : "None scheduled"]].map(([k, v]) => <DLine key={k} k={k} v={v} />)}</div>
            </div>
            <div className="card tight">
              <h3 className="h5">Deduction cap</h3>
              <div style={{ font: "800 32px/40px var(--font-display)" }}>50% of gross pay</div>
              <p className="muted t-body-r3" style={{ margin: 0 }}>Farmers always keep at least half their gross pay. Anything over the cap carries into the next pay run. Order: loans, then feed, then input credit.</p>
              <div className="card tight" style={{ padding: 12, gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span className="t-body-sb2">Wanjiru, November</span><span className="t-body-r3">KSh 15,000 of KSh 38,750</span></div>
                <div className="pbar ok" style={{ gap: 6 }}><div className="tr"><div className="fl" style={{ width: "39%" }} /></div><div className="m"><Icon name="check-circle" size={14} style={{ color: "var(--status-success-icon)" }} />Within the cap · KSh 23,750 left</div></div>
              </div>
            </div>
            <div className="card tight"><h3 className="h5">Rejected milk</h3><p className="muted t-body-r3" style={{ margin: 0 }}>Not paid. The farmer gets an SMS receipt with the reason at the time of delivery.</p></div>
          </div>
        </div>
      </>,
      overlay: ov === "history" ? <History ctx={ctx} /> : ov === "newver" ? <NewVersion ctx={ctx} /> : ov === "simulate" ? <Simulate ctx={ctx} /> : null,
    };
  },
};

function History({ ctx }) {
  const sch = ctx.s.v4Scheduled;
  const rows = [
    ...(sch ? [["Version 4", "From 1 Jan 2027 · base KSh 56.50, band D −5.00", ["pending", "Scheduled"]]] : []),
    ["Version 3", "1 Nov 2026 to now · protein bonus added", ["success", "In force"]],
    ["Version 2", "1 Jun to 31 Oct 2026 · base KSh 53.50", ["neutral", "Ended"]],
    ["Version 1", "1 Jan to 31 May 2026 · base KSh 52.00", ["neutral", "Ended"]],
  ];
  return (
    <Drawer title="Version history" sub="Pay rules · all centres" onClose={() => ctx.set({ overlay: null })} low>
      <div className="stack8">{rows.map(([t, s, b]) => (
        <div key={t} className="card tight" style={{ flexDirection: "row", alignItems: "center" }}>
          <span style={{ flex: 1 }}><div className="t-body-sb2">{t}</div><div className="muted t-body-r3">{s}</div></span><Badge tone={b[0]}>{b[1]}</Badge>
        </div>))}</div>
    </Drawer>
  );
}

const NumF = ({ label, value, help, onChange }) => <Field label={label} value={value} unit="KSh / L" helper={help} onChange={onChange} inputMode="decimal" />;
const Farmer = ({ who, sub, amt, bad }) => (
  <div className="srow lg" style={{ alignItems: "center" }}><span><div className="t-body-sb2" style={{ fontWeight: 600 }}>{who}</div><div className="muted t-body-r3">{sub}</div></span>
    <span style={{ color: bad ? "var(--status-error-text)" : "var(--status-success-text)" }}>{amt}</span></div>
);

function NewVersion({ ctx }) {
  const step = ctx.s.nvStep, draft = ctx.s.nvDraft;
  const close = () => ctx.set({ overlay: null });
  const v = ctx.s.nv;
  const set = (p) => ctx.set({ nv: { ...v, ...p } });
  const base = draft ? "57.00" : v.base, bd = draft ? "−6.00" : v.bandD;
  return (
    <Drawer size="lg" title="New version" sub="Pay rules · version 4 · all centres" onClose={close}
      footer={step === 0 ? <><Button kind="tertiary" onClick={close}>Cancel</Button><Button onClick={() => ctx.set({ nvStep: 1 })}>See impact</Button></>
        : <><Button kind="tertiary" onClick={() => ctx.set({ nvStep: 0 })}>Back</Button><Button onClick={() => ctx.set({ overlay: null, v4Scheduled: true, v4Alert: true })}>Schedule version 4</Button></>}>
      <Stepper steps={["Changes", "Impact", "Schedule"]} at={step} />
      {step === 0 ? <>
        {draft && <AlertBox tone="info" icon="sparkle" title="Drafted from your simulation" action="Back to the simulation" onAction={() => ctx.set({ overlay: "simulate", sim: "result" })}>Check each number and the start date, then see the impact again.</AlertBox>}
        <h3 className="h5">Version 4</h3>
        <div className="fgrid">
          <Field label="Applies from" value="1 Jan 2027 · January pay run" trailIcon="calendar-blank" helper="Milk delivered from this date is priced with version 4." />
          <Field label="Why it changed" value={draft ? "Simulated on 9 Dec: base KSh 57, band D −KSh 6" : "Processor raised its buying price from 1 Jan 2027"} onChange={() => {}} />
        </div>
        <h3 className="h5">Base price</h3>
        <div className="fgrid"><NumF label="Base price" value={base} help="Was 55.00" onChange={(x) => set({ base: x })} /></div>
        <h3 className="h5">Quality bonuses</h3>
        <div className="grid3"><NumF label="Butterfat" value="0.75" help="Per 0.1% above 3.5%" /><NumF label="Protein" value="0.50" help="Per 0.1% above 3.0%" /><NumF label="Solids-not-fat" value="0.80" help="Per 0.1% above 8.5%" /></div>
        <h3 className="h5">Hygiene bands</h3>
        <div className="grid4"><NumF label="Band A" value="+0.70" help="Under 100k cfu/ml" /><NumF label="Band B" value="0.00" help="100k–500k" /><NumF label="Band C" value="−1.00" help="500k–1M" /><NumF label="Band D" value={bd} help="Was −3.00" onChange={(x) => set({ bandD: x })} /></div>
      </> : <>
        <div className="grid3">
          <Kpi label="Extra pay a month, KSh" value={draft ? "2.51M" : "1.89M"} sub="On November volumes" />
          <Kpi label="Farmers paid more" value="2,872" sub="of 2,914" />
          <Kpi label="Farmers paid less" value="42" sub={draft ? "Band D · about KSh 440 each" : "Band D · about KSh 220 each"} />
        </div>
        <h3 className="h5">What it means for a farmer</h3>
        <div>
          <Farmer who="Wanjiru Kamau, M-0412" sub="Band A · 1,240 L in November" amt={draft ? "+KSh 2,480" : "+KSh 1,860"} />
          <Farmer who="Average farmer" sub="441 L a month" amt={draft ? "+KSh 863" : "+KSh 649"} />
          <Farmer who="Joseph Kamau, M-0418" sub="Band D · 690 L in November" amt={draft ? "−KSh 690" : "−KSh 345"} bad />
        </div>
        <AlertBox tone="info" title="December still uses version 3" action="View schedule" onAction={() => ctx.toast("Step 3, Schedule, isn’t drawn as its own screen")}>The first pay slips with version 4 go out after the January pay run, in early February.</AlertBox>
      </>}
    </Drawer>
  );
}

const STARTERS = [["Raise the base price by KSh 1", "Everyone, from the next pay run"], ["Pay more for protein", "KSh 0.75 per 0.1% above 3.0% instead of 0.50"], ["Lower the deduction cap to 40%", "Farmers keep more of each month’s pay"]];
function Simulate({ ctx }) {
  const st = ctx.s.sim, close = () => ctx.set({ overlay: null });
  const q = ctx.s.simQ;
  const disc = <div className="disclaimer"><Icon name="info" size={14} />The assistant can make mistakes. Check the numbers before you make a version.</div>;
  const footer = st === "ask" ? <><Button kind="tertiary" onClick={close}>Cancel</Button><Button icon="sparkle" disabled={!q.trim()} onClick={() => ctx.set({ sim: "working" })}>Simulate</Button></>
    : st === "result" ? <><Button kind="tertiary" onClick={() => ctx.set({ sim: "ask" })}>Ask something else</Button><Button onClick={() => ctx.set({ overlay: "newver", nvStep: 0, nvDraft: true })}>Use as new version</Button></> : null;
  return (
    <Drawer size="lg" title="Simulate a change" sub="Pay rules assistant · November deliveries" onClose={close} footer={footer}>
      {st === "working" && <Timer ms={2400} run={() => ctx.set({ sim: "result" })} />}
      {st === "ask" ? <>
        <div className="assistant"><span className="icon-chip"><Icon name="sparkle" size={20} /></span><div><div className="t-body-sb2">Pay rules assistant</div><div className="t-body-r2 muted">Ask what would happen if the pay rules changed. I work it out on November’s deliveries for 2,914 farmers. Nothing changes until you make a new version.</div></div></div>
        <div className="field">
          <label htmlFor="sim-q">What if…</label>
          <div className="box" style={{ height: "auto", alignItems: "flex-start", padding: 12 }}><textarea id="sim-q" rows={3} maxLength={300} value={q} onChange={(e) => ctx.set({ simQ: e.target.value })} style={{ border: 0, outline: 0, background: "none", resize: "vertical", width: "100%", font: "400 14px/20px var(--font-body)", color: "var(--text-primary)" }} /></div>
          <span className="msg" style={{ display: "flex", justifyContent: "space-between" }}><span>Write it the way you would say it. Prices in KSh per litre.</span><span>{q.length} / 300</span></span>
        </div>
        {disc}
        <h3 className="h6">Or start from one of these</h3>
        <div className="stack8">{STARTERS.map(([t, s]) => (
          <button key={t} className="choice" onClick={() => ctx.set({ simQ: t })}><Icon name="sparkle" size={18} /><span><div className="t">{t}</div><div className="s">{s}</div></span></button>))}</div>
      </> : <>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}><span className="muted t-body-r3">You asked</span><div className="sms" style={{ maxWidth: 480 }}><div className="bubble">{q}</div></div></div>
        {st === "working" ? <>
          <div className="assistant"><span className="icon-chip"><Icon name="sparkle" size={20} /></span><div className="t-body-r2">Pricing November’s 1,284,560 L again with your changes…</div></div>
          <PBar label="Simulating on November deliveries" pct={60} state="ind" meta="2,914 farmers · usually under 10 seconds" />
        </> : <>
          <div className="assistant"><span className="icon-chip"><Icon name="sparkle" size={20} /></span><div className="t-body-r2">Here is what changes and what it would have meant in November. The cap and the quality bonuses stay as they are.</div></div>
          <h3 className="h5">What I changed</h3>
          <RULE chip="Base" title="Base price" sub="Was KSh 55.00 / L" value="KSh 57.00 / L" status={["info", "Simulated"]} />
          <RULE chip="Band D" chipTone="error" title="Hygiene band D" sub="Was −KSh 3.00 / L · over 1,000,000 cfu/ml" value="−KSh 6.00 / L" status={["info", "Simulated"]} />
          <div className="grid3">
            <Kpi label="Extra pay a month, KSh" value="2.51M" sub="On November volumes" />
            <Kpi label="Farmers paid more" value="2,872" sub="of 2,914" />
            <Kpi label="Farmers paid less" value="42" sub="Band D · about KSh 440 each" />
          </div>
          <h3 className="h5">What it means for a farmer</h3>
          <div>
            <Farmer who="Wanjiru Kamau, M-0412" sub="Band A · 1,240 L in November" amt="+KSh 2,480" />
            <Farmer who="Average farmer" sub="441 L a month" amt="+KSh 863" />
            <Farmer who="Joseph Kamau, M-0418" sub="Band D · 690 L in November" amt="−KSh 690" bad />
          </div>
          <details className="card tight"><summary className="t-body-sb2" style={{ cursor: "pointer" }}>How I worked this out</summary><p className="t-body-r3 muted" style={{ margin: "8px 0 0" }}>November deliveries priced again with only these two changes. It does not include what the processor pays the cooperative.</p></details>
          <div><A onClick={() => ctx.toast("The list of 42 farmers isn’t drawn yet")}>Show the 42 farmers paid less</A></div>
          {disc}
        </>}
      </>}
    </Drawer>
  );
}

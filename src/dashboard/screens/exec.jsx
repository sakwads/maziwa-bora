// Joseph M., cooperative chair: 08. Centres, 09. Pay and margin, 10. Milk trace (04 Dashboard). Executive screens sit on background/cool.
import { useEffect } from "react";
import { A, AlertBox, Badge, Button, ChartCard, Check, DLine, Field, Icon, Kpi, Radio, Skel, SkelTable, SyncBar, Table, Tabs, TFoot, Two } from "../ui.jsx";
import { Drawer, Modal } from "../overlays.jsx";

function Timer({ ms, run }) { useEffect(() => { const t = setTimeout(run, ms); return () => clearTimeout(t); }, []); return null; }
const Chev = () => <span className="acts"><Icon name="caret-right" size={18} /></span>;
const Q = { Good: "success", Watch: "warning", Concern: "error", Healthy: "success", Thin: "warning", "Loses money": "error", "Up to 8 Dec": "pending" };
const qb = (t) => <Badge tone={Q[t] || "neutral"}>{t}</Badge>;
const Last = () => <span className="muted t-body-r3">Last synced 10:42 · Tue 9 Dec</span>;

// Month picker (Change month): popover under the page actions.
function MonthPicker({ ctx, onPick }) {
  const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const cur = ctx.s.month === "dec" ? "Dec" : "Nov";
  useEffect(() => { const k = (e) => e.key === "Escape" && ctx.set({ overlay: null }); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  return <>
    <div className="scrim" style={{ background: "transparent" }} onClick={() => ctx.set({ overlay: null })} />
    <div className="popover" role="dialog" aria-label="Change month" style={{ position: "fixed", top: 150, right: 180, width: 280, padding: 16, zIndex: 60 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button className="btn icon" aria-label="Previous year" disabled><Icon name="caret-left" size={18} /></button><b>2026</b><button className="btn icon" aria-label="Next year" disabled><Icon name="caret-right" size={18} /></button>
      </div>
      <div className="monthgrid">{M.map((m) => <button key={m} className={m === cur ? "on" : ""} aria-pressed={m === cur} disabled={m !== "Nov" && m !== "Dec" && m !== "Oct"}
        onClick={() => m === "Oct" ? ctx.toast("October isn’t drawn in this prototype") : onPick(m === "Dec" ? "dec" : "nov")}>{m}</button>)}</div>
      <div className="muted t-body-r3">December is still open: figures so far.</div>
    </div>
  </>;
}

function ExportModal({ ctx, title, sub, pdf, xls, include, done }) {
  const close = () => ctx.set({ overlay: null });
  const fmt = ctx.s.exFmt;
  return (
    <Modal title={title} sub={sub} onClose={close} footer={<><Button kind="tertiary" onClick={close}>Cancel</Button><Button icon="download-simple" onClick={() => ctx.set({ overlay: null, exported: done })}>Export</Button></>}>
      <div className="grid2">
        {[["pdf", "file-text", "Board pack (PDF)", pdf], ["xls", "table", "Spreadsheet (Excel)", xls]].map(([id, ic, t, s]) => (
          <button key={id} className={`optc ${fmt === id ? "on" : ""}`} role="radio" aria-checked={fmt === id} onClick={() => ctx.set({ exFmt: id })}><Icon name={ic} size={20} /><b>{t}</b><span>{s}</span></button>))}
      </div>
      <Field label="Month" value={ctx.s.month === "dec" ? "December 2026 (so far)" : "November 2026"} select />
      <div className="field"><span className="lab">Include</span>
        <div className="stack8">{include.map((x) => <Check key={x} on={!ctx.s.exOff.includes(x)} onClick={() => ctx.set({ exOff: ctx.s.exOff.includes(x) ? ctx.s.exOff.filter((y) => y !== x) : [...ctx.s.exOff, x] })}>{x}</Check>)}</div></div>
    </Modal>
  );
}

// ---------- 08. Centres ----------
const CENTRES_NOV = [
  ["Ol Kalou", 512, "233,390 L", "4.1%", "3.3%", "66%", "9%", "1.9%", "Good", "KSh 14,852,233"],
  ["Njabini", 486, "218,120 L", "4.1%", "3.4%", "68%", "8%", "1.8%", "Good", "KSh 13,946,178"],
  ["Kinangop", 402, "179,610 L", "4.0%", "3.3%", "61%", "11%", "2.2%", "Good", "KSh 11,339,696"],
  ["Engineer", 361, "159,120 L", "3.9%", "3.2%", "58%", "13%", "2.4%", "Watch", "KSh 9,966,201"],
  ["Ndaragwa", 318, "133,800 L", "3.7%", "3.1%", "41%", "28%", "7.2%", "Concern", "KSh 8,004,287"],
  ["Geta", 297, "130,020 L", "4.0%", "3.3%", "63%", "10%", "2.0%", "Good", "KSh 8,234,928"],
  ["Kipipiri", 289, "124,490 L", "3.9%", "3.2%", "55%", "15%", "2.6%", "Watch", "KSh 7,772,221"],
  ["Wanjohi", 249, "106,010 L", "3.8%", "3.2%", "52%", "18%", "2.9%", "Watch", "KSh 6,554,624"],
];
const CENTRES_DEC = [
  ["Ol Kalou", 512, "66,920 L", "4.1%", "3.3%", "67%", "8%", "1.7%", "Good", "KSh 4,258,789"],
  ["Njabini", 486, "62,540 L", "4.1%", "3.4%", "69%", "7%", "1.6%", "Good", "KSh 3,998,808"],
  ["Kinangop", 402, "51,500 L", "4.0%", "3.3%", "62%", "10%", "2.3%", "Good", "KSh 3,251,710"],
  ["Engineer", 361, "45,630 L", "3.9%", "3.2%", "58%", "13%", "2.3%", "Watch", "KSh 2,857,807"],
  ["Ndaragwa", 318, "38,370 L", "3.8%", "3.1%", "46%", "22%", "4.6%", "Concern", "KSh 2,295,293"],
  ["Geta", 297, "35,300 L", "4.0%", "3.3%", "63%", "10%", "2.0%", "Up to 8 Dec", "KSh 2,235,902"],
  ["Kipipiri", 289, "35,700 L", "3.9%", "3.2%", "56%", "14%", "2.6%", "Watch", "KSh 2,228,751"],
  ["Wanjohi", 249, "28,780 L", "3.8%", "3.2%", "53%", "17%", "2.8%", "Up to 8 Dec", "KSh 1,779,467"],
];
const NOV_RATES = [["Ol Kalou", 1.9], ["Njabini", 1.8], ["Kinangop", 2.2], ["Engineer", 2.4], ["Ndaragwa", 7.2], ["Geta", 2.0], ["Kipipiri", 2.6], ["Wanjohi", 2.9]];
const DEC_RATES = [["Ol Kalou", 1.7], ["Njabini", 1.6], ["Kinangop", 2.3], ["Engineer", 2.3], ["Ndaragwa", 4.6], ["Geta", 2.0, "to 8 Dec"], ["Kipipiri", 2.6], ["Wanjohi", 2.8, "to 8 Dec"]];

function RejectionChart({ rates }) {
  const H = 150, max = 8;
  return (
    <div className="cols" style={{ gridTemplateColumns: `repeat(${rates.length}, 1fr)`, height: H + 56 }}>
      <div className="target" style={{ bottom: 40 + (3 / max) * H }}><span>Target 3%</span></div>
      {rates.map(([c, v, note], i) => (
        <div className="col" key={c} style={{ zIndex: 1 }}>
          <div className={`bar ${v > 3 ? "flag" : ""}`} style={{ height: (v / max) * H, animationDelay: `${i * 50}ms` }} />
          <span className="lab">{c}</span>
          <span className={`v ${v > 3 ? "flag" : ""}`}>{v > 3 && <Icon name="warning" size={14} />}{v.toFixed(1)}%</span>
          {note && <span className="lab">{note}</span>}
        </div>
      ))}
    </div>
  );
}

function CentreTable({ ctx, rows, dec, onlyAttention }) {
  const r = onlyAttention ? rows.filter((x) => x[0] === "Ndaragwa") : rows;
  return <>
    <Table sorted={1} cols={[{ label: "Centre", sort: "both" }, { label: "Litres", r: true, sort: "down" }, { label: "Butterfat", r: true, sort: "both" }, { label: "Protein", r: true, sort: "both" }, { label: "Band A", r: true, sort: "both" }, { label: "Bands C–D", r: true, sort: "both" }, { label: "Rejection", r: true, sort: "both" }, { label: "Quality" }, { label: dec ? "Pay so far (est.)" : "Gross pay", r: true, sort: "both" }, { label: "", r: true }]}
      onRow={(i) => r[i][0] === "Ndaragwa" ? ctx.go("centres.ndaragwa") : ctx.toast(`Only Ndaragwa’s page is drawn`)}
      rows={r.map((x) => [<Two a={x[0]} b={`${x[1]} farmers`} />, x[2], x[3], x[4], x[5], x[6], x[7], qb(x[8]), x[9], <Chev />])} />
    <TFoot rpp={false} text={onlyAttention ? "Showing 1 of 8 centres · rejection above the 3% target or Bands C–D above 25%" : dec ? "Showing all 8 centres · 1–9 December 2026" : "Showing all 8 centres · November 2026"} />
  </>;
}

const NDG_STATS = (dec) => dec
  ? { big: "4.6% rejected", delta: "−2.6 pts", tone: "good", trend: "down", sub: "vs November (7.2%)", rows: [["Bands C–D", "22% of litres"], ["Butterfat", "3.8%"], ["Litres so far", "38,370 L"]] }
  : { big: "7.2% rejected", delta: "+2.1 pts", tone: "bad", trend: "up", sub: "vs October (5.1%)", rows: [["Bands C–D", "28% of litres"], ["Butterfat", "3.7%"], ["Average price", "KSh 59.82 / L"], ["Farmers", "318"]] };

function Spot({ title, big, delta, tone, trend, sub, rows, link, onLink }) {
  return (
    <div className="card tight statcard">
      <span className="t-body-sb2">{title}</span>
      <span className="big num">{big}</span>
      {delta && <span style={{ display: "flex", gap: 8, alignItems: "center", font: "400 12px/16px var(--font-body)", color: "var(--text-secondary)" }}>
        <span className={`delta ${tone}`}><Icon name={trend === "up" ? "trend-up" : "trend-down"} size={14} />{delta}</span>{sub}</span>}
      {rows && <div>{rows.map(([k, v]) => <div className="srow" key={k}><span>{k}</span><span>{v}</span></div>)}</div>}
      {link && <A onClick={onLink}>{link} <Icon name="caret-right" size={14} /></A>}
    </div>
  );
}

export const centres = {
  "centres.overview": (ctx) => {
    const dec = ctx.s.month === "dec", loading = ctx.s.cLoading, att = ctx.s.cTab === "attention";
    const ov = ctx.s.overlay;
    const nd = NDG_STATS(dec);
    return {
      cool: true, active: "Centres", crumbs: [["Insights", null], "Centres"], title: "All centres",
      desc: dec ? "December 2026 so far · 1–9 Dec · paid at month end" : "November 2026 · pay run closed · 8 centres, 2,914 farmers",
      actions: [{ kind: "secondary", icon: "calendar-blank", label: "Change month", on: () => ctx.set({ overlay: "picker" }) },
        { kind: "secondary", icon: "chart-bar", label: "See ranking", on: () => ctx.go("centres.ranking") },
        { icon: "download-simple", label: "Export report", on: () => ctx.set({ overlay: "export", exFmt: "pdf", exOff: [] }) }],
      alert: ctx.s.exported === "centres" ? { tone: "success", title: "Board report ready", body: "November 2026 board pack (PDF, 6 pages) is in your Downloads.", action: "Open", onAction: () => ctx.toast("The PDF isn’t part of this prototype") } : null,
      body: <>
        {loading && <Timer ms={1400} run={() => ctx.set({ cLoading: false })} />}
        {dec ? <SyncBar state="partial" text="6 of 8 centres up to date · Geta and Wanjohi last reported Mon 18:10" right={<Last />} />
          : <SyncBar text="Synced 10:42 · all 8 centres reported" right={<Last />} />}
        <div className="grid4">
          {loading ? [0, 1, 2, 3].map((i) => <div className="tile" key={i}><Skel h={16} w="50%" /><Skel h={40} w="70%" /><Skel h={14} w="60%" /></div>) : dec ? <>
            <Kpi label="Litres so far" value="364,740 L" delta="+1.8%" trend="up" tone="good" sub="vs 1–9 November" />
            <Kpi label="Butterfat · protein" value="4.0% · 3.3%" delta="0.0 pts" trend="flat" sub="same as November" />
            <Kpi label="Rejection rate" value="2.3%" delta="−0.4 pts" trend="down" tone="good" sub="vs November · target 3%" />
            <Kpi label="Pay so far (estimate)" value="KSh 22.9 M" sub="at pay rules v3 · paid in January" />
          </> : <>
            <Kpi label="Litres collected" value="1,284,560 L" delta="+3.1%" trend="up" tone="good" sub="vs October" />
            <Kpi label="Butterfat · protein" value="4.0% · 3.3%" delta="+0.1 pts" trend="up" tone="good" sub="butterfat vs October" />
            <Kpi label="Rejection rate" value="2.7%" delta="+0.3 pts" trend="up" tone="warning" sub="vs October · target 3%" />
            <Kpi label="Gross pay" value="KSh 80.67 M" delta="+4.6%" trend="up" sub="vs October · 2,914 farmers" />
          </>}
        </div>
        {loading ? <div className="split"><div className="card"><Skel h={20} w="30%" /><Skel h={200} /></div><div className="card tight"><Skel h={16} w="50%" /><Skel h={32} w="60%" /><SkelTable rows={4} /></div></div> :
          <div className="split">
            <ChartCard ctx={ctx} title="Rejection rate by centre" sub={dec ? "1–9 December 2026 · Geta and Wanjohi up to 8 Dec" : "November 2026 · share of delivered milk that was rejected"}
              takeaway={dec ? "Ndaragwa is down to 4.6% from 7.2% in November, but still above the 3% target." : "Ndaragwa rejected 7.2%, more than twice the 3% target. The other seven centres are under it."}
              foot={dec ? "Synced 10:42 · 6 of 8 centres up to date" : "Synced 10:42 · 8 of 8 centres"}>
              <RejectionChart rates={dec ? DEC_RATES : NOV_RATES} />
            </ChartCard>
            <Spot title="Ndaragwa · needs attention" {...nd} link="See why it slipped" onLink={() => ctx.go("centres.ndaragwa")} />
          </div>}
        <div className="tgroup">
          <Tabs value={ctx.s.cTab} onChange={(t) => ctx.set({ cTab: t })} items={[["all", "All centres · 8"], ["attention", "Needs attention · 1"]]} />
          {loading ? <SkelTable rows={8} /> : <CentreTable ctx={ctx} rows={dec ? CENTRES_DEC : CENTRES_NOV} dec={dec} onlyAttention={att} />}
        </div>
      </>,
      overlay: ov === "picker" ? <MonthPicker ctx={ctx} onPick={(m) => ctx.set({ month: m, overlay: null, cLoading: true })} />
        : ov === "export" ? <ExportModal ctx={ctx} title="Export board report" sub="November 2026 · all 8 centres" done="centres"
          pdf="Summary, charts and the centre table · 6 pages" xls="Every figure by centre, for your own analysis"
          include={["Month overview and headline figures", "Rejection rate by centre", "Ranking since October", "Ndaragwa: why it slipped"]} /> : null,
    };
  },

  "centres.ranking": (ctx) => {
    const RANK = [["Geta", 4], ["Njabini", 3], ["Ol Kalou", 2], ["Kinangop", 1], ["Wanjohi", 1], ["Engineer", -1], ["Kipipiri", -2], ["Ndaragwa", -9]];
    const ROWS = [
      [1, "Geta", "63%", "+4 pts", "2.0%", "−0.4 pts", "4.0%", "Improved"], [2, "Njabini", "68%", "+3 pts", "1.8%", "−0.3 pts", "4.1%", "Improved"],
      [3, "Ol Kalou", "66%", "+2 pts", "1.9%", "−0.2 pts", "4.1%", "Improved"], [4, "Kinangop", "61%", "+1 pt", "2.2%", "0.0 pts", "4.0%", "Steady"],
      [5, "Wanjohi", "52%", "+1 pt", "2.9%", "−0.1 pts", "3.8%", "Steady"], [6, "Engineer", "58%", "−1 pt", "2.4%", "+0.3 pts", "3.9%", "Steady"],
      [7, "Kipipiri", "55%", "−2 pts", "2.6%", "+0.2 pts", "3.9%", "Slipping"], [8, "Ndaragwa", "41%", "−9 pts", "7.2%", "+2.1 pts", "3.7%", "Slipped"],
    ];
    const MV = { Improved: ["success", "trend-up"], Steady: ["neutral", "minus"], Slipping: ["warning", "trend-down"], Slipped: ["error", "trend-down"] };
    const tab = ctx.s.rTab;
    const rows = ROWS.filter((r) => tab === "all" || (tab === "up" ? r[7] === "Improved" : r[7] === "Slipped" || r[7] === "Slipping"));
    return {
      cool: true, active: "Centres", crumbs: [["Centres", "centres.overview"], "Ranking"], title: "Centre ranking", desc: "November vs October 2026 · ranked by change in Band A milk",
      actions: [{ kind: "secondary", icon: "arrow-left", label: "Back to all centres", on: () => ctx.back("centres.overview") }, { icon: "download-simple", label: "Export report", on: () => ctx.go("centres.overview", { overlay: "export", exFmt: "pdf", exOff: [] }) }],
      body: <>
        <SyncBar text="Synced 10:42 · all 8 centres reported" right={<Last />} />
        <div className="split">
          <ChartCard ctx={ctx} flag={false} title="Change in Band A milk since October" sub="November vs October 2026 · points of litres in the best hygiene band"
            takeaway="Five centres moved more milk into Band A. Ndaragwa lost 9 points, the biggest slip this year." foot="Synced 10:42 · 8 of 8 centres">
            <div className="stack8" style={{ gap: 10 }}>
              {RANK.map(([c, v], i) => (
                <div className="drow" key={c}>
                  <span>{c}</span>
                  <span className="l">{v < 0 && <span className={`b ${v <= -5 ? "flag" : ""}`} style={{ width: `${(-v / 10) * 100}%`, animationDelay: `${i * 50}ms` }} />}</span>
                  <span className="r">{v > 0 && <span className="b" style={{ width: `${(v / 10) * 100}%`, animationDelay: `${i * 50}ms` }} />}</span>
                  <span className="v">{v <= -5 && <Icon name="warning" size={14} />}{v > 0 ? "+" : "−"}{Math.abs(v)} {Math.abs(v) === 1 ? "pt" : "pts"}</span>
                </div>))}
              <div className="drow muted t-body-r3"><span /><span style={{ textAlign: "right", paddingRight: 8 }}>← Slipped</span><span style={{ paddingLeft: 8 }}>Improved →</span><span /></div>
            </div>
          </ChartCard>
          <div className="stack">
            <Spot title="Most improved · Geta" big="63% in Band A" delta="+4 pts" tone="good" trend="up" sub="vs October" rows={[["Rejection", "2.0% (−0.4 pts)"], ["Butterfat", "4.0%"]]} link="See what changed" onLink={() => ctx.toast("Only Ndaragwa’s page is drawn")} />
            <Spot title="Slipped most · Ndaragwa" big="41% in Band A" delta="−9 pts" tone="bad" trend="down" sub="vs October" rows={[["Rejection", "7.2% (+2.1 pts)"], ["Bands C–D", "28% of litres"]]} link="See why it slipped" onLink={() => ctx.go("centres.ndaragwa")} />
          </div>
        </div>
        <div className="tgroup">
          <Tabs value={tab} onChange={(t) => ctx.set({ rTab: t })} items={[["all", "All · 8"], ["up", "Improved · 3"], ["down", "Slipped · 2"]]} />
          <Table cols={[{ label: "#" }, { label: "Centre" }, { label: "Band A", r: true }, { label: "Change", r: true }, { label: "Rejection", r: true }, { label: "Change", r: true }, { label: "Butterfat", r: true }, { label: "Movement" }, { label: "", r: true }]}
            onRow={(i) => rows[i][1] === "Ndaragwa" ? ctx.go("centres.ndaragwa") : ctx.toast("Only Ndaragwa’s page is drawn")}
            rows={rows.map((r) => [r[0], <b>{r[1]}</b>, r[2], r[3], r[4], r[5], r[6], <Badge tone={MV[r[7]][0]} icon={MV[r[7]][1]}>{r[7]}</Badge>, <Chev />])} />
          <TFoot rpp={false} text="Ranked by change in Band A milk since October · 8 centres" />
        </div>
      </>,
    };
  },

  "centres.ndaragwa": (ctx) => {
    const FARMERS = [
      ["Peter Mwangi", "M-2231", "Route 3 · Leshau", "465 L", 9, "Alcohol positive", "D", "Not visited"], ["Lucy Wanjiru", "M-2187", "Route 3 · Leshau", "410 L", 8, "Alcohol positive", "D", "Not visited"],
      ["John Kariuki", "M-2309", "Route 3 · Leshau", "355 L", 7, "Added water", "C", "Not visited"], ["Mercy Njeri", "M-2256", "Route 3 · Leshau", "320 L", 7, "Alcohol positive", "C", "14 Nov"],
      ["Daniel Gitau", "M-2114", "Route 1 · Ndaragwa town", "300 L", 6, "Antibiotic residue", "C", "Not visited"], ["Hannah Muthoni", "M-2290", "Route 3 · Leshau", "260 L", 6, "Alcohol positive", "C", "Not visited"],
      ["Samuel Ndungu", "M-2342", "Route 2 · Shamata", "240 L", 5, "Added water", "B", "Not visited"], ["Ruth Wairimu", "M-2198", "Route 3 · Leshau", "220 L", 5, "Smell or colour", "C", "21 Nov"],
      ["James Maina", "M-2275", "Route 3 · Leshau", "210 L", 4, "Alcohol positive", "B", "Not visited"], ["Ann Wangui", "M-2161", "Route 4 · Kanyagia", "190 L", 4, "Added water", "B", "Not visited"],
    ];
    const BAND = { B: "neutral", C: "warning", D: "error" };
    const planned = ctx.s.visitsPlanned;
    const tab = ctx.s.nTab;
    const rows = tab === "r3" ? FARMERS.filter((f) => f[2].includes("Leshau")) : FARMERS;
    const HB = ({ items, flagFirst }) => <div className="hbars">{items.map(([l, v], i) => (
      <div className={`hbar ${flagFirst && i === 0 ? "flag" : ""}`} key={l}><span>{l}</span><span className="tr"><span className="fl" style={{ width: `${v}%`, display: "block", animationDelay: `${i * 60}ms` }} /></span><span className="v">{v}%{flagFirst && i === 0 && <Icon name="warning" size={14} />}</span></div>))}</div>;
    return {
      cool: true, active: "Centres", crumbs: [["Ranking", "centres.ranking"], "Ndaragwa"], title: "Ndaragwa Centre", desc: "November 2026 · why quality slipped · 318 farmers on 4 routes",
      actions: [{ kind: "secondary", icon: "arrow-left", label: "Back to ranking", on: () => ctx.back("centres.ranking") }, { icon: "calendar-blank", label: planned ? "Visits planned" : "Plan farm visits", disabled: planned, on: () => ctx.set({ overlay: "visits", tellSms: true }) }],
      alert: planned && ctx.s.visitsAlert ? { tone: "success", title: "10 farm visits planned", body: "Added to Mary Kibe’s visit list, to visit by Fri 19 Dec. The farmers get an SMS today." } : null,
      body: <>
        <SyncBar text="Synced 10:42 · Ndaragwa Centre reported" right={<Last />} />
        <div className="grid4">
          <Kpi label="Rejection rate" value="7.2%" delta="+2.1 pts" trend="up" tone="alert" sub="vs October · target 3%" />
          <Kpi label="Band A milk" value="41%" delta="−9 pts" trend="down" tone="alert" sub="of litres · vs October" />
          <Kpi label="Butterfat · protein" value="3.7% · 3.1%" delta="−0.1 pts" trend="down" tone="warning" sub="butterfat vs October" />
          <Kpi label="Average price" value="KSh 59.82 / L" delta="−KSh 1.10" trend="down" tone="warning" sub="all centres KSh 62.80" />
        </div>
        <div className="grid2" style={{ alignItems: "start" }}>
          <ChartCard ctx={ctx} title="Rejected milk by reason" sub="Ndaragwa · November 2026 · 10,380 L rejected" takeaway="Alcohol-positive milk is almost half of it: milk kept too long or too warm before collection." foot="Synced 10:42 · Ndaragwa Centre">
            <HB flagFirst items={[["Alcohol positive", 46], ["Added water", 28], ["Antibiotics", 14], ["Smell or colour", 12]]} />
          </ChartCard>
          <ChartCard ctx={ctx} title="Rejected milk by route" sub="Ndaragwa · November 2026 · share of rejected litres" takeaway="Route 3 (Leshau) brought 61%. Its pickups ran 2 to 3 hours late after the truck broke down on 11 Nov." foot="Synced 10:42 · Ndaragwa Centre">
            <HB flagFirst items={[["Leshau (R3)", 61], ["Town (R1)", 18], ["Shamata (R2)", 13], ["Kanyagia (R4)", 8]]} />
          </ChartCard>
        </div>
        <div className="tgroup">
          <Tabs value={tab} onChange={(t) => ctx.set({ nTab: t })} items={[["all", "Farmers with rejections · 142"], ["r3", "Route 3 · Leshau · 74"]]} />
          <Table sorted={2} cols={[{ label: "Farmer" }, { label: "Route", sort: "both" }, { label: "Rejected", r: true, sort: "down" }, { label: "Times", r: true, sort: "both" }, { label: "Main reason" }, { label: "Hygiene band", sort: "both" }, { label: "Last visit", sort: "both" }, { label: "", r: true }]}
            onRow={() => ctx.toast("Farmer pages aren’t part of Joseph’s prototype")}
            rows={rows.map((f) => [<Two a={f[0]} b={f[1]} />, f[2], f[3], f[4], f[5], <Badge tone={BAND[f[6]]}>{`Band ${f[6]}`}</Badge>, planned && f[7] === "Not visited" ? <Badge tone="info" icon="calendar-blank">By 19 Dec</Badge> : f[7], <Chev />])} />
          <TFoot text={tab === "r3" ? `Showing 1–${rows.length} of 74 farmers` : "Showing 1–10 of 142 farmers"} pages={[1, 2, 3, "…", tab === "r3" ? 8 : 15]} onPage={(p) => p !== 1 && ctx.toast("Only page 1 is drawn")} />
        </div>
      </>,
      overlay: ctx.s.overlay === "visits" ? (
        <Drawer title="Plan farm visits" sub="Ndaragwa · the 10 farmers on this page" onClose={() => ctx.set({ overlay: null })}
          footer={<><Button kind="tertiary" onClick={() => ctx.set({ overlay: null })}>Cancel</Button><Button onClick={() => ctx.set({ overlay: null, visitsPlanned: true, visitsAlert: true })}>Add to visit list</Button></>}>
          <div>{[["Farmers", "10, most rejected milk in November"], ["Routes", "Leshau 7 · Town 1 · Shamata 1 · Kanyagia 1"], ["Rejected milk", "2,970 L in November"]].map(([k, v]) => <DLine key={k} k={k} v={v} />)}</div>
          <Field label="Extension officer" value="Mary Kibe · Ndaragwa and Ol Joro Orok" select />
          <Field label="Visit by" value="Fri 19 Dec 2026" trailIcon="calendar-blank" />
          <Check on={ctx.s.tellSms} onClick={() => ctx.set({ tellSms: !ctx.s.tellSms })} help="In English or Kiswahili, as each farmer chose, with the week of the visit">Tell the farmers by SMS</Check>
        </Drawer>
      ) : null,
    };
  },
};

// ---------- 09. Pay and margin ----------
const PM_NOV = [
  ["Ol Kalou", 512, "233,390 L", "KSh 2,015,783", "KSh 2,407,413", "+KSh 391,630", "+KSh 1.68", "Healthy"],
  ["Njabini", 486, "218,120 L", "KSh 1,949,578", "KSh 2,368,146", "+KSh 418,568", "+KSh 1.92", "Healthy"],
  ["Kinangop", 402, "179,610 L", "KSh 1,461,146", "KSh 1,700,276", "+KSh 239,130", "+KSh 1.33", "Healthy"],
  ["Engineer", 361, "159,120 L", "KSh 1,214,601", "KSh 1,388,585", "+KSh 173,984", "+KSh 1.09", "Healthy"],
  ["Ndaragwa", 318, "133,800 L", "KSh 645,287", "KSh 526,943", "−KSh 118,344", "−KSh 0.88", "Loses money"],
  ["Geta", 297, "130,020 L", "KSh 1,083,828", "KSh 1,272,269", "+KSh 188,441", "+KSh 1.45", "Healthy"],
  ["Kipipiri", 289, "124,490 L", "KSh 925,271", "KSh 1,038,921", "+KSh 113,650", "+KSh 0.91", "Thin"],
  ["Wanjohi", 249, "106,010 L", "KSh 724,074", "KSh 783,447", "+KSh 59,373", "+KSh 0.56", "Thin"],
];
// December rows: as in Figma "Change month: December so far" (per-litre and status cells match November where Figma repeats them).
const PM_DEC = [
  ["Ol Kalou", 512, "66,920 L", "KSh 577,986", "KSh 690,278", "+KSh 112,292", "+KSh 1.68", "Healthy"],
  ["Njabini", 486, "62,540 L", "KSh 558,989", "KSh 679,002", "+KSh 120,013", "+KSh 1.92", "Healthy"],
  ["Kinangop", 402, "51,500 L", "KSh 418,958", "KSh 487,524", "+KSh 68,566", "+KSh 1.33", "Healthy"],
  ["Engineer", 361, "45,630 L", "KSh 348,305", "KSh 398,197", "+KSh 49,892", "+KSh 1.09", "Healthy"],
  ["Ndaragwa", 318, "38,370 L", "KSh 185,050", "KSh 175,074", "−KSh 9,976", "−KSh 0.26", "Loses money"],
  ["Geta", 297, "35,300 L", "KSh 294,256", "KSh 345,417", "+KSh 51,161", "+KSh 1.45", "Up to 8 Dec"],
  ["Kipipiri", 289, "35,700 L", "KSh 265,340", "KSh 297,931", "+KSh 32,591", "+KSh 0.91", "Thin"],
  ["Wanjohi", 249, "28,780 L", "KSh 196,574", "KSh 212,693", "+KSh 16,119", "+KSh 0.56", "Up to 8 Dec"],
];
const BUYERS = [
  ["Aberdare Creameries", "Contract to Jun 2027", "612,400 L", "KSh 60.00", "KSh 9.40", "KSh 5,756,560", "Butterfat, protein, bacterial grade", ["success", "Paid"]],
  ["Highland Milk Processors", "Contract to Mar 2027", "486,250 L", "KSh 60.00", "KSh 8.90", "KSh 4,327,625", "Butterfat, protein, SNF, bacterial grade", ["pending", "Due 15 Dec"]],
  ["Ol Kalou Yoghurt Co.", "Monthly contract", "178,200 L", "KSh 60.00", "KSh 7.87", "KSh 1,401,815", "Butterfat, bacterial grade", ["success", "Paid"]],
];

function PaidVsEarned({ rows }) {
  const max = Math.max(...rows.flatMap((r) => [r[1], r[2]]));
  return (
    <div className="pve">
      <span className="hd">Quality measure</span><span className="hd">Earned from buyers · paid to farmers (KSh)</span><span className="hd" style={{ textAlign: "right" }}>Margin</span>
      {rows.map(([l, e, p, m], i) => {
        const bad = p > e;
        return [
          <span className="lab" key={l + "l"}>{l}</span>,
          <span className="pair" key={l + "p"}>
            <span className="pb"><i style={{ width: `${(e / max) * 70}%`, background: "var(--chart-series-1)", animationDelay: `${i * 60}ms` }} />Earned {e.toFixed(2)} M</span>
            <span className="pb"><i style={{ width: `${(p / max) * 70}%`, background: bad ? "var(--status-error-border)" : "var(--border-strong)", animationDelay: `${i * 60 + 30}ms` }} />Paid {p.toFixed(2)} M</span>
          </span>,
          <span className="m" key={l + "m"} style={bad ? { fontWeight: 700 } : undefined}>{bad && <Icon name="warning" size={14} />}{m}</span>,
        ];
      })}
    </div>
  );
}

export const pm = {
  "pm.month": (ctx) => {
    const dec = ctx.s.month === "dec", ov = ctx.s.overlay, tab = ctx.s.pmTab, loading = ctx.s.pmLoading;
    return {
      cool: true, active: "Reports", crumbs: [["Insights", null], "Pay and margin"], title: "Pay and margin",
      desc: dec ? "December 2026 so far · 1–9 Dec · estimates until the pay run" : "November 2026 · pay run closed · 3 buyers, 1,276,850 L sold",
      actions: [{ kind: "secondary", icon: "calendar-blank", label: "Change month", on: () => ctx.set({ overlay: "picker" }) },
        { kind: "secondary", icon: "sliders-horizontal", label: "What v4 changes", on: () => ctx.go("pm.v4") },
        { icon: "download-simple", label: "Export report", on: () => ctx.set({ overlay: "export", exFmt: "pdf", exOff: [] }) }],
      alert: ctx.s.exported === "pm" ? { tone: "success", title: "Report ready", body: "November 2026 pay and margin report (PDF, 4 pages) is in your Downloads.", action: "Open", onAction: () => ctx.toast("The PDF isn’t part of this prototype") } : null,
      body: <>
        {loading && <Timer ms={1400} run={() => ctx.set({ pmLoading: false })} />}
        {dec ? <SyncBar state="partial" text="6 of 8 centres up to date · buyer premium accrues daily" right={<Last />} /> : <SyncBar text="Synced 10:42 · pay run closed, buyer statements in" right={<Last />} />}
        <div className="grid4">
          {loading ? [0, 1, 2, 3].map((i) => <div className="tile" key={i}><Skel h={16} w="50%" /><Skel h={40} w="70%" /><Skel h={14} w="60%" /></div>) : dec ? <>
            <Kpi label="Bonuses so far (estimate)" value="KSh 2.85 M" delta="+1.8%" trend="up" sub="vs 1–9 November" />
            <Kpi label="Premium accrued" value="KSh 3.29 M" delta="+2.9%" trend="up" tone="good" sub="vs 1–9 November" />
            <Kpi label="Quality margin so far" value="KSh 0.44 M" delta="+KSh 0.02 M" trend="up" tone="good" sub="earned minus paid" />
            <Kpi label="Margin on milk so far" value="KSh 2.13 M" delta="+0.1 pts" trend="up" tone="good" sub="8.5% of income" />
          </> : <>
            <Kpi label="Quality bonuses paid" value="KSh 10.02 M" delta="+6.1%" trend="up" sub="vs October · 7.80 / L" />
            <Kpi label="Premium from buyers" value="KSh 11.49 M" delta="+4.2%" trend="up" tone="good" sub="vs October · 9.00 / L" />
            <Kpi label="Quality margin" value="KSh 1.47 M" delta="−KSh 0.21 M" trend="down" tone="warning" sub="earned minus paid" />
            <Kpi label="Margin on milk" value="KSh 7.43 M" delta="−0.4 pts" trend="down" tone="warning" sub="8.4% of income" />
          </>}
        </div>
        {loading ? <div className="split"><div className="card"><Skel h={20} w="30%" /><Skel h={200} /></div><div className="card tight"><Skel h={16} w="50%" /><SkelTable rows={4} /></div></div> :
          <div className="split">
            <ChartCard ctx={ctx} title="Bonuses paid against premium earned" sub={dec ? "1–9 December 2026 · by quality measure · estimates until the pay run" : "November 2026 · by quality measure"}
              takeaway={dec ? "SNF is still not covered: KSh 0.09 M short so far. The other measures earn more than they cost." : "The SNF bonus costs KSh 0.30 M more than buyers pay for SNF. Every other measure earns more than it costs."}
              foot={dec ? "Synced 10:42 · 6 of 8 centres up to date" : "Pay run closed 5 Dec · buyer statements to 30 Nov"}>
              <PaidVsEarned rows={dec ? [["Butterfat", 1.53, 1.37, "+0.16 M"], ["Protein", 0.70, 0.55, "+0.15 M"], ["SNF", 0.77, 0.86, "−0.09 M"], ["Hygiene bands", 0.29, 0.07, "+0.22 M"]]
                : [["Butterfat", 5.36, 4.82, "+0.55 M"], ["Protein", 2.43, 1.93, "+0.50 M"], ["SNF", 2.68, 2.98, "−0.30 M"], ["Hygiene bands", 1.02, 0.30, "+0.72 M"]]} />
            </ChartCard>
            <div className="stack">
              <Spot title="SNF bonus · not covered" big={dec ? "−KSh 0.09 M" : "−KSh 0.30 M"} delta={dec ? null : "−KSh 0.12 M"} tone="bad" trend="down" sub="vs October"
                rows={dec ? [["Paid to farmers", "KSh 0.86 M"], ["Earned from buyers", "KSh 0.77 M"], ["Buyers paying for SNF", "1 of 3"]] : [["Paid to farmers", "KSh 2.98 M"], ["Earned from buyers", "KSh 2.68 M"], ["Buyers paying for SNF", "1 of 3"]]}
                link="See it in pay rules" onLink={() => ctx.go("pm.v4")} />
              <Spot title="Loses money on quality · Ndaragwa" big={dec ? "−KSh 9,976" : "−KSh 118,344"} rows={null} />
              <span className="muted t-body-r3" style={{ marginTop: -8, paddingLeft: 16 }}>{dec ? "so far · −KSh 118,344 in November" : "bonuses above premium earned"}</span>
            </div>
          </div>}
        <div className="tgroup">
          <Tabs value={tab} onChange={(t) => ctx.set({ pmTab: t })} items={[["centre", "By centre · 8"], ["buyer", "By buyer · 3"]]} />
          {loading ? <SkelTable rows={8} /> : tab === "buyer" ? <>
            <Table cols={[{ label: "Buyer" }, { label: "Litres sold", r: true, sort: "down" }, { label: "Base price", r: true }, { label: "Premium / L", r: true }, { label: "Premium earned", r: true }, { label: "Pays a premium for" }, { label: "Payment" }, { label: "", r: true }]} sorted={1}
              onRow={() => ctx.toast("Buyer statements aren’t drawn yet")}
              rows={BUYERS.map((b) => [<Two a={b[0]} b={b[1]} />, b[2], b[3], b[4], b[5], b[6], <Badge tone={b[7][0]}>{b[7][1]}</Badge>, <Chev />])} />
            <TFoot rpp={false} text="Showing all 3 buyers · 1,276,850 L sold · premium KSh 11,486,000" />
          </> : <>
            <Table sorted={1} cols={[{ label: "Centre", sort: "both" }, { label: "Litres", r: true, sort: "down" }, { label: dec ? "Bonuses (est.)" : "Bonuses paid", r: true, sort: "both" }, { label: "Premium earned", r: true, sort: "both" }, { label: "Quality margin", r: true, sort: "both" }, { label: "Per litre", r: true, sort: "both" }, { label: "Status" }, { label: "", r: true }]}
              onRow={(i) => (dec ? PM_DEC : PM_NOV)[i][0] === "Ndaragwa" ? ctx.toast("Ndaragwa’s margin page isn’t drawn; its quality story is under Centres") : ctx.toast("Centre margin pages aren’t drawn yet")}
              rows={(dec ? PM_DEC : PM_NOV).map((r) => [<Two a={r[0]} b={`${r[1]} farmers`} />, r[2], r[3], r[4], r[5], r[6], qb(r[7]), <Chev />])} />
            <TFoot rpp={false} text={dec ? "Showing all 8 centres · quality margin so far KSh 440,658" : "Showing all 8 centres · quality margin KSh 1,466,432"} />
          </>}
        </div>
      </>,
      overlay: ov === "picker" ? <MonthPicker ctx={ctx} onPick={(m) => ctx.set({ month: m, overlay: null, pmLoading: true })} />
        : ov === "export" ? <ExportModal ctx={ctx} title="Export report" sub="November 2026 · bonuses, premium and margin" done="pm"
          pdf="Headline figures, charts and both tables · 4 pages" xls="Every figure by centre, buyer and measure"
          include={["Headline figures", "Paid against earned by measure", "Quality margin by centre", "Buyers and premiums"]} /> : null,
    };
  },

  "pm.v4": (ctx) => {
    const RULES = [
      ["Base price", "All accepted milk, every centre", "KSh 55.00 / L", "KSh 56.50 / L", "+KSh 1.50", "+KSh 1,926,840", true],
      ["Butterfat bonus", "For each 0.1% above 3.5%", "+KSh 0.75 / L", "+KSh 0.75 / L", "—", "—"],
      ["Protein bonus", "For each 0.1% above 3.0%", "+KSh 0.50 / L", "+KSh 0.50 / L", "—", "—"],
      ["SNF bonus", "For each 0.1% above 8.5%", "+KSh 0.80 / L", "+KSh 0.80 / L", "—", "—"],
      ["Hygiene band A", "Lowest bacterial count", "+KSh 0.70 / L", "+KSh 0.70 / L", "—", "—"],
      ["Hygiene band C", "High bacterial count", "−KSh 1.00 / L", "−KSh 1.00 / L", "—", "—"],
      ["Hygiene band D", "Highest count · 3% of November litres", "−KSh 3.00 / L", "−KSh 5.00 / L", "−KSh 2.00", "−KSh 77,074", true],
      ["Deduction cap", "Share of gross pay a farmer always keeps", "50%", "50%", "—", "—"],
    ];
    const tab = ctx.s.v4Tab;
    const rows = RULES.filter((r) => tab === "all" || r[6]);
    return {
      cool: true, active: "Reports", crumbs: [["Pay and margin", "pm.month"], "Pay rules v4"], title: "What pay rules v4 change", desc: "November volumes priced at v4 · in force from 1 Jan 2027",
      actions: [{ kind: "secondary", icon: "arrow-left", label: "Back to pay and margin", on: () => ctx.back("pm.month") }, { icon: "sliders-horizontal", label: "Open pay rules", on: () => ctx.toast("Pay rules belong to Faith’s prototype (payments officer)") }],
      body: <>
        <SyncBar text="Synced 10:42 · v4 scheduled for 1 Jan 2027" right={<Last />} />
        <div className="grid4">
          <Kpi label="Farmer pay at v4" value="KSh 82.52 M" delta="+KSh 1.85 M" trend="up" sub="a month · vs v3" />
          <Kpi label="Quality margin at v4" value="KSh 1.54 M" delta="+KSh 0.08 M" trend="up" tone="good" sub="Band D pays less" />
          <Kpi label="Margin on milk at v4" value="KSh 5.58 M" delta="−KSh 1.85 M" trend="down" tone="alert" sub="at today’s prices" />
          <Kpi label="Buyer base price to hold" value="KSh 61.45 / L" delta="+KSh 1.45" trend="up" tone="warning" sub="now KSh 60.00 / L" />
        </div>
        <div className="tgroup">
          <Tabs value={tab} onChange={(t) => ctx.set({ v4Tab: t })} items={[["all", "All rules · 8"], ["changes", "Changes in v4 · 2"]]} />
          <Table cols={[{ label: "Rule" }, { label: "v3 · in force", r: true }, { label: "v4 · from 1 Jan 2027", r: true }, { label: "Change per litre", r: true }, { label: "Change per month", r: true }]}
            rows={rows.map((r) => [<Two a={r[0]} b={r[1]} />, r[2], r[6] ? <b>{r[3]}</b> : r[3], r[4], r[5]])} />
          <TFoot rpp={false} text="November volumes priced at v4 · farmer pay +KSh 1,849,766 a month" />
        </div>
      </>,
    };
  },
};

// ---------- 10. Milk trace ----------
const FAILED_TESTS = [
  ["Tue 9 Dec", "08:15", "NDG-1208-B", "Ndaragwa · Tank B", "Antibiotic residue", "Beta-lactam, above the limit", "Highland Milk Processors lab", "4,850 L", "Open"],
  ["Fri 5 Dec", "16:40", "KPP-1205-A", "Kipipiri · Tank A", "Added water", "Lactometer 1.024", "Kipipiri centre", "2,310 L", "Closed"],
  ["Thu 27 Nov", "07:55", "NDG-1126-A", "Ndaragwa · Tank A", "Antibiotic residue", "Tetracycline, above the limit", "Aberdare Creameries lab", "3,980 L", "Closed"],
  ["Sat 15 Nov", "17:20", "WNJ-1115-B", "Wanjohi · Tank B", "Alcohol positive", "68% alcohol test", "Wanjohi centre", "1,760 L", "Closed"],
];
const TANK = [
  ["Peter Mwangi", "M-2231", "Leshau", "28.0 L", "Not tested", "Vet 3 Dec", "Withdrawal to 10 Dec", "src"],
  ["Hannah Muthoni", "M-2290", "Leshau", "18.5 L", "Not tested", "None recorded", "Last 90 days", "no"],
  ["James Maina", "M-2275", "Leshau", "26.5 L", "Not tested", "None recorded", "Last 90 days", "no"],
  ["Lucy Wanjiru", "M-2187", "Leshau", "31.5 L", "Pass", "None recorded", "Last 90 days", "ok"],
  ["Mercy Njeri", "M-2256", "Leshau", "24.0 L", "Pass", "None recorded", "Last 90 days", "ok"],
  ["Ruth Wairimu", "M-2198", "Leshau", "22.0 L", "Pass", "None recorded", "Last 90 days", "ok"],
  ["Samuel Ndungu", "M-2342", "Shamata", "33.0 L", "Pass", "None recorded", "Last 90 days", "ok"],
  ["Paul Kamau", "M-2401", "Shamata", "27.5 L", "Pass", "Vet 21 Nov", "Withdrawal ended 28 Nov", "ok"],
  ["Esther Nyambura", "M-2377", "Shamata", "19.0 L", "Pass", "None recorded", "Last 90 days", "ok"],
  ["Ann Wangui", "M-2161", "Kanyagia", "21.0 L", "Pass", "None recorded", "Last 90 days", "ok"],
];
const RISK = { src: ["error", "Likely source"], no: ["pending", "Not checked"], ok: ["success", "Checked"], held: ["error", "On hold"] };

function TraceGraph({ held }) {
  const Node = ({ icon, title, sub, tone, badge, round, n }) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, textAlign: "center", minWidth: 120 }}>
      <span style={{ position: "relative", width: 56, height: 56, borderRadius: round ? "50%" : 12, display: "grid", placeItems: "center", border: `2px ${n ? "dashed" : "solid"} ${tone === "error" ? "var(--status-error-border)" : n ? "var(--border-strong)" : "var(--action-primary-default)"}`, background: tone === "error" ? "var(--status-error-bg)" : n ? "var(--surface-default)" : "var(--surface-brand-soft)", color: tone === "error" ? "var(--status-error-icon)" : "var(--icon-brand)", font: "600 20px/24px var(--font-display)" }}>
        {n || <Icon name={icon} size={24} />}
        {badge && <span style={{ position: "absolute", top: -6, right: -6, width: 20, height: 20, borderRadius: "50%", display: "grid", placeItems: "center", background: badge === "x" ? "var(--status-error-bg)" : "var(--action-primary-default)", color: badge === "x" ? "var(--status-error-icon)" : "var(--action-primary-text)", border: "2px solid var(--surface-default)" }}><Icon name={badge === "x" ? "lock" : "check"} size={11} /></span>}
      </span>
      <b className="t-body-sb2">{title}</b>
      <span className="t-body-r3" style={{ color: tone === "error" ? "var(--status-error-text)" : "var(--text-secondary)" }}>{sub}</span>
    </div>
  );
  const Flow = ({ v, bad, grey }) => (
    <div style={{ flex: 1, position: "relative", height: 2, minWidth: 60, background: bad ? "none" : grey ? "var(--border-strong)" : "var(--action-primary-default)", borderTop: bad ? "2px dashed var(--status-error-border)" : undefined }}>
      <span className="badge noicon" style={{ position: "absolute", left: "50%", top: -12, transform: "translateX(-50%)", background: "var(--surface-default)", border: `1px solid ${bad ? "var(--status-error-border)" : "var(--border-strong)"}`, color: bad ? "var(--status-error-text)" : undefined, whiteSpace: "nowrap" }}>{v}</span>
      <Icon name="caret-right" size={14} style={{ position: "absolute", right: -6, top: -8, color: bad ? "var(--status-error-icon)" : grey ? "var(--icon-default)" : "var(--icon-brand)" }} />
    </div>
  );
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) auto minmax(0,1fr)", alignItems: "center", gap: 0, padding: "8px 0" }}>
      <div className="stack" style={{ gap: 40 }}>
        <div style={{ display: "flex", alignItems: "center" }}><Node icon="user" title="Peter Mwangi" sub="M-2231 · Leshau" tone="error" badge={held ? "x" : null} round /><Flow v="28.0 L" /></div>
        <div style={{ display: "flex", alignItems: "center" }}><div className="stack8" style={{ alignItems: "center", minWidth: 120 }}><Node n="61" title="Also in Tank B" sub="61 farmers · 3 routes" round /><Badge tone="error">High rejections</Badge></div><Flow v="4,822 L" grey /></div>
      </div>
      <Node icon="drop" title="Tank B · Ndaragwa" sub="NDG-1208-B · 4,850 L" badge="ok" />
      <div className="stack" style={{ gap: 64 }}>
        <div style={{ display: "flex", alignItems: "center" }}><Flow v="3,600 L" bad /><Node icon="truck" title="Highland Milk Processors" sub={held ? "Told to dispose · held" : "Rejected at intake · held"} tone="error" badge={held ? "x" : null} /></div>
        <div style={{ display: "flex", alignItems: "center" }}><Flow v="1,250 L" /><Node icon="thermometer" title="Cooler 2 · Ndaragwa" sub={held ? "Locked at the centre" : "Held at the centre"} badge={held ? "x" : "ok"} /></div>
      </div>
    </div>
  );
}

export const trace = {
  "trace.failed": (ctx) => {
    const loading = ctx.s.tLoading, held = ctx.s.tankHeld, tab = ctx.s.tTab;
    const rows = FAILED_TESTS.filter((r) => tab === "all" || r[8] === "Open");
    return {
      cool: true, active: "Quality", crumbs: [["Insights", null], "Milk trace"], title: "Milk trace", desc: "Failed antibiotic and adulteration tests · last 30 days · 8 centres",
      actions: [{ kind: "secondary", icon: "download-simple", label: "Export list", on: () => ctx.toast("Failed test list exported") }, { icon: "flask", label: "Trace a batch", on: () => ctx.go("trace.tank") }],
      body: <>
        {loading && <Timer ms={1300} run={() => ctx.set({ tLoading: false })} />}
        <SyncBar text="Synced 10:42 · centre tests and buyer lab results in" right={<Last />} />
        <div className="grid4">
          {loading ? [0, 1, 2, 3].map((i) => <div className="tile" key={i}><Skel h={16} w="50%" /><Skel h={40} w="70%" /><Skel h={14} w="60%" /></div>) : <>
            <Kpi label="Open traces" value="1" sub="Tank B · Ndaragwa" />
            <Kpi label="Milk on hold" value="4,850 L" sub="tanker 3,600 L · cooler 1,250 L" />
            <Kpi label="Farmers in held milk" value="62" sub="on 3 Ndaragwa routes" />
            <Kpi label="Failed tests · 30 days" value="4" delta="+1" trend="up" tone="alert" sub="vs the 30 days before" />
          </>}
        </div>
        <div className="tgroup">
          <Tabs value={tab} onChange={(t) => ctx.set({ tTab: t })} items={[["all", "All · 4"], ["open", "Open · 1"]]} />
          {loading ? <SkelTable rows={4} /> : <>
            <Table cols={[{ label: "Found", sort: "down" }, { label: "Batch" }, { label: "Test" }, { label: "Found by" }, { label: "Litres", r: true }, { label: "Status" }, { label: "", r: true }]}
              onRow={(i) => rows[i][2] === "NDG-1208-B" ? ctx.go("trace.tank") : ctx.toast("Closed traces aren’t drawn yet")}
              rows={rows.map((r) => [<Two a={r[0]} b={r[1]} />, <Two a={r[2]} b={r[3]} mono />, <Two a={r[4]} b={r[5]} />, r[6], r[7], <Badge tone={r[8] === "Open" ? (held ? "warning" : "error") : "neutral"}>{r[8] === "Open" && held ? "Held" : r[8]}</Badge>, <Chev />])} />
            <TFoot rpp={false} text={tab === "all" ? "Showing all 4 failed tests · last 30 days" : "Showing 1 open trace"} />
          </>}
        </div>
      </>,
    };
  },

  "trace.tank": (ctx) => {
    const held = ctx.s.tankHeld, tab = ctx.s.tkTab;
    const rows = TANK.filter((r) => tab === "all" || r[4] === "Not tested");
    return {
      cool: true, active: "Quality", crumbs: [["Milk trace", "trace.failed"], "NDG-1208-B"], title: "Tank B · Ndaragwa", desc: "Batch NDG-1208-B · Mon 8 Dec afternoon · antibiotic residue",
      actions: [{ kind: "secondary", icon: "arrow-left", label: "Back to failed tests", on: () => ctx.back("trace.failed") },
        { icon: "lock", label: held ? "Held" : "Hold and notify", disabled: held, on: () => ctx.set({ overlay: "hold", h1: true, h2: true, h3: true }) }],
      alert: held && ctx.s.heldAlert ? { tone: "success", title: "Tank B held", body: "Highland told to dispose of 3,600 L. Cooler 2 is locked, Peter Mwangi’s deliveries are on hold and 62 farmers get an SMS today." } : null,
      body: <>
        <SyncBar text="Synced 10:42 · delivery, cooler and dispatch records joined" right={<Last />} />
        <div className="grid4">
          <Kpi label="Litres in Tank B" value="4,850 L" sub="Mon 8 Dec afternoon" />
          <Kpi label="Farmers in the tank" value="62" sub="Leshau, Shamata, Kanyagia" />
          <Kpi label="At the buyer" value="3,600 L" sub="rejected, on the tanker" />
          <Kpi label="Still at the centre" value="1,250 L" sub="Cooler 2, not shipped" />
        </div>
        <ChartCard ctx={ctx} title="Where Tank B came from and where it went" sub="NDG-1208-B · antibiotic residue found by Highland Milk Processors, Tue 9 Dec 08:15"
          takeaway="Likely source: Peter Mwangi. The vet treated his cow on 3 Dec, the withdrawal period runs to 10 Dec, and his 28 L went in without a strip test." foot="Synced 10:42 · delivery, cooler and dispatch records">
          <TraceGraph held={held} />
        </ChartCard>
        <div className="tgroup">
          <Tabs value={tab} onChange={(t) => ctx.set({ tkTab: t })} items={[["all", "In Tank B · 62"], ["nostrip", "No strip test · 9"]]} />
          <Table sorted={5} cols={[{ label: "Farmer" }, { label: "Route", sort: "both" }, { label: "In Tank B", r: true, sort: "both" }, { label: "Farm-gate strip" }, { label: "Last vet treatment" }, { label: "Risk", sort: "down" }, { label: "", r: true }]}
            onRow={() => ctx.toast("Farmer pages aren’t part of Joseph’s prototype")}
            rows={rows.map((r) => { const k = held && r[7] === "src" ? "held" : r[7]; return [<Two a={r[0]} b={r[1]} />, r[2], r[3], r[4], <Two a={r[5]} b={r[6]} />, <Badge tone={RISK[k][0]}>{RISK[k][1]}</Badge>, <Chev />]; })} />
          <TFoot text={tab === "all" ? "Showing 1–10 of 62 farmers" : `Showing 1–${rows.length} of 9 farmers`} pages={tab === "all" ? [1, 2, 3, "…", 7] : [1]} onPage={(p) => p !== 1 && ctx.toast("Only page 1 is drawn")} />
        </div>
      </>,
      overlay: ctx.s.overlay === "hold" ? (
        <Modal title="Hold Tank B and tell the buyer?" sub="NDG-1208-B · 4,850 L from 62 farmers" onClose={() => ctx.set({ overlay: null })}
          footer={<><Button kind="tertiary" onClick={() => ctx.set({ overlay: null })}>Cancel</Button><Button kind="danger" icon="lock" onClick={() => ctx.set({ overlay: null, tankHeld: true, heldAlert: true })}>Hold and notify</Button></>}>
          <div>{[["Milk to hold", "4,850 L"], ["On the Highland tanker", "3,600 L"], ["In Cooler 2 at Ndaragwa", "1,250 L"]].map(([k, v]) => <div className="srow lg" key={k}><span>{k}</span><span>{v}</span></div>)}</div>
          <div className="stack8">
            <Check on={ctx.s.h1} onClick={() => ctx.set({ h1: !ctx.s.h1 })} help="Sends the batch number and the test result to their quality team">Tell Highland to dispose of the tanker load</Check>
            <Check on={ctx.s.h2} onClick={() => ctx.set({ h2: !ctx.s.h2 })} help="Accepted again after a passing strip test on or after 10 Dec">Hold Peter Mwangi’s deliveries</Check>
            <Check on={ctx.s.h3} onClick={() => ctx.set({ h3: !ctx.s.h3 })} help="Why Tank B was rejected and that their pay for it is under review">Tell the 62 farmers by SMS</Check>
          </div>
          <DLine k="Cost of the lost milk" v="Cooperative loss account · review on 31 Dec" />
        </Modal>
      ) : null,
    };
  },
};

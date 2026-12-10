// Extension officer: 06. Visit list, 07. Farm visit, 08. Follow-up (05 Field app). Mary Kibe, Njabini. Screens on background/cool.
import { Avatar, Badge, Button, Card, Checkbox, Chip, Chips, Hero, Icon, P, Sec, Seg, Sheet, Sync, Who, haptic } from "../ui.jsx";
import { VisitMap } from "./map.jsx";

const VISITS = [
  { id: "EN", name: "Esther Njeri", sub: "KSh 3,120 · antibiotics", reason: "Antibiotics" },
  { id: "SG", name: "Samuel Gitau", sub: "KSh 2,480 · butterfat", reason: "Butterfat" },
  { id: "AW", name: "Ann Wacera", sub: "KSh 1,950 · alcohol test", reason: "Alcohol" },
  { id: "JK", name: "James Kiarie", sub: "KSh 1,560 · antibiotics", reason: "Antibiotics" },
];

function VisitItem({ v, onClick, done }) {
  return (
    <button className="visit" onClick={onClick}>
      <Avatar initials={v.id} />
      <div className="mid"><div className="t">{v.name}</div><div className="s">{v.sub}</div></div>
      {done ? <Badge tone="success">Visited</Badge> : <Badge tone="pending" icon="hourglass-medium">Planned</Badge>}
      <Icon name="caret-right" size={20} style={{ color: "var(--icon-default)" }} />
    </button>
  );
}

const visitsBar = { title: "Visits", sub: "Mary Kibe · Fri 11 Dec" };
const switcher = (ctx, map) => <Seg options={["List", "Map"]} value={map ? "Map" : "List"} onChange={(v) => ctx.swap(v === "Map" ? "visits.map" : "visits.list")} />;
const open = (ctx, v) => () => v.id === "EN" ? ctx.go("visit.do", ctx.s.visitDone ? {} : { checks: [false, false, false, false], photos: 0, visitSaved: false }) : ctx.toast(`${v.name}’s visit isn’t drawn yet; start with Esther Njeri`);

export const officer = {
  "visits.list": (ctx) => {
    const f = ctx.s.visitFilter;
    const list = VISITS.filter((v) => f === "All" || v.reason.startsWith(f.replace("Water", "Added")));
    return {
      time: f === "All" ? "8:05" : "8:06", bar: visitsBar, nav: "visits", withFab: true,
      body: <>
        <Sync>Synced 08:02 · 4 visits for today</Sync>
        {switcher(ctx, false)}
        <Chips scroll>{["All", "Antibiotics", "Butterfat", "Water"].map((c) => <Chip key={c} on={f === c} onClick={() => ctx.set({ visitFilter: c })}>{c}</Chip>)}</Chips>
        <Sec>{f === "All" ? "Ranked by pay lost to quality in November · Njabini" : `${list.length} of 4 visits · ${f.toLowerCase()}`}</Sec>
        <div className="stack-8">{list.map((v) => <VisitItem key={v.id} v={v} done={v.id === "EN" && ctx.s.visitDone} onClick={open(ctx, v)} />)}</div>
        {!list.length && <P muted>No visits today for this reason.</P>}
      </>,
      fab: { icon: "clipboard-text", label: "Start visit", onClick: open(ctx, VISITS[0]) },
    };
  },

  "visits.map": (ctx) => ({
    time: "8:07", bar: visitsBar, nav: "visits", flush: true,
    body: <VisitMap ctx={ctx} switcher={switcher(ctx, true)} card={<VisitItem v={VISITS[0]} onClick={open(ctx, VISITS[0])} />} />,
  }),

  "visit.do": (ctx) => {
    const c = ctx.s.checks;
    const n = c.filter(Boolean).length;
    const items = ["Check milking hygiene", "Ask about cows under treatment", "Check the withdrawal record", "Record advice given"];
    const ready = n === 4 && ctx.s.advice.trim();
    const time = n === 4 ? "9:25" : n || ctx.s.photos ? "9:12" : "9:04";
    return {
      time, bar: { title: "Farm visit", sub: "Esther Njeri · M-0405", back: "visits.list" }, nav: "visits",
      body: <>
        <Sync>Synced 09:02 · visit list up to date</Sync>
        <Who initials="EN" title="Esther Njeri · M-0405" sub={ctx.s.photos ? `Visit started 09:04 · ${ctx.s.photos} photo${ctx.s.photos > 1 ? "s" : ""}` : "Visit started 09:04 · Magumu"} />
        {n === 0 && !ctx.s.photos && (
          <Card>
            <Sec>Why you are here</Sec>
            <P>Antibiotics found on 2 Dec and 9 Dec; KSh 3,120 lost in November. Find the treated cow and agree the withdrawal days.</P>
          </Card>
        )}
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span className="t-label-md">Visit checklist</span>
            <span className="t-body-r3" style={{ color: n === 4 ? "var(--status-success-text)" : "var(--text-secondary)" }}>{n} of 4 done</span>
          </div>
          <div className="stack-4">
            {items.map((t, i) => <Checkbox key={t} on={c[i]} onClick={() => { const nx = [...c]; nx[i] = !nx[i]; ctx.set({ checks: nx }); }}>{t}</Checkbox>)}
          </div>
        </Card>
        {n === 4 ? (
          <div className="field">
            <label htmlFor="advice">Advice given</label>
            <textarea id="advice" value={ctx.s.advice} onChange={(e) => ctx.set({ advice: e.target.value })} />
          </div>
        ) : (n > 0 || ctx.s.photos > 0) && <>
          <Sec>Photos</Sec>
          <div className="photos">
            {Array.from({ length: ctx.s.photos }, (_, i) => (
              <div className="photo" key={i}><Icon name="camera" size={28} /><span>Photo</span>
                <button className="rm" aria-label="Remove photo" onClick={() => ctx.set({ photos: ctx.s.photos - 1 })}><Icon name="x" size={14} /></button></div>
            ))}
          </div>
          <Button kind="secondary" icon="camera" onClick={() => { haptic([8, 30, 8]); ctx.set({ photos: Math.min(ctx.s.photos + 1, 6) }); }}>Add photo</Button>
        </>}
        <div className="spacer" />
        <Button disabled={!ready} onClick={() => ctx.go("visit.saved", { visitDone: true }, "fade")}>Finish visit</Button>
      </>,
    };
  },

  "visit.saved": (ctx) => ({
    time: "9:26", bar: { title: "Farm visit", sub: "Esther Njeri · M-0405", back: "visit.do" }, nav: "visits", celebrate: true,
    body: <>
      <Sync state="offline">No signal · visit saved on this device</Sync>
      <Hero title="Visit saved">{`4 of 4 checks, ${ctx.s.photos || 2} photos and your advice. It sends by itself when there is signal. Follow-up set for Mon 11 Jan.`}</Hero>
      <div className="spacer" />
      <Button onClick={() => ctx.tab("visits", "visits.list")}>Next visit: Samuel Gitau</Button>
    </>,
  }),

  "followup.better": (ctx) => ({
    time: "10:14", bar: { title: "Follow-up", sub: "Esther Njeri · M-0405", back: "visits.list" }, nav: "visits",
    body: <>
      <Sync>Synced 10:12 · 3 follow-ups due</Sync>
      <Who initials="EN" title="Esther Njeri · M-0405" sub="Visited Fri 11 Dec · antibiotics" />
      <Sec>30 days after the visit</Sec>
      <BeforeAfter title="Antibiotic fails in 30 days" before={["2", "Up to 9 Dec"]} after={["0", "Up to 10 Jan"]} delta="-2" good note="Lower is better. No antibiotic fails since the visit." />
      <div className="spacer" />
      <div className="actions">
        <Button onClick={() => { ctx.go("followup.same", {}, "fade"); ctx.toast("Follow-up closed for Esther Njeri"); }}>Close follow-up</Button>
        <Button kind="tertiary" onClick={() => ctx.toast("Planning another visit for Esther isn’t drawn; see Samuel Gitau")}>Plan another visit</Button>
      </div>
    </>,
  }),

  "followup.same": (ctx) => ({
    time: "10:15", bar: { title: "Follow-up", sub: "Samuel Gitau · M-0430", back: "followup.better" }, nav: "visits",
    body: <>
      <Sync>Synced 10:12 · 3 follow-ups due</Sync>
      <Who initials="SG" title="Samuel Gitau · M-0430" sub="Visited Fri 11 Dec · butterfat" />
      <Sec>30 days after the visit</Sec>
      <BeforeAfter title="Butterfat (%)" before={["3.4", "November"]} after={["3.4", "Up to 10 Jan"]} delta="0.0" note="Higher is better. No change yet; feed changes take 6 to 8 weeks." />
      <div className="spacer" />
      <div className="actions">
        <Button onClick={() => ctx.set({ sheet: "plan" })}>Plan another visit</Button>
        <Button kind="tertiary" onClick={() => { ctx.tab("visits", "visits.list"); ctx.toast("Follow-up closed for Samuel Gitau"); }}>Close follow-up</Button>
      </div>
    </>,
    sheet: ctx.s.sheet === "plan" && (
      <Sheet title="Plan another visit" sub="Samuel Gitau · M-0430 · butterfat" actions={<>
        <Button kind="tertiary" hug onClick={() => ctx.set({ sheet: null })}>Cancel</Button>
        <Button hug onClick={() => ctx.go("followup.planned", { sheet: null }, "fade")}>Save visit</Button>
      </>}>
        <div className="stack-12">
          <P muted>When should you go back?</P>
          <Chips>{["2 weeks", "1 month", "6 weeks"].map((w) => <Chip key={w} on={ctx.s.planWhen === w} onClick={() => ctx.set({ planWhen: w })}>{w}</Chip>)}</Chips>
        </div>
      </Sheet>
    ),
  }),

  "followup.planned": (ctx) => {
    const when = { "2 weeks": "Mon 25 Jan", "1 month": "Thu 11 Feb", "6 weeks": "Mon 22 Feb" }[ctx.s.planWhen] || "Mon 25 Jan";
    return {
      time: "10:16", bar: { title: "Follow-up", sub: "Samuel Gitau · M-0430", back: "followup.same" }, nav: "visits", celebrate: true,
      body: <>
        <Sync>Synced 10:16 · next visit saved</Sync>
        <Hero icon="calendar-blank" title={`Visit planned for ${when}`}>Samuel Gitau gets an SMS the day before. His butterfat is checked again 30 days after.</Hero>
        <div className="spacer" />
        <Button onClick={() => ctx.back("followup.better")}>Back to follow-ups</Button>
      </>,
    };
  },
};

function BeforeAfter({ title, before, after, delta, good, note }) {
  return (
    <Card className="ba">
      <div className="t-body-sb2">{title}</div>
      <div className="cols">
        <div className="col"><span className="k">Before visit</span><span className="v">{before[0]}</span><span className="d">{before[1]}</span></div>
        <div className="col"><span className="k">After visit</span><span className="v">{after[0]}</span><span className="d">{after[1]}</span></div>
      </div>
      <div className="note"><span className={`delta ${good ? "good" : ""}`}><Icon name={good ? "trend-down" : "minus"} size={14} />{delta}</span><span>{note}</span></div>
    </Card>
  );
}

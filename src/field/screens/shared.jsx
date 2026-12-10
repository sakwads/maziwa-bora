// Shared tabs: 09. Sync and account, 10. Farmers, 11. Alerts (05 Field app). Drawn with Daniel; the officer uses them on background/cool.
import { useEffect } from "react";
import { Alert, Avatar, Button, Chip, Chips, Empty, Fab, Hero, ListItem, P, RadioGroup, Sec, Sheet, Sync, TextField, Who } from "../ui.jsx";

const bar = (title, sub, back) => ({ title, sub, back });

// ---------- 09. Sync and account ----------
const SW = {
  title: "Akaunti", sync: "Imetumwa 09:41 · hakuna kinachosubiri", phone: "Simu hii",
  rows: [["arrow-clockwise", "Kutuma data", "Zote zimetumwa · mwisho saa 09:41"], ["chat-text", "Lugha", "Kiswahili"], ["lock", "Badilisha PIN", "Iliwekwa Jumanne 8 Des"], ["device-mobile", "Msaada", "Ofisi ya chama · 0709 118 200"]],
  out: "Ondoka",
};

export const account = {
  "account.main": (ctx) => {
    const sw = ctx.s.lang === "sw";
    const waiting = ctx.P.id === "grader" && ctx.s.syncState === "waiting";
    const rows = sw ? SW.rows : [
      ["arrow-clockwise", "Sync", waiting ? "2 waiting · last sent at 07:52" : "All sent · last at 09:41"],
      ["chat-text", "Language", "English"],
      ["lock", "Change PIN", "Set on Tue 8 Dec"],
      ["device-mobile", "Help", "Cooperative office · 0709 118 200"],
    ];
    const open = [
      () => ctx.P.id === "grader" ? ctx.go("sync.queue", { syncState: waiting ? "waiting" : "sending" }) : ctx.toast("All sent · last at 09:41"),
      () => ctx.go("account.language", { langPick: sw ? 1 : 0 }),
      () => ctx.go("signin.newpin", { pin: "" }),
      () => ctx.toast("Calls the cooperative office, 0709 118 200"),
    ];
    return {
      time: ctx.s.sheet === "signout" ? (waiting ? "8:10" : "9:47") : sw ? "9:46" : waiting ? "8:10" : "9:45",
      bar: { title: sw ? SW.title : "Account" }, nav: "account",
      body: <>
        {waiting ? <Sync state="offline" onClick={open[0]}>No signal · 2 deliveries waiting</Sync> : <Sync>{sw ? SW.sync : "Synced 09:41 · nothing waiting"}</Sync>}
        <Who initials={ctx.P.initials} title={ctx.P.name} sub={sw ? ctx.P.roleSw : ctx.P.role} />
        <Sec>{sw ? SW.phone : "This phone"}</Sec>
        <div className="li-list">
          {rows.map(([icon, t, s], i) => <ListItem key={t} icon={icon} title={t} sub={s} chevron onClick={open[i]} />)}
        </div>
        <div className="spacer" />
        <Button kind="secondary" onClick={() => ctx.set({ sheet: "signout" })}>{sw ? SW.out : "Sign out"}</Button>
      </>,
      sheet: ctx.s.sheet === "signout" && (
        <Sheet title="Sign out?" sub={`${ctx.P.name} · this phone`} actions={<>
          <Button kind="tertiary" hug onClick={() => ctx.set({ sheet: null })}>Cancel</Button>
          <Button kind="danger" hug onClick={() => ctx.signOut()}>Sign out</Button>
        </>}>
          {waiting
            ? <Alert tone="warning" title="2 deliveries not sent yet">They stay on this phone and send after the next sign-in on it. Wait for signal if you can.</Alert>
            : <P muted>Everything on this phone is sent. Next time you sign in you need an SMS code, then a new PIN.</P>}
        </Sheet>
      ),
    };
  },

  "account.language": (ctx) => ({
    time: "9:46", bar: bar("Language", null, "account.main"), nav: "account",
    body: <>
      <P muted>Changes the words in this app only. Farmers get SMS in the language set on their own record.</P>
      <RadioGroup label="App language" value={ctx.s.langPick} onChange={(i) => ctx.set({ langPick: i })} options={[{ label: "English" }, { label: "Kiswahili" }]} />
      <div className="spacer" />
      <Button onClick={() => ctx.back("account.main", { lang: ctx.s.langPick === 1 ? "sw" : "en" })}>Save</Button>
    </>,
  }),

  "sync.queue": (ctx) => {
    const st = ctx.s.syncState === "done" ? "sending" : ctx.s.syncState;
    const rows = {
      waiting: [["Waiting", "Lucy Muthoni · 38.0 L", "Delivery · stop 10 · 07:58"], ["Waiting", "Receipt SMS · Lucy Muthoni", "Sends after her delivery"], ["Waiting", "Peter Ndungu · 52.5 L", "Delivery · stop 11 · 08:06"], ["Waiting", "Receipt SMS · Peter Ndungu", "Sends after his delivery"]],
      sending: [["Sent", "Lucy Muthoni · 38.0 L", "Delivery · stop 10 · 07:58"], ["Sent", "Receipt SMS · Lucy Muthoni", "Sent 08:19"], ["Sending", "Peter Ndungu · 52.5 L", "Delivery · stop 11 · 08:06"], ["Waiting", "Receipt SMS · Peter Ndungu", "Sends after his delivery"]],
    };
    const badge = { Waiting: ["pending", "Waiting", "hourglass-medium"], Sent: ["success", "Sent", "check-circle"], Sending: ["info", "Sending", "info"] };
    return {
      time: { waiting: "8:07", sending: "8:19", conflict: "8:20" }[st], bar: bar("Sync", "Route 2 · Magumu", ctx.s.syncBack || "account.main"), nav: "account",
      body: <>
        <SyncTimer ctx={ctx} st={st} />
        {st === "waiting" && <Sync state="offline">No signal · 2 deliveries waiting</Sync>}
        {st === "sending" && <Sync>Back online · sending 3 of 4</Sync>}
        {st === "conflict" && <Sync>Synced 08:20 · 1 to check</Sync>}
        {st === "conflict" ? <>
          <Alert tone="warning" title="Litres changed at the centre">Grace recorded 37.5 L for Lucy Muthoni at Njabini. This phone says 38.0 L.</Alert>
          <RadioGroup label="Which figure is right?" value={ctx.s.conflictPick} onChange={(i) => ctx.set({ conflictPick: i })}
            options={[{ label: "Use the centre’s 37.5 L", helper: "Weighed on the centre scale at handover." }, { label: "Keep 38.0 L", helper: "Grace checks it again before the pay run." }]}
            help="Lucy’s pay uses the figure you keep." />
          <div className="spacer" />
          <Button onClick={() => { ctx.back("account.main", { syncState: "done" }); ctx.toast(ctx.s.conflictPick === 0 ? "Saved: 37.5 L for Lucy Muthoni" : "Saved: 38.0 L, Grace checks it again"); }}>Save</Button>
        </> : <>
          <P muted>{st === "waiting" ? "These send by themselves when there is signal, oldest first. Nothing is lost if the phone restarts." : "Sending in the order they were saved. You can keep working."}</P>
          <Sec>{st === "waiting" ? "Waiting to send · 4" : "Sending · 3 of 4"}</Sec>
          <div className="li-list">
            {rows[st].map(([b, t, s]) => <ListItem key={t} badge={badge[b]} title={t} sub={s} />)}
          </div>
        </>}
      </>,
    };
  },
};

// Signal comes back by itself in the prototype: waiting -> sending -> conflict.
function SyncTimer({ ctx, st }) {
  useEffect(() => {
    if (st === "conflict") return;
    const t = setTimeout(() => ctx.set({ syncState: st === "waiting" ? "sending" : "conflict", conflictPick: 0 }), st === "waiting" ? 5000 : 3500);
    return () => clearTimeout(t);
  }, [st]);
  return null;
}

// ---------- 10. Farmers ----------
const FARMERS = [
  { id: "esther", initials: "EN", name: "Esther Njeri", sub: "M-0405 · Magumu · usually 24 L", badge: ["warning", "Flagged", "warning"], flagged: true, to: "history.esther" },
  { id: "wanjiru", initials: "WK", name: "Wanjiru Kamau", sub: "M-0412 · Magumu · usually 63 L", to: "farmers.record" },
  { id: "lucy", initials: "LM", name: "Lucy Muthoni", sub: "M-0423 · Kanjuiri · usually 38 L", badge: ["info", "New", "info"], fresh: true, to: "history.lucy" },
];

export const farmers = {
  "farmers.list": (ctx) => {
    const f = ctx.s.farmerFilter;
    const q = ctx.s.farmerSearch.trim().toLowerCase();
    let list = FARMERS.filter((x) => f === "Flagged" ? x.flagged : f === "New" ? x.fresh : true);
    if (q) list = list.filter((x) => (x.name + x.sub).toLowerCase().includes(q) || "0712345678".includes(q.replace(/\s/g, "")) && x.id === "wanjiru");
    const caption = f === "Flagged" ? "1 of 18 farmers · flagged for antibiotics" : f === "New" ? "1 of 18 farmers · joined this season" : q ? `${list.length} of 18 farmers` : "18 farmers · A to Z by stop order";
    return {
      time: f === "Flagged" ? "7:26" : "7:25", bar: { title: "Farmers", sub: "Route 2 · Magumu" }, nav: "farmers", withFab: true,
      body: <>
        <Sync>Synced 07:10 · 18 farmers on Route 2</Sync>
        <TextField leadIcon="magnifying-glass" placeholder="Search name, member number or phone" value={ctx.s.farmerSearch} onChange={(v) => ctx.set({ farmerSearch: v })} />
        <Chips>{["All", "Flagged", "New"].map((c) => <Chip key={c} on={f === c} onClick={() => ctx.set({ farmerFilter: c })}>{c}</Chip>)}</Chips>
        <div className="t-a-body-s muted">{caption}</div>
        <div className="li-list">
          {list.map((x) => <ListItem key={x.id} avatar={x.initials} badge={x.badge} title={x.name} sub={x.sub} chevron onClick={() => ctx.go(x.to, { historyBack: "farmers.list", historyFilter: x.id === "lucy" ? "Lab" : "All" })} />)}
          {!list.length && <Empty icon="magnifying-glass" title="No farmer found">Try a name, member number or phone.</Empty>}
        </div>
      </>,
      fab: { icon: "plus", label: "Register farmer", onClick: () => ctx.go("register.details", { regPhone: "0723 418 552" }) },
    };
  },

  "farmers.record": (ctx) => ({
    time: "7:27", bar: bar("Wanjiru Kamau", "M-0412", "farmers.list"), nav: "farmers",
    body: <>
      <Sync>Synced 07:10 · details up to date</Sync>
      <Who initials="WK" title="Wanjiru Kamau" sub="M-0412 · Route 2, stop 8 · member since 2019" />
      <div className="li-list">
        <ListItem icon="device-mobile" title="0712 345 678" sub="Phone · receipts and pay SMS" />
        <ListItem icon="money" title="M-Pesa" sub="Paid to 0712 345 678" />
        <ListItem icon="gauge" title="Grade A · KSh 65.00 / L" sub="Today, 07:17 · usually 63 L in the morning" />
        <ListItem icon="map-pin" title="Farm pinned" sub="Magumu · 0.6 km from the road" />
      </div>
      <div className="spacer" />
      <div className="actions">
        <Button onClick={() => ctx.go("history.wanjiru", { historyFilter: "All", historyBack: "farmers.record" })}>See her tests</Button>
        <Button kind="tertiary" onClick={() => ctx.toast("Calls Wanjiru on 0712 345 678")}>Call Wanjiru</Button>
      </div>
    </>,
  }),

  "register.details": (ctx) => {
    const dup = ctx.s.regPhone.replace(/\s/g, "") === "0712345678";
    return {
      time: dup ? "8:03" : "8:02", bar: bar("Register farmer", "Kanjuiri · Route 2", "farmers.list"), nav: "farmers",
      body: <>
        <Sync state="offline">{dup ? "No signal · checked against this phone" : "No signal · you can still register"}</Sync>
        <Sec>Step 1 of 3 · Details</Sec>
        <div className="headline">Who is the farmer?</div>
        <TextField label="Full name" value="Naomi Wairimu" helper="As on her ID." />
        <TextField label="Phone number" value={ctx.s.regPhone} inputMode="tel" onChange={(v) => ctx.set({ regPhone: v })}
          helper="Pay and receipt SMS go to this number." error={dup ? "This number belongs to Wanjiru Kamau, M-0412." : null} />
        <TextField label="Village" value="Kanjuiri" helper="Nearest stop on Route 2: Kanjuiri." />
        <div className="spacer" />
        <div className="actions">
          <Button disabled={dup} onClick={() => ctx.go("register.farm")}>Next</Button>
          {dup && <Button kind="tertiary" onClick={() => ctx.go("farmers.record")}>Open Wanjiru’s record</Button>}
        </div>
      </>,
    };
  },

  "register.farm": (ctx) => ({
    time: "8:04", bar: bar("Register farmer", "Kanjuiri · Route 2", "register.details"), nav: "farmers",
    body: <>
      <Sync state="offline">No signal · you can still register</Sync>
      <Sec>Step 2 of 3 · Farm</Sec>
      <div className="headline">Her farm</div>
      <div className="row2">
        <TextField label="Milking cows" value="3" helper="Today." />
        <TextField label="Usual morning (L)" value="21" helper="About 7 L a cow." />
      </div>
      <ListItem icon="map-pin" badge={["success", "Pinned"]} title="Farm pinned here" sub="Kanjuiri · within 8 m" />
      <div className="t-a-body-s muted">Stand at the milk stand when you pin, so the route map and the office get the right spot.</div>
      <div className="spacer" />
      <div className="actions">
        <Button onClick={() => ctx.go("register.payment")}>Next</Button>
        <Button kind="tertiary" onClick={() => ctx.toast("Pinned again · within 6 m")}>Pin again</Button>
      </div>
    </>,
  }),

  "register.payment": (ctx) => ({
    time: "8:05", bar: bar("Register farmer", "Kanjuiri · Route 2", "register.farm"), nav: "farmers",
    body: <>
      <Sync state="offline">No signal · you can still register</Sync>
      <Sec>Step 3 of 3 · Payment</Sec>
      <div className="headline">How is she paid?</div>
      <RadioGroup label="Pay to" value={ctx.s.regPay} onChange={(i) => ctx.set({ regPay: i })}
        options={[{ label: "M-Pesa", helper: "0723 418 552, the number above" }, { label: "Airtel Money" }, { label: "Bank account", helper: "The office adds the account details" }]}
        help="Her first pay run is in January, for December milk." />
      <div className="spacer" />
      <Button onClick={() => ctx.go("register.done", {}, "fade")}>Register Naomi</Button>
    </>,
  }),

  "register.done": (ctx) => ({
    time: "8:06", bar: bar("Register farmer", "Kanjuiri · Route 2", "farmers.list"), nav: "farmers", celebrate: true,
    body: <>
      <Sync state="offline">No signal · registration saved on this phone</Sync>
      <Hero title="Naomi Wairimu is registered">Temporary number P-0031 until the office approves her. You can record her milk today; she gets an SMS once her member number is ready.</Hero>
      <div className="spacer" />
      <div className="actions">
        <Button onClick={() => ctx.toast("Recording a delivery for a new farmer isn’t drawn yet")}>Record her milk</Button>
        <Button kind="tertiary" onClick={() => ctx.back("farmers.list")}>Back to farmers</Button>
      </div>
    </>,
  }),
};

// ---------- 11. Alerts ----------
export const alerts = {
  "alerts.list": (ctx) => {
    const unread = ctx.s.alertFilter === "Unread";
    const empty = ctx.s.alertsEmpty;
    const items = [
      { icon: "x-circle", badge: ["error", "New", "x-circle"], t: "Esther Njeri flagged", s: "Antibiotics twice in 7 days · visit planned", m: "06:22", on: () => ctx.go("alerts.detail") },
      { icon: "path", t: "Extra stop: Joseph Mwangi", s: "From Route 4, after stop 8", m: "07:15", on: () => ctx.P.id === "grader" ? ctx.go("route.search", { search: "M-0517" }) : ctx.toast("Extra stop for Daniel’s route") },
      { icon: "gauge", t: "Analyser check due", s: "MA-0412 · at Njabini by Fri 11 Dec", m: "Tue", on: () => ctx.toast("Analyser check details aren’t drawn yet") },
      { icon: "money", t: "New prices from 1 Jan", s: "Base price KSh 56.50 / L", m: "Mon", on: () => ctx.toast("Price details aren’t drawn yet") },
    ];
    return {
      time: empty ? "5:40" : "9:50", bar: { title: "Alerts", sub: "Route 2 · Magumu" }, nav: "alerts",
      body: <>
        <Sync>{empty ? "Synced 05:40 · nothing new" : "Synced 09:41 · 4 alerts"}</Sync>
        <Chips>{["All", "Unread"].map((c) => <Chip key={c} on={(ctx.s.alertFilter || "All") === c} onClick={() => ctx.set({ alertFilter: c })}>{c}</Chip>)}</Chips>
        {empty ? <Empty icon="bell" title="No alerts">Flagged farmers, route changes and analyser checks show up here.</Empty> : <>
          {unread && <div className="t-a-body-s muted">1 unread</div>}
          <div className="li-list">
            {(unread ? items.slice(0, 1) : items).map((x) => <ListItem key={x.t} icon={x.badge ? "warning" : x.icon} badge={x.badge} title={x.t} sub={x.s} meta={x.m} chevron onClick={x.on} />)}
          </div>
        </>}
      </>,
    };
  },

  "alerts.detail": (ctx) => ({
    time: "9:51", bar: bar("Alert", "Esther Njeri · M-0405", "alerts.list"), nav: "alerts",
    body: <>
      <Sync>Synced 09:41 · 4 alerts</Sync>
      <Alert tone="error" title="Antibiotics twice in 7 days">Esther Njeri, M-0405. Likely a treated cow. Mary Kibe visits on Fri 11 Dec.</Alert>
      <div className="li-list">
        <ListItem badge={["error", "Failed"]} title="Antibiotics at the centre" sub="Wed 2 Dec · Njabini" />
        <ListItem badge={["success", "Passed"]} title="Strip test at the gate" sub="Tue 8 Dec · 06:19" />
        <ListItem badge={["error", "Failed"]} title="Strip test at the gate" sub="Today · 06:21 · 24.0 L rejected" />
      </div>
      <div className="spacer" />
      <Button onClick={() => ctx.go("history.esther", { historyBack: "alerts.detail" })}>See her tests</Button>
    </>,
  }),
};

// 01. Route (05 Field app, page 4004:15). Mobile grader Daniel Kariuki, Route 2 · Magumu, Wed 9 Dec.
import { useEffect } from "react";
import { B, Button, Card, Chip, Chips, Facts, Icon, Badge, P, RouteProgress, Sec, Seg, Skeleton, Stop, Sync, TextField, Fab, Hero, Sheet } from "../ui.jsx";
import { RouteMap } from "./map.jsx";

const routeBar = (sub = "Wed 9 Dec · morning collection") => (ctx) => ({
  title: "Route 2 · Magumu",
  sub,
  actions: [
    { icon: "magnifying-glass", label: "Find a farmer", onClick: () => ctx.go("route.search", { search: "Wanjiru" }) },
    { icon: "dots-three-vertical", label: "More", onClick: () => ctx.toast("Route menu isn’t drawn yet") },
  ],
});

const stats = (l, r) => [[l, "Collected"], [r, "Rejected"], ["09:35", "At Njabini"]];

// List or Map switch: the map keeps the online / offline state of the list it came from.
const switcher = (ctx, list, map) => (
  <Seg options={["List", "Map"]} value={ctx.id === map ? "Map" : "List"} onChange={(v) => v === "Map" ? ctx.swap(map, { routeList: list }) : ctx.swap(ctx.s.routeList || list)} />
);

const recordFab = (ctx, to = "intake.confirm") => ({ icon: "milk-can", label: "Record delivery", onClick: () => ctx.go(to) });

const list = (time, sub, body, fab) => (ctx) => ({ time, bar: routeBar(sub)(ctx), nav: "route", body: body(ctx), fab: fab && fab(ctx), withFab: !!fab });

export const route = {
  "route.loading": (ctx) => {
    return {
      time: "5:36", bar: routeBar()(ctx), nav: "route",
      body: <Loading ctx={ctx} />,
    };
  },

  "route.ready": list("5:40", undefined, (ctx) => <>
    <Sync>Synced 05:38 · route saved for offline</Sync>
    {switcher(ctx, "route.ready", "route.map")}
    <RouteProgress value={0} heading="0 of 18 stops" right="Not started" stats={stats("0.0 L", "0")} />
    <Sec>First stops</Sec>
    <Stop num={1} title="Peter Ndungu · M-0398" sub="Magumu · 0.8 km · 3 min" badge={B.next} onClick={() => ctx.toast("Start the route to record stop 1")} />
    <Stop num={2} title="Esther Njeri · M-0405" sub="Magumu · 1.4 km · 5 min" badge={B.next} onClick={() => ctx.go("intake.flagged")} />
    <Stop num={3} title="James Kiarie · M-0401" sub="Magumu · 2.1 km · 7 min" badge={B.next} onClick={() => ctx.toast("Start the route to record stop 3")} />
    <Stop num={4} title="Ann Wacera · M-0407" sub="Kanjuiri · 2.9 km · 9 min" badge={B.next} onClick={() => ctx.toast("Start the route to record stop 4")} />
  </>, (ctx) => ({ icon: "path", label: "Start route", onClick: () => ctx.go("intake.flagged", { routeList: "route.onroute" }) })),

  "route.onroute": list("7:12", undefined, (ctx) => <>
    <Sync>Synced 07:10 · 7 deliveries sent</Sync>
    {switcher(ctx, "route.onroute", "route.map")}
    <RouteProgress value={39} heading="7 of 18 stops" right="39%" stats={stats("412.5 L", "1")} />
    <Sec>Stops</Sec>
    <Stop num={2} title="Esther Njeri · M-0405" sub="Rejected 06:21 · antibiotics" badge={B.rejected} onClick={() => ctx.go("route.rejected")} />
    <Stop state="done" title="Joyce Muthoni · M-0410" sub="Collected 07:02 · 41.5 L" badge={B.done} onClick={() => ctx.toast("Joyce Muthoni · 41.5 L collected at 07:02")} />
    <Stop state="current" num={8} title="Wanjiru Kamau · M-0412" sub="Magumu · 0.6 km · usually 63 L" badge={B.now} onClick={() => ctx.go("intake.confirm")} />
    <Stop num={9} title="John Kamande · M-0417" sub="Magumu · 1.1 km · 4 min" badge={B.next} onClick={() => ctx.toast("Stop 9 is next, after Wanjiru")} />
    <Stop num={10} title="Lucy Muthoni · M-0423" sub="Kanjuiri · 1.9 km · 6 min" badge={B.next} onClick={() => ctx.toast("Stop 10 comes after John Kamande")} />
  </>, (ctx) => recordFab(ctx)),

  "route.search": (ctx) => {
    const q = ctx.s.search;
    const off = /0517|joseph|mwangi/i.test(q);
    return {
      time: off ? "7:15" : "7:14", bar: { title: "Find a farmer", back: ctx.s.routeList || "route.onroute" }, nav: "route",
      body: <>
        <TextField leadIcon="magnifying-glass" value={q} onChange={(v) => ctx.set({ search: v })} placeholder="Name, member number or phone" autoFocus />
        <Sec>On Route 2</Sec>
        {off || !q ? <P muted>No farmer on this route has that number.</P> : (
          <Stop state="current" num={8} title="Wanjiru Kamau · M-0412" sub="Magumu · 0.6 km · usually 63 L" badge={B.now} onClick={() => ctx.go("intake.confirm")} />
        )}
        <Sec>Other routes</Sec>
        <Card>
          <div><div className="t-a-title-m-e">{off ? "Joseph Mwangi · M-0517" : "Wanjiru Njoroge · M-0571"}</div>
            <div className="t-a-body-s muted">{off ? "Route 4 · Kitiri · usually 31 L in the morning" : "Route 4 · Kitiri · usually 18 L in the morning"}</div></div>
          <Button kind="secondary" onClick={() => { ctx.back(ctx.s.routeList || "route.onroute"); ctx.toast(`${off ? "Joseph Mwangi" : "Wanjiru Njoroge"} added as an extra stop after stop 8`); }}>Add as extra stop</Button>
        </Card>
      </>,
    };
  },

  "route.stop14": (ctx) => ({
    time: "8:30", bar: routeBar()(ctx), nav: "route", withFab: true,
    body: <>
      <Sync>Synced 08:26 · 13 deliveries sent</Sync>
      {switcher(ctx, "route.stop14", "route.map")}
      <RouteProgress value={72} heading="13 of 18 stops" right="72%" stats={stats("713.0 L", "1")} />
      <Sec>Stops</Sec>
      <Stop state="done" title="Mary Wambui · M-0436" sub="Collected 08:15 · 27.0 L" badge={B.done} />
      <Stop state="done" title="David Maina · M-0440" sub="Collected 08:24 · 44.0 L" badge={B.done} />
      <Stop state="current" num={14} title="Rose Wanjiku · M-0444" sub="Kitiri · 0.4 km · usually 30 L" badge={B.now} onClick={() => ctx.set({ sheet: "skip" })} />
      <Stop num={15} title="Paul Kinyua · M-0449" sub="Kitiri · 0.9 km · 3 min" badge={B.next} />
      <Stop num={16} title="Agnes Nyokabi · M-0452" sub="Kitiri · 1.6 km · 5 min" badge={B.next} />
    </>,
    fab: { icon: "milk-can", label: "Record delivery", onClick: () => ctx.set({ sheet: "skip" }) },
    sheet: ctx.s.sheet === "skip" && (
      <Sheet title="Skip stop 14?" sub="Rose Wanjiku · M-0444 · Kitiri" actions={<>
        <Button kind="tertiary" hug onClick={() => ctx.set({ sheet: null })}>Cancel</Button>
        <Button hug onClick={() => ctx.go("route.skipped", { sheet: null }, "fade")}>Skip stop</Button>
      </>}>
        <div className="stack-12">
          <P muted>Why is there no delivery here?</P>
          <Chips>
            {["Not at home", "No milk today", "Gate locked", "Sold elsewhere", "Road impassable"].map((r) => (
              <Chip key={r} on={ctx.s.skipReason === r} onClick={() => ctx.set({ skipReason: r })}>{r}</Chip>
            ))}
          </Chips>
        </div>
      </Sheet>
    ),
  }),

  "route.skipped": (ctx) => ({
    time: "8:31", bar: routeBar()(ctx), nav: "route", withFab: true,
    body: <>
      <Sync>Synced 08:31 · 13 deliveries sent</Sync>
      {switcher(ctx, "route.skipped", "route.map")}
      <RouteProgress value={78} heading="14 of 18 stops" right="78%" stats={stats("713.0 L", "1")} />
      <Sec>Stops</Sec>
      <Stop state="done" title="David Maina · M-0440" sub="Collected 08:24 · 44.0 L" badge={B.done} />
      <Stop num={14} title="Rose Wanjiku · M-0444" sub={`Skipped 08:31 · ${(ctx.s.skipReason || "Not at home").toLowerCase()}`} badge={B.skipped} onClick={() => ctx.back("route.stop14")} />
      <Stop state="current" num={15} title="Paul Kinyua · M-0449" sub="Kitiri · 0.6 km · usually 35 L" badge={B.now} onClick={() => ctx.go("route.summary")} />
      <Stop num={16} title="Agnes Nyokabi · M-0452" sub="Kitiri · 1.3 km · 4 min" badge={B.next} />
    </>,
    toastOnEnter: { text: "Stop 14 skipped", action: "Undo", onAction: () => ctx.back("route.stop14") },
    fab: { icon: "milk-can", label: "Record delivery", onClick: () => ctx.go("route.summary") },
  }),

  "route.offline": list("8:09", "Working offline", (ctx) => <>
    <Sync state="offline" onClick={() => ctx.go("sync.queue", { syncState: "waiting" })}>No signal · 3 deliveries waiting</Sync>
    {switcher(ctx, "route.offline", "route.offlinemap")}
    <RouteProgress value={61} heading="11 of 18 stops" right="61%" stats={stats("642.0 L", "1")} />
    <Sec>Stops</Sec>
    <Stop state="done" title="Lucy Muthoni · M-0423" sub="38.0 L · waiting to send" badge={B.queued} onClick={() => ctx.go("sync.queue", { syncState: "waiting" })} />
    <Stop state="done" title="Samuel Gitau · M-0430" sub="52.5 L · waiting to send" badge={B.queued} onClick={() => ctx.go("sync.queue", { syncState: "waiting" })} />
    <Stop state="current" num={12} title="Mary Wambui · M-0436" sub="Kanjuiri · 0.9 km · usually 27 L" badge={B.now} onClick={() => ctx.go("intake.savedoffline")} />
    <Stop num={13} title="David Maina · M-0440" sub="Kanjuiri · 1.6 km · 5 min" badge={B.next} />
    <Stop num={14} title="Rose Wanjiku · M-0444" sub="Kitiri · 2.4 km · 8 min" badge={B.next} />
  </>, (ctx) => recordFab(ctx, "intake.savedoffline")),

  "route.backonline": list("8:19", undefined, (ctx) => <>
    <Sync onClick={() => ctx.go("sync.queue", { syncState: "sending" })}>Synced 08:19 · 3 deliveries sent</Sync>
    {switcher(ctx, "route.backonline", "route.map")}
    <RouteProgress value={67} heading="12 of 18 stops" right="67%" stats={stats("669.0 L", "1")} />
    <Sec>Stops</Sec>
    <Stop state="done" title="Samuel Gitau · M-0430" sub="Collected 08:06 · 52.5 L" badge={B.done} />
    <Stop state="done" title="Mary Wambui · M-0436" sub="Collected 08:15 · 27.0 L" badge={B.done} />
    <Stop state="current" num={13} title="David Maina · M-0440" sub="Kanjuiri · 0.7 km · usually 44 L" badge={B.now} onClick={() => ctx.go("route.stop14")} />
    <Stop num={14} title="Rose Wanjiku · M-0444" sub="Kitiri · 2.4 km · 8 min" badge={B.next} onClick={() => ctx.go("route.stop14", { sheet: "skip" })} />
    <Stop num={15} title="Paul Kinyua · M-0449" sub="Kitiri · 3.0 km · 10 min" badge={B.next} />
  </>, (ctx) => recordFab(ctx, "route.stop14")),

  "route.summary": (ctx) => ({
    time: "9:28", bar: routeBar("Route done 09:28")(ctx), nav: "route",
    body: <>
      <Sync>Synced 09:28 · all deliveries sent</Sync>
      <RouteProgress value={100} heading="18 of 18 stops" right="Done" stats={stats("1,086.5 L", "1")} />
      <Sec>Tell the clerk about</Sec>
      <Stop num={2} title="Esther Njeri · M-0405" sub="Rejected 06:21 · antibiotics" badge={B.rejected} onClick={() => ctx.go("route.rejected")} />
      <Stop num={14} title="Rose Wanjiku · M-0444" sub="Skipped 08:31 · not at home" badge={B.skipped} />
      <Card>
        <P>Take 1,086.5 L to Njabini. Grace checks the litres against this device.</P>
        <Button onClick={() => ctx.go("route.handedover", {}, "fade")}>Hand over at Njabini</Button>
      </Card>
    </>,
  }),

  "route.handedover": (ctx) => ({
    time: "9:41", bar: routeBar("Handed over 09:41")(ctx), nav: "route",
    body: <>
      <Sync>Synced 09:41 · route closed</Sync>
      <Hero title="Handed over at 09:41">Grace counted 1,086.5 L at Njabini. That matches this device.</Hero>
      <Button kind="secondary" onClick={() => ctx.toast("Today’s deliveries list isn’t drawn yet")}>See today’s deliveries</Button>
    </>,
    celebrate: true,
  }),

  "route.map": (ctx) => ({
    time: "7:12", bar: routeBar()(ctx), nav: "route", flush: true,
    body: <RouteMap ctx={ctx} offline={false} switcher={switcher(ctx, ctx.s.routeList || "route.onroute", "route.map")} />,
  }),

  "route.offlinemap": (ctx) => ({
    time: "8:09", bar: routeBar("Working offline")(ctx), nav: "route", flush: true,
    body: <RouteMap ctx={ctx} offline switcher={switcher(ctx, "route.offline", "route.offlinemap")} />,
  }),

  "route.rejected": (ctx) => ({
    time: "7:15", bar: { title: "Esther Njeri", sub: "Stop 2 · rejected 06:21", back: ctx.s.routeList || "route.onroute" }, nav: "route",
    body: <>
      <Sync>Synced 07:10 · rejection and SMS sent</Sync>
      <div className="stack-8">
        <div><Badge tone="error">Rejected</Badge></div>
        <div className="headline">24.0 L not collected</div>
        <P muted>The antibiotic strip was positive, so the milk stayed with the farmer and did not go in the can.</P>
      </div>
      <Card>
        <Facts rows={[["Farmer", "Esther Njeri · M-0405"], ["Stop", "2 of 18 · 06:21"], ["Test", "Antibiotic strip · positive"], ["Reason", "Antibiotics"], ["SMS to farmer", "Sent 06:22"], ["This month", "2nd rejection · visit planned"]]} />
      </Card>
      <div className="spacer" />
      <Button kind="secondary" onClick={() => ctx.go("intake.hertests")}>See her tests</Button>
    </>,
  }),
};

function Loading({ ctx }) {
  useEffect(() => { const t = setTimeout(() => ctx.swap("route.ready"), 1600); return () => clearTimeout(t); }, []);
  return <>
    <Sync state="syncing">Getting today’s route</Sync>
    {[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} />)}
  </>;
}

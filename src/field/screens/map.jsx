// Phone Map (03 Main Components, Visits page): basemap, farm pins, grader marker, controls, stop card.
// The basemap is a drawn stand-in for the saved light basemap (no tiles in the prototype).
import { useState } from "react";
import { Chip, Chips, Fab, Icon, Stop, Sync, B } from "../ui.jsx";

function Basemap({ saved }) {
  return (
    <svg className="base" viewBox="0 0 410 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {!saved && [
        [120, -10, 150, 70], [300, 10, 120, 110], [20, 120, 110, 90], [300, 250, 120, 110],
        [-20, 330, 90, 120], [330, 420, 100, 120], [170, 480, 120, 80], [60, 600, 150, 90],
      ].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="4" fill="var(--status-success-bg)" stroke="var(--status-success-border)" strokeOpacity=".45" />
      ))}
      {/* roads */}
      <path d="M-20 520 L430 300" stroke="var(--surface-default)" strokeWidth="16" fill="none" />
      <path d="M-20 520 L430 300" stroke="var(--border-default)" strokeWidth="1" fill="none" transform="translate(0 8)" />
      <path d="M300 -10 L330 700" stroke="var(--surface-default)" strokeWidth="10" fill="none" />
      <path d="M-10 250 L200 300 L420 280" stroke="var(--surface-default)" strokeWidth="8" fill="none" />
      <text x="250" y="352" fontSize="12" fill="var(--text-secondary)" fontFamily="var(--font-body)" transform="rotate(-26 250 352)">C69 · Njabini – Ol Kalou</text>
      {!saved && <>
        <text x="150" y="420" fontSize="12" fill="var(--text-tertiary)" fontFamily="var(--font-body)">Magumu</text>
        <text x="330" y="250" fontSize="12" fill="var(--text-tertiary)" fontFamily="var(--font-body)">Kanjuiri</text>
        <text x="360" y="60" fontSize="12" fill="var(--text-tertiary)" fontFamily="var(--font-body)">Kitiri</text>
        <text x="40" y="660" fontSize="12" fill="var(--text-tertiary)" fontFamily="var(--font-body)">Njabini</text>
      </>}
    </svg>
  );
}

// Stop positions in map space (410 x 700), along the route.
const P = [[46, 425], [80, 365], [140, 288], [200, 236], [266, 190], [236, 125], [300, 95], [356, 68], [400, 40]];

function Pins({ done, current, next, startNum, showRoute = true, offset = 0 }) {
  const all = [...done.map(() => "done"), "cur", ...next.map(() => "next")];
  const pts = P.slice(offset, offset + all.length);
  const line = (a, b, color) => <polyline points={pts.slice(a, b).map((p) => p.join(",")).join(" ")} fill="none" stroke={color} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />;
  return (
    <>
      {showRoute && (
        <svg className="base" viewBox="0 0 410 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {line(0, done.length + 1, "var(--border-strong)")}
          {line(done.length, pts.length, "var(--action-primary-default)")}
        </svg>
      )}
      {all.map((k, i) => (
        <div key={i} className={`pin ${k}`} style={{ left: `${(pts[i][0] / 410) * 100}%`, top: `${(pts[i][1] / 700) * 100}%` }}>{startNum + i}</div>
      ))}
      <div className="me" style={{ left: `${((pts[done.length][0] - 26) / 410) * 100}%`, top: `${((pts[done.length][1] + 52) / 700) * 100}%` }}>
        <span className="d"><Icon name="truck" size={20} /></span><span className="l">You</span>
      </div>
    </>
  );
}

function Controls() {
  const [z, setZ] = useState(0);
  return (
    <div className="ctrls" style={{ top: 136 }}>
      <div className="ctrl"><button aria-label="Recentre" onClick={() => setZ(0)}><Icon name="map-pin" size={22} /></button></div>
      <div className="ctrl">
        <button aria-label="Zoom in" onClick={() => setZ(z + 1)}><Icon name="plus" size={22} /></button><hr />
        <button aria-label="Zoom out" onClick={() => setZ(z - 1)}><Icon name="minus" size={22} /></button>
      </div>
    </div>
  );
}

export function RouteMap({ ctx, offline, switcher }) {
  const stop = offline
    ? { num: 12, title: "Mary Wambui · M-0436", sub: "Kanjuiri · 0.9 km · usually 27 L", to: "intake.savedoffline" }
    : { num: 8, title: "Wanjiru Kamau · M-0412", sub: "Magumu · 0.6 km · usually 63 L", to: "intake.confirm" };
  return (
    <div className="map">
      <Basemap saved={offline} />
      <Pins done={[1, 2]} current next={[1, 2, 3, 4, 5]} startNum={offline ? 10 : 6} />
      <div className="over" style={{ top: 8 }}>
        {offline ? <Sync state="offline">No signal · map and stops on this device</Sync> : <Sync>Synced 07:10 · 7 deliveries sent</Sync>}
      </div>
      <div className="over" style={{ top: 64, background: "var(--surface-default)", borderRadius: 20 }}>{switcher}</div>
      <Controls />
      <div className="attr" style={{ bottom: 228 }}>Google</div>
      <Fab icon="milk-can" label="Record delivery" lift={148} onClick={() => ctx.go(stop.to)} />
      <div className="over" style={{ bottom: 16 }}>
        <div className="stopcard">
          <Stop state="current" num={stop.num} title={stop.title} sub={stop.sub} badge={B.now} onClick={() => ctx.go(stop.to)} />
          <Chips>
            <Chip assist icon="path" onClick={() => ctx.toast("Opens directions in Google Maps")}>Directions</Chip>
            <Chip assist icon="device-mobile" onClick={() => ctx.toast("Calls the farmer")}>Call farmer</Chip>
          </Chips>
        </div>
      </div>
    </div>
  );
}

export function VisitMap({ ctx, switcher, card }) {
  return (
    <div className="map">
      <Basemap />
      <Pins done={[]} current next={[1, 2, 3]} startNum={1} offset={2} />
      <div className="over" style={{ top: 8 }}><Sync>Synced 08:02 · 4 visits for today</Sync></div>
      <div className="over" style={{ top: 64, background: "var(--surface-default)", borderRadius: 20 }}>{switcher}</div>
      <Controls />
      <div className="attr" style={{ bottom: 228 }}>Google</div>
      <Fab icon="clipboard-text" label="Start visit" lift={148} onClick={() => ctx.go("visit.do")} />
      <div className="over" style={{ bottom: 16 }}>
        <div className="stopcard">
          {card}
          <Chips>
            <Chip assist icon="path" onClick={() => ctx.toast("Opens directions in Google Maps")}>Directions</Chip>
            <Chip assist icon="device-mobile" onClick={() => ctx.toast("Calls the farmer")}>Call farmer</Chip>
          </Chips>
        </div>
      </div>
    </div>
  );
}

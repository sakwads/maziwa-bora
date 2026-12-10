// Personas, starting data and the demo panel's jump list (one entry per Figma screen in 05 Field app).
// Copy marked ADAPTED is not in Figma: the shared modules were drawn for Daniel only. Listed in the README.

const T = true, F = false;

export const PERSONAS = {
  grader: {
    id: "grader",
    label: "Mobile grader",
    name: "Daniel Kariuki", first: "Daniel", initials: "DK",
    role: "Mobile grader · Route 2 · Magumu · 0711 562 093",
    roleSw: "Mpimaji wa maziwa · Njia 2 · Magumu · 0711 562 093",
    phone: "0711 562 093", phoneMasked: "0711 ••• 093",
    readyText: "Route 2 · Magumu is saved on this phone. From now on, open the app with your PIN.",
    readySync: "Synced 16:14 · route for Wed 9 Dec saved",
    unlockText: "Route 2 · Magumu. Enter your 4-digit PIN.",
    newPinText: "Your old PIN no longer works. Your route and saved deliveries stay on this phone.",
    start: "signin.phone", home: "route.loading", afterSignIn: "route.loading",
    tabs: [
      { id: "route", label: "Route", sw: "Njia", icon: "path", on: "path-fill", home: "route.onroute" },
      { id: "farmers", label: "Farmers", sw: "Wakulima", icon: "users", on: "users-fill", home: "farmers.list" },
      { id: "alerts", label: "Alerts", sw: "Arifa", icon: "bell", on: "bell-fill", home: "alerts.list" },
      { id: "account", label: "Account", sw: "Akaunti", icon: "user-circle", on: "user-circle-fill", home: "account.main" },
    ],
    other: { id: "officer", label: "Extension officer · Mary Kibe" },
  },
  officer: {
    id: "officer",
    label: "Extension officer",
    cool: true,
    name: "Mary Kibe", first: "Mary", initials: "MK",
    role: "Extension officer · Njabini", // ADAPTED
    roleSw: "Afisa wa ugani · Njabini", // ADAPTED, needs a native-speaker check
    phone: "", phoneMasked: "your phone", // ADAPTED: no number for Mary in the designs
    readyText: "Your visits for Fri 11 Dec are saved on this phone. From now on, open the app with your PIN.", // ADAPTED
    readySync: "Synced 08:02 · 4 visits for today",
    unlockText: "Njabini · farm visits. Enter your 4-digit PIN.", // ADAPTED
    newPinText: "Your old PIN no longer works. Your visits and saved notes stay on this phone.", // ADAPTED
    start: "signin.unlock", home: "visits.list", afterSignIn: "visits.list",
    tabs: [
      { id: "visits", label: "Visits", sw: "Ziara", icon: "clipboard-text", on: "clipboard-text", home: "visits.list" },
      { id: "farmers", label: "Farmers", sw: "Wakulima", icon: "users", on: "users-fill", home: "farmers.list" },
      { id: "alerts", label: "Alerts", sw: "Arifa", icon: "bell", on: "bell-fill", home: "alerts.list" },
      { id: "account", label: "Account", sw: "Akaunti", icon: "user-circle", on: "user-circle-fill", home: "account.main" },
    ],
    other: { id: "grader", label: "Mobile grader · Daniel Kariuki" },
  },
};

export const initialData = (P) => ({
  phone: P.phone, code: "", pin: "", savedPin: null, unlock: "", unlockError: F, pinTries: 0,
  routeList: "route.onroute", search: "Wanjiru", skipReason: "Not at home", sheet: null,
  litres: "", tests: { alcohol: "pending", lacto: "notrun", strip: "notrun", analyser: "notrun" },
  analyser: "searching", readings: { bf: "4.1", p: "3.3", snf: "8.6", w: "0" }, strip: null, stripStart: 0,
  rejectReason: "Antibiotics", paid: null, acceptedL: null,
  historyFilter: "All", historyBack: null,
  syncState: "done", conflictPick: 0, lang: "en", langPick: 0,
  farmerFilter: "All", farmerSearch: "", regPhone: "0723 418 552", regPay: 0,
  alertFilter: "All", alertsEmpty: F,
  visitFilter: "All", checks: [F, F, F, F], photos: 0, visitDone: F, planWhen: "2 weeks",
  advice: "Cow 3 was treated for mastitis on 30 Nov. Agreed: her milk stays out until 14 Dec, then a strip test before mixing.",
});

const PASS = { alcohol: "pass", lacto: "pass", strip: "pass", analyser: "pass" };
const TODO = { alcohol: "pending", lacto: "notrun", strip: "notrun", analyser: "notrun" };

const signIn = (officer) => ({
  module: officer ? "00. Sign in (adapted for Mary)" : "00. Sign in",
  items: [
    ...(officer ? [] : [
      ["First sign-in: Phone number", "signin.phone", { code: "" }],
      ["First sign-in: Code", "signin.code", { code: "731" }],
      ["First sign-in: Set PIN", "signin.setpin", { pin: "1234" }],
      ["First sign-in: Ready", "signin.ready"],
    ]),
    ["Every morning: Unlock", "signin.unlock", { unlock: "12", unlockError: F, pinTries: 0 }],
    ["Every morning: Wrong PIN", "signin.unlock", { unlock: "0000", unlockError: T, pinTries: 1 }],
    ["Locked out: Locked", "signin.locked"],
    ["Locked out: Reset code", "signin.resetcode", { code: "509264" }],
    ["Locked out: New PIN", "signin.newpin", { pin: "1234" }],
    ...(officer ? [
      ["After sign-out: Phone number", "signin.phone", { code: "" }],
      ["After sign-out: Code", "signin.code", { code: "731" }],
      ["After sign-out: Set PIN", "signin.setpin", { pin: "1234" }],
      ["After sign-out: Ready", "signin.ready"],
    ] : []),
  ],
});

const shared = (officer) => [
  {
    module: "09. Sync and account",
    items: [
      ["Account: Account", "account.main", { lang: "en", syncState: "done", sheet: null }],
      ...(officer ? [] : [
        ["Waiting to send: Waiting", "sync.queue", { syncState: "waiting", syncBack: "account.main" }],
        ["Waiting to send: Sending", "sync.queue", { syncState: "sending", syncBack: "account.main" }],
        ["Waiting to send: Conflict", "sync.queue", { syncState: "conflict", conflictPick: 0, syncBack: "account.main" }],
      ]),
      ["Language: Choose", "account.language", { langPick: 1 }],
      ["Language: Kiswahili", "account.main", { lang: "sw", sheet: null }],
      ...(officer ? [] : [["Sign out: Not sent", "account.main", { lang: "en", syncState: "waiting", sheet: "signout" }]]),
      ["Sign out: All sent", "account.main", { lang: "en", syncState: "done", sheet: "signout" }],
      ["Sign out: Signed out", "signin.phone", { code: "", sheet: null }],
    ],
  },
  {
    module: "10. Farmers",
    items: [
      ["Find a farmer: All", "farmers.list", { farmerFilter: "All", farmerSearch: "" }],
      ["Find a farmer: Flagged", "farmers.list", { farmerFilter: "Flagged", farmerSearch: "" }],
      ["Find a farmer: Record", "farmers.record"],
      ["Register a farmer: Details", "register.details", { regPhone: "0723 418 552" }],
      ["Register a farmer: Farm", "register.farm"],
      ["Register a farmer: Payment", "register.payment", { regPay: 0 }],
      ["Register a farmer: Registered", "register.done"],
      ["Already registered: Duplicate", "register.details", { regPhone: "0712 345 678" }],
    ],
  },
  {
    module: "11. Alerts",
    items: [
      ["Alerts: All", "alerts.list", { alertFilter: "All", alertsEmpty: F }],
      ["Alerts: Unread", "alerts.list", { alertFilter: "Unread", alertsEmpty: F }],
      ["Open an alert: Esther Njeri", "alerts.detail"],
      ["Nothing new: Empty", "alerts.list", { alertFilter: "All", alertsEmpty: T }],
    ],
  },
];

export const JUMPS = {
  grader: [
    signIn(false),
    {
      module: "01. Route",
      items: [
        ["Start the day: Loading", "route.loading"],
        ["Start the day: Ready", "route.ready", { routeList: "route.ready" }],
        ["Start the day: On the route", "route.onroute", { routeList: "route.onroute" }],
        ["Find a farmer: Results", "route.search", { search: "Wanjiru" }],
        ["Find a farmer: Not on route", "route.search", { search: "M-0517" }],
        ["Farmer not at the gate: Reason", "route.stop14", { sheet: "skip", skipReason: "Not at home", routeList: "route.stop14" }],
        ["Farmer not at the gate: Skipped", "route.skipped", { sheet: null, skipReason: "Not at home", routeList: "route.skipped" }],
        ["No signal: Offline", "route.offline", { routeList: "route.offline" }],
        ["No signal: Back online", "route.backonline", { routeList: "route.backonline" }],
        ["End of route: Summary", "route.summary"],
        ["End of route: Handed over", "route.handedover"],
        ["Map: Map", "route.map", { routeList: "route.onroute" }],
        ["Map: Offline map", "route.offlinemap", { routeList: "route.offline" }],
        ["Rejected stop: Esther Njeri", "route.rejected"],
      ],
    },
    {
      module: "02. Farm gate intake",
      items: [
        ["Confirm the farmer: Confirm", "intake.confirm"],
        ["Confirm the farmer: Flagged farmer", "intake.flagged"],
        ["Confirm the farmer: Her tests", "intake.hertests"],
        ["Record litres: Empty", "intake.litres", { litres: "" }],
        ["Record litres: Entered", "intake.litres", { litres: "63.0" }],
        ["Record litres: Unusual amount", "intake.litres", { litres: "126.0" }],
        ["No signal: Saved offline", "intake.savedoffline"],
      ],
    },
    {
      module: "03. Field tests",
      items: [
        ["Tests at the gate: To do", "tests.gate", { tests: TODO, litres: "63.0" }],
        ["Tests at the gate: All passed", "tests.gate", { tests: PASS, litres: "63.0" }],
        ["Antibiotic strip: Waiting", "tests.strip", { stripStart: 1 }],
        ["Antibiotic strip: Read the strip", "tests.read", { strip: "positive" }],
        ["Antibiotic strip: Positive", "tests.positive"],
        ["Portable analyser: Searching", "tests.analyser", { analyser: "searching" }],
        ["Portable analyser: Paired", "tests.analyser", { analyser: "paired" }],
        ["Portable analyser: Could not pair", "tests.analyser", { analyser: "failed" }],
      ],
    },
    {
      module: "04. Accept or reject",
      items: [
        ["Accept: Review", "decide.accept", { litres: "63.0" }],
        ["Accept: Accepted", "decide.accepted", { acceptedL: "63.0", paid: "4,095.00" }],
        ["Reject: Review", "decide.reject", { sheet: null }],
        ["Reject: Reason", "decide.reject", { sheet: "reject", rejectReason: "Antibiotics" }],
        ["Reject: Rejected", "decide.rejected", { sheet: null }],
        ["No signal: Accepted offline", "decide.acceptedoffline"],
      ],
    },
    {
      module: "05. Test history",
      items: [
        ["A farmer’s tests: All", "history.wanjiru", { historyFilter: "All" }],
        ["A farmer’s tests: Lab only", "history.wanjiru", { historyFilter: "Lab" }],
        ["Spot a pattern: Esther Njeri", "history.esther"],
        ["No lab tests yet: Lucy Muthoni", "history.lucy"],
      ],
    },
    ...shared(false),
  ],
  officer: [
    signIn(true),
    {
      module: "06. Visit list",
      items: [
        ["Today’s visits: All farms", "visits.list", { visitFilter: "All" }],
        ["Today’s visits: Antibiotics", "visits.list", { visitFilter: "Antibiotics" }],
        ["On the map: Map", "visits.map"],
      ],
    },
    {
      module: "07. Farm visit",
      items: [
        ["Do the visit: Arrived", "visit.do", { checks: [F, F, F, F], photos: 0 }],
        ["Do the visit: In progress", "visit.do", { checks: [T, T, F, F], photos: 2 }],
        ["Do the visit: Ready", "visit.do", { checks: [T, T, T, T], photos: 2 }],
        ["No signal: Saved offline", "visit.saved", { photos: 2, visitDone: T }],
      ],
    },
    {
      module: "08. Follow-up (Mon 11 Jan)",
      items: [
        ["It worked: Better", "followup.better", { sheet: null }],
        ["No change yet: Same", "followup.same", { sheet: null }],
        ["No change yet: Plan visit", "followup.same", { sheet: "plan", planWhen: "2 weeks" }],
        ["No change yet: Planned", "followup.planned", { sheet: null, planWhen: "2 weeks" }],
      ],
    },
    ...shared(true),
  ],
};

export const TIPS = {
  grader: [
    "Follow the story: Sign in, Start route (Esther’s strip test), then Wanjiru at stop 8.",
    "Any PIN unlocks except 0000, which shows Wrong PIN.",
    "Type 126 in Litres to see the unusual-amount check.",
    "On Field tests, tap a row to mark it done; the alcohol test clears by itself and the analyser pairs over Bluetooth.",
    "Type 0712 345 678 when registering to see the duplicate check.",
  ],
  officer: [
    "Any PIN unlocks except 0000.",
    "Tick the four checks on Esther’s visit to finish it.",
    "Follow-ups are dated Mon 11 Jan: jump to them below.",
  ],
};

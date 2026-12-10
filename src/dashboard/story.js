// The three dashboard personas: who they are, where they start, their sample data, and the demo panel's jump list (Figma flow names).

export const PERSONAS = {
  clerk: {
    id: "clerk", name: "Grace N.", initials: "GN", label: "Collection centre clerk", where: "Njabini Centre",
    start: "signin.default", home: "dayview.overview", cool: false,
    nav: { Overview: "dayview.overview", Deliveries: "dayview.deliveries", Farmers: "farmers.list" },
  },
  payments: {
    id: "payments", name: "Faith W.", initials: "FW", label: "Payments officer", where: "Head office, Ol Kalou",
    start: "signin.invite", home: "payrun.calc", cool: false,
    nav: { "Pay rules": "rules.inforce", "Pay runs": "payrun.calc", Payments: "disb.channels" },
  },
  executive: {
    id: "executive", name: "Joseph M.", initials: "JM", label: "Cooperative chair", where: "All centres",
    start: "signin.method", home: "centres.overview", cool: true,
    nav: { Centres: "centres.overview", Reports: "pm.month", Quality: "trace.failed" },
  },
};

// Which screens each persona can open (sign-in is shared).
export const OWN = { clerk: /^(intake|dayview|farmers)\./, payments: /^(payrun|slips|disb|rules)\./, executive: /^(centres|pm|trace)\./ };

const common = { overlay: null, code: "", codeTries: 0, codeErr: false, login: "0722 418 307", pw: "", pwWrong: false, backup: "", saved: false, twoStep: "sms", noAccess: false, method: "sms", pw1: "", pw2: "" };

export function initialData(id) {
  if (id === "clerk") return {
    ...common,
    lookup: "Wanjiru", session: "Morning", litres: "63.0", testsVariant: "analyser", readings: { bf: "4.1", p: "3.2", snf: "8.6", w: "0.0" }, decision: "undecided", reason: "Antibiotic residue",
    dayVariant: "morning", dvTab: "all", dvSync: "waiting", dvSearch: "", keep: null, resolved: false, receiptAlert: null, printer: 0,
    frTab: "all", frSearch: "", frAlert: null, registered: false, reg: { name: "", id: "", phone: "", mpesa: "", kra: "", agree: false, payout: "M-Pesa" },
    exState: "options", exScope: "view", exFormat: "Excel (.xlsx)", exPersonal: false, fTab: "Overview", approved: false,
  };
  if (id === "payments") return {
    ...common, method: "app", login: "faith.w@maziwabora.coop",
    prCalc: "calculating", exTab: "all", excFixed: [], excLast: null, excCleared: false, prApproved: false,
    slSend: "sent", slTab: "all", slSearch: "", resend: null, resendAlert: false, slipTab: "Slip", smsLang: "English",
    dbState: "ready", tellFive: true,
    rulesLoading: false, v4Scheduled: false, v4Alert: false, nvStep: 0, nvDraft: false, nv: { base: "56.50", bandD: "−5.00" },
    sim: "ask", simQ: "What if we raised the base price to KSh 57 and cut band D to −KSh 6?",
  };
  return {
    ...common, method: "app",
    month: "nov", cLoading: false, cTab: "all", exported: null, exFmt: "pdf", exOff: [], rTab: "all", nTab: "all", visitsPlanned: false, visitsAlert: false, tellSms: true,
    pmTab: "centre", pmLoading: false, v4Tab: "all",
    tLoading: false, tTab: "all", tkTab: "all", tankHeld: false, heldAlert: false, h1: true, h2: true, h3: true,
  };
}

// Demo panel: jump to any Figma frame. [label, screen id, state patch]
const SIGNIN_CLERK = { module: "00. Sign in", items: [
  ["Sign in: Default", "signin.default", { pw: "", pwWrong: false }], ["Sign in: Wrong password", "signin.default", { pw: "", pwWrong: true }],
  ["Code: SMS", "signin.code", { code: "", codeErr: false, codeTries: 0 }], ["Code: Wrong code", "signin.code", { code: "482913", codeErr: true, codeTries: 1 }], ["Code: Locked", "signin.locked"],
] };
const SIGNIN_EXEC = { module: "00. Sign in", items: [
  ["Method: Choose", "signin.method", { method: "app", noAccess: false }], ["Code: App", "signin.codeapp", { code: "" }], ["Backup code: Enter", "signin.backup", { backup: "" }], ["Method: No access", "signin.method", { noAccess: true }],
] };
const SIGNIN_PAY = { module: "00. Sign in", items: [
  ["Invite: Check details", "signin.invite"], ["Password: Strong", "signin.password", { pw1: "Maziwa#2026pay", pw2: "Maziwa#2026pay" }], ["Password: Not matching", "signin.password", { pw1: "Maziwa#2026pay", pw2: "Maziwa#2026" }],
  ["Two-step: Choose method", "signin.twostep", { twoStep: "sms" }], ["Code: Confirm phone", "signin.confirm", { code: "" }], ["Backup codes: Not saved", "signin.codes", { saved: false }], ["Backup codes: Saved", "signin.codes", { saved: true }], ["Done: All set", "signin.done"],
  ["Two-step: App chosen", "signin.twostep", { twoStep: "app" }], ["App setup: Scan", "signin.appscan", { code: "" }], ["App setup: Code entered", "signin.appscan", { code: "731905" }],
  ["Invite: Expired", "signin.expired"], ["Invite: Requested", "signin.requested"],
] };

export const JUMPS = {
  clerk: [
    SIGNIN_CLERK,
    { module: "01. Intake", items: [
      ["Farmer and litres: Find farmer", "intake.find", { lookup: "Wanjiru" }], ["Farmer and litres: No match", "intake.find", { lookup: "M-9999" }], ["Farmer and litres: Litres entered", "intake.litres", { litres: "63.0" }],
      ["Quality tests: Analyser", "intake.tests", { testsVariant: "analyser" }], ["Quality tests: Failed test", "intake.tests", { testsVariant: "failed" }], ["Quality tests: Manual offline", "intake.tests", { testsVariant: "manual", readings: { bf: "", p: "", snf: "", w: "" } }],
      ["Decision: Undecided", "intake.decision", { decision: "undecided", testsVariant: "analyser" }], ["Decision: Rejecting", "intake.decision", { decision: "rejecting", testsVariant: "failed", reason: "Antibiotic residue" }],
      ["Decision: Accepted", "intake.decision", { decision: "accepted", testsVariant: "analyser" }], ["Decision: Rejected", "intake.decision", { decision: "rejected", testsVariant: "failed", reason: "Antibiotic residue" }],
    ] },
    { module: "02. Centre day view", items: [
      ["Day overview: Loading", "dayview.overview", { dayVariant: "loading" }], ["Day overview: Morning", "dayview.overview", { dayVariant: "morning" }], ["Day overview: Cooler too warm", "dayview.overview", { dayVariant: "cooler" }], ["Day overview: Offline", "dayview.overview", { dayVariant: "offline" }],
      ["Deliveries: All", "dayview.deliveries", { dvTab: "all", dvSync: "waiting", receiptAlert: null, resolved: false }], ["Deliveries: Rejected", "dayview.deliveries", { dvTab: "rejected" }], ["Deliveries: Not synced", "dayview.deliveries", { dvTab: "notsynced", dvSync: "waiting" }],
      ["Deliveries: Delivery detail", "dayview.deliveries", { dvTab: "rejected", overlay: "detail" }], ["Deliveries: Syncing", "dayview.deliveries", { dvTab: "notsynced", dvSync: "syncing" }], ["Deliveries: Sync failed", "dayview.deliveries", { dvTab: "notsynced", dvSync: "failed" }], ["Deliveries: Sync done", "dayview.deliveries", { dvTab: "notsynced", dvSync: "done", resolved: false }],
      ["Resolve a conflict: Choose", "dayview.deliveries", { dvTab: "notsynced", dvSync: "done", overlay: "conflict", keep: null }], ["Resolve a conflict: Chosen", "dayview.deliveries", { dvTab: "notsynced", dvSync: "done", overlay: "conflict", keep: "b" }], ["Resolve a conflict: Resolved", "dayview.deliveries", { dvTab: "notsynced", dvSync: "allsynced", resolved: true }],
      ["Print or send a receipt: Preview", "dayview.deliveries", { dvTab: "all", overlay: "receipt", printer: 0, receiptAlert: null }], ["Print or send a receipt: Printed", "dayview.deliveries", { dvTab: "all", dvSync: "allsynced", resolved: false, receiptAlert: "printed" }], ["Print or send a receipt: Sent by SMS", "dayview.deliveries", { dvTab: "all", dvSync: "allsynced", resolved: false, receiptAlert: "sent" }],
    ] },
    { module: "03. Farmer record", items: [
      ["Find a farmer: All", "farmers.list", { frTab: "all", frSearch: "", frAlert: null }], ["Find a farmer: Search", "farmers.list", { frTab: "all", frSearch: "Kamau" }], ["Find a farmer: No match", "farmers.list", { frTab: "all", frSearch: "M-9999" }],
      ["Register a farmer: Empty", "farmers.list", { overlay: "register", reg: { name: "", id: "", phone: "", mpesa: "", kra: "", agree: false, payout: "M-Pesa" } }],
      ["Register a farmer: Filled", "farmers.list", { overlay: "register", reg: { name: "Grace Wambui Njoroge", id: "31847265", phone: "0722 418 905", mpesa: "0722 418 905", kra: "A019283746Q", agree: true, payout: "M-Pesa" } }],
      ["Register a farmer: Error", "farmers.list", { overlay: "register", reg: { name: "Grace Wambui Njoroge", id: "31847265", phone: "0712 345 678", mpesa: "0712 345 678", kra: "", agree: true, payout: "M-Pesa" } }],
      ["Register a farmer: Saved", "farmers.list", { registered: true, frAlert: "saved" }],
      ["Export list: Options", "farmers.list", { overlay: "export", exState: "options", exScope: "view", exFormat: "Excel (.xlsx)", exPersonal: false }], ["Export list: Exporting", "farmers.list", { overlay: "export", exState: "exporting" }], ["Export list: Done", "farmers.list", { frAlert: "exported" }],
      ["Farmer record: Overview", "farmers.list", { overlay: "farmer", fTab: "Overview" }], ["Farmer record: Deliveries", "farmers.list", { overlay: "farmer", fTab: "Deliveries" }], ["Farmer record: Pay", "farmers.list", { overlay: "farmer", fTab: "Pay" }], ["Farmer record: Details", "farmers.list", { overlay: "farmer", fTab: "Details" }], ["Farmer record: Edit", "farmers.list", { overlay: "farmer", fTab: "Edit" }],
      ["Approve a field registration: Waiting", "farmers.list", { frTab: "waiting", approved: false, frSearch: "" }], ["Approve a field registration: Review", "farmers.list", { frTab: "waiting", approved: false, overlay: "approval" }], ["Approve a field registration: Approved", "farmers.list", { frTab: "waiting", approved: true, overlay: "approval" }],
    ] },
  ],
  payments: [
    SIGNIN_PAY,
    { module: "04. Pay run", items: [
      ["Calculate: Calculating", "payrun.calc", { prCalc: "calculating" }], ["Calculate: Draft", "payrun.calc", { prCalc: "draft" }],
      ["Check exceptions: All", "payrun.exceptions", { excFixed: [], excLast: null, excCleared: false, exTab: "all" }], ["Check exceptions: One resolved", "payrun.exceptions", { excFixed: ["Lucy Wairimu"], excLast: "Lucy Wairimu", excCleared: false, exTab: "all" }], ["Check exceptions: All cleared", "payrun.exceptions", { excCleared: true }],
      ["Approve: Confirm", "payrun.exceptions", { excCleared: true, overlay: "approve" }], ["Approve: Approved", "payrun.approved"],
    ] },
    { module: "05. Pay slips", items: [
      ["Send status: All", "slips.list", { slSend: "sent", slTab: "all", resend: null }], ["Send status: Sending", "slips.list", { slSend: "sending", slTab: "all", resend: null }], ["Send status: Loading", "slips.list", { slSend: "loading", slTab: "all" }],
      ["Pay slip: Slip", "slips.list", { slSend: "sent", overlay: "slip", slipTab: "Slip" }], ["Pay slip: SMS English", "slips.list", { slSend: "sent", overlay: "slip", slipTab: "SMS", smsLang: "English" }], ["Pay slip: SMS Kiswahili", "slips.list", { slSend: "sent", overlay: "slip", slipTab: "SMS", smsLang: "Kiswahili" }],
      ["Resend failed: Failed", "slips.list", { slSend: "sent", slTab: "failed", resend: null }], ["Resend failed: Confirm", "slips.list", { slSend: "sent", slTab: "failed", resend: null, overlay: "resend" }], ["Resend failed: Resending", "slips.list", { slSend: "sent", slTab: "failed", resend: "resending" }], ["Resend failed: Done", "slips.list", { slSend: "sent", slTab: "failed", resend: "done", resendAlert: true }],
    ] },
    { module: "06. Disbursement", items: [
      ["Pay by channel: Ready", "disb.channels", { dbState: "ready" }], ["Pay by channel: Sending", "disb.channels", { dbState: "sending" }], ["Pay by channel: Paid", "disb.channels", { dbState: "paid" }], ["Pay by channel: Loading", "disb.channels", { dbState: "loading" }],
      ["Held channel: Held", "disb.channels", { dbState: "held" }], ["Held channel: Retrying", "disb.channels", { dbState: "retrying" }], ["Held channel: Recovered", "disb.channels", { dbState: "recovered" }],
      ["Reconcile and close: Reconcile", "disb.channels", { dbState: "reconcile" }], ["Reconcile and close: Confirm", "disb.channels", { dbState: "reconcile", overlay: "close", tellFive: true }], ["Reconcile and close: Closed", "disb.channels", { dbState: "closed" }],
    ] },
    { module: "07. Pay rules", items: [
      ["Rules in force: In force", "rules.inforce", { v4Scheduled: false, rulesLoading: false }], ["Rules in force: Loading", "rules.inforce", { rulesLoading: true }],
      ["New version: Changes", "rules.inforce", { v4Scheduled: false, overlay: "newver", nvStep: 0, nvDraft: false }], ["New version: Impact", "rules.inforce", { v4Scheduled: false, overlay: "newver", nvStep: 1, nvDraft: false }], ["New version: Scheduled", "rules.inforce", { v4Scheduled: true, v4Alert: true }],
      ["Version history: History", "rules.inforce", { overlay: "history" }],
      ["Simulate with AI: Ask", "rules.inforce", { v4Scheduled: false, overlay: "simulate", sim: "ask" }], ["Simulate with AI: Working", "rules.inforce", { v4Scheduled: false, overlay: "simulate", sim: "working" }], ["Simulate with AI: Result", "rules.inforce", { v4Scheduled: false, overlay: "simulate", sim: "result" }], ["Simulate with AI: Draft", "rules.inforce", { v4Scheduled: false, overlay: "newver", nvStep: 0, nvDraft: true }],
    ] },
  ],
  executive: [
    SIGNIN_EXEC,
    { module: "08. Centres", items: [
      ["Month overview: Loading", "centres.overview", { month: "nov", cLoading: true }], ["Month overview: November", "centres.overview", { month: "nov", cTab: "all", exported: null }], ["Month overview: Needs attention", "centres.overview", { month: "nov", cTab: "attention" }], ["Month overview: December so far", "centres.overview", { month: "dec", cTab: "all" }],
      ["Ranking: November", "centres.ranking", { rTab: "all" }],
      ["Why a centre moved: Ndaragwa", "centres.ndaragwa", { visitsPlanned: false }], ["Why a centre moved: Plan visits", "centres.ndaragwa", { visitsPlanned: false, overlay: "visits" }], ["Why a centre moved: Visits planned", "centres.ndaragwa", { visitsPlanned: true, visitsAlert: true }],
      ["Export board report: Options", "centres.overview", { month: "nov", overlay: "export", exFmt: "pdf", exOff: [] }], ["Export board report: Exported", "centres.overview", { month: "nov", exported: "centres" }],
      ["Change month: Picker open", "centres.overview", { overlay: "picker" }], ["Change month: December so far", "centres.overview", { month: "dec" }],
    ] },
    { module: "09. Pay and margin", items: [
      ["Month view: Loading", "pm.month", { month: "nov", pmLoading: true }], ["Month view: November", "pm.month", { month: "nov", pmTab: "centre", exported: null }], ["By buyer: November", "pm.month", { month: "nov", pmTab: "buyer" }],
      ["What pay rules v4 change: November volumes", "pm.v4", { v4Tab: "all" }],
      ["Export report: Options", "pm.month", { month: "nov", overlay: "export", exFmt: "pdf", exOff: [] }], ["Export report: Exported", "pm.month", { month: "nov", exported: "pm" }],
      ["Change month: Picker open", "pm.month", { overlay: "picker" }], ["Change month: December so far", "pm.month", { month: "dec", pmTab: "centre" }],
    ] },
    { module: "10. Milk trace", items: [
      ["Failed tests: Loading", "trace.failed", { tLoading: true }], ["Failed tests: Last 30 days", "trace.failed", { tLoading: false, tankHeld: false }],
      ["Trace a batch: Tank B", "trace.tank", { tankHeld: false, tkTab: "all" }], ["Hold and notify: Confirm", "trace.tank", { tankHeld: false, overlay: "hold", h1: true, h2: true, h3: true }], ["Hold and notify: Held", "trace.tank", { tankHeld: true, heldAlert: true }],
    ] },
  ],
};

export const TIPS = {
  clerk: [
    "Any password of 6 or more characters signs in. A shorter one shows the wrong-password state.",
    "The SMS code 482913 is the wrong code from Figma; three wrong tries lock the account. Any other 6 digits verify.",
    "New delivery: search “Wanjiru”, enter litres, then click the antibiotic strip row to switch it between pass and fail.",
    "Deliveries: press Sync now, then Resolve on Samuel Kariuki’s row. Click Wanjiru Kamau’s row for the receipt, Joseph Kamau’s for a rejection.",
    "Farmers: try 0712 345 678 as a new farmer’s phone to see the duplicate error. Wanjiru Kamau opens the farmer drawer.",
  ],
  payments: [
    "Faith starts from her invite. Passwords need 10+ characters with a number and a symbol.",
    "On Check exceptions, each row’s button clears it. Use the jump list for “All cleared” to approve the run.",
    "Disbursement plays the whole story: send, Airtel Money holds, retry, reconcile and close.",
    "Pay rules: try Simulate a change, then Use as new version to see the draft it makes.",
  ],
  executive: [
    "Joseph signs in with an authenticator app: any 6 digits work. “Use a backup code” takes the format ABCD-1234.",
    "Change month switches between November and December so far.",
    "Ndaragwa is the story: See why it slipped, then Plan farm visits.",
    "Milk trace: open Tank B, then Hold and notify.",
  ],
};

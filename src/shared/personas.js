// The five people who use Maziwa Bora directly (product brief, Personas). Farmers get SMS only.
export const PERSONAS = [
  {
    product: "field", id: "grader", href: "/android/grader", initials: "DK",
    name: "Daniel Kariuki", role: "Mobile grader", where: "Route 2 · Magumu, from Njabini",
    goal: "Record litres and field tests at the farm gate, and reject bad milk before it mixes into the can.",
    modules: "Sign in · Route · Farm gate intake · Field tests · Accept or reject · Test history · Farmers · Alerts · Account",
    status: "ready",
  },
  {
    product: "field", id: "officer", href: "/android/officer", initials: "MK",
    name: "Mary Kibe", role: "Extension officer", where: "Njabini",
    goal: "Visit the farmers who lose the most pay, using their test history, and show that advice worked.",
    modules: "Visit list · Farm visit · Follow-up · Farmers · Alerts · Account",
    status: "ready",
  },
  {
    product: "dashboard", id: "clerk", href: "/dashboard/clerk", initials: "GN",
    name: "Grace N.", role: "Collection centre clerk", where: "Njabini centre, tablet",
    goal: "Record each delivery fast and settle disputes at the counter.",
    modules: "Sign in · Intake · Centre day view · Farmer record",
    status: "ready",
  },
  {
    product: "dashboard", id: "payments", href: "/dashboard/payments", initials: "FW",
    name: "Faith W.", role: "Payments officer", where: "Head office, Ol Kalou",
    goal: "Pay every farmer correctly and on time, with a reason for each shilling.",
    modules: "Sign in (invite) · Pay run · Pay slips · Disbursement · Pay rules",
    status: "ready",
  },
  {
    product: "dashboard", id: "executive", href: "/dashboard/executive", initials: "JM",
    name: "Joseph M.", role: "Cooperative chair", where: "Executive overview",
    goal: "See volume, quality and pay across all centres and spot problems early.",
    modules: "Sign in · Centres · Pay and margin · Milk trace",
    status: "ready",
  },
];

// Mock data for the frontend. Shapes match the types in ./types so a real API
// can replace this file without touching any component.
import type {
  Agent,
  Appointment,
  Integration,
  KnowledgeSource,
  Lead,
  PhoneNumber,
  TeamMember,
  Call,
  CallOutcome,
  Campaign,
  Direction,
  DailyVolume,
  LiveState,
  Sentiment,
  TranscriptLine,
} from "./types";

export const agents: Agent[] = [
  {
    id: "aria",
    name: "Aria",
    role: "Appointment booking",
    description:
      "Books, moves, and confirms appointments for clinics and service teams.",
    status: "live",
    voice: "Aria",
    language: "en-US",
    greeting:
      "Thanks for calling Northside Dental. This is Aria. Are you calling to book an appointment?",
    instructions:
      "Confirm the caller's name and date of birth before booking. Offer the next three open slots. Never quote prices; offer to connect the billing team instead.",
    tools: ["calendar", "sms", "transfer"],
    escalationNumber: "+1 555 0100",
    updatedAt: "2026-11-28T16:20:00Z",
    metrics: { calls30d: 4120, bookingRate: 46.3, containment: 81.2, avgHandleSec: 137 },
  },
  {
    id: "sage",
    name: "Sage",
    role: "Inbound support",
    description:
      "Answers account and order questions, and hands complex cases to a person with full context.",
    status: "live",
    voice: "Marcus",
    language: "en-US",
    greeting:
      "Hi, you've reached Halden Support. I'm Sage. What can I help you with today?",
    instructions:
      "Verify the account with the email on file. Resolve order status and password questions. Escalate refunds over $100 to a person.",
    tools: ["crm", "transfer", "email"],
    escalationNumber: "+1 555 0148",
    updatedAt: "2026-11-30T09:05:00Z",
    metrics: { calls30d: 5830, bookingRate: null, containment: 74.6, avgHandleSec: 182 },
  },
  {
    id: "scout",
    name: "Scout",
    role: "Lead qualification",
    description:
      "Qualifies website leads on budget, timing, and need, then routes the strongest to sales.",
    status: "live",
    voice: "Sofia",
    language: "en-GB",
    greeting:
      "Hello, this is Scout from Brightline. Thanks for requesting a demo. Do you have two minutes?",
    instructions:
      "Ask about team size, current tooling, and decision timeline. Book a sales call only when the lead has a timeline within two quarters.",
    tools: ["crm", "calendar"],
    escalationNumber: "+44 20 5550 0199",
    updatedAt: "2026-11-25T11:40:00Z",
    metrics: { calls30d: 1290, bookingRate: 29.8, containment: 58.1, avgHandleSec: 214 },
  },
  {
    id: "relay",
    name: "Relay",
    role: "Outbound follow-up",
    description:
      "Calls about overdue invoices and open quotes, then records a committed payment date.",
    status: "paused",
    voice: "Dev",
    language: "en-US",
    greeting:
      "Hi, this is Relay calling for Harbor Logistics about invoice 4471. Is now a good time?",
    instructions:
      "Keep calls under two minutes. Discuss amounts only with the account holder. Stop immediately if the contact asks not to be called.",
    tools: ["crm", "sms", "email"],
    escalationNumber: "+1 555 0172",
    updatedAt: "2026-11-27T13:10:00Z",
    metrics: { calls30d: 2640, bookingRate: 12.4, containment: 88.9, avgHandleSec: 96 },
  },
  {
    id: "bridge",
    name: "Bridge",
    role: "Inbound support",
    description: "Spanish-language support for the Iberia region. Still in draft.",
    status: "draft",
    voice: "Sofia",
    language: "es-ES",
    greeting:
      "Hola, gracias por llamar a Halden. Soy Bridge. ¿En qué puedo ayudarle?",
    instructions: "",
    tools: ["crm"],
    escalationNumber: "",
    updatedAt: "2026-12-01T18:45:00Z",
    metrics: { calls30d: 0, bookingRate: null, containment: 0, avgHandleSec: 0 },
  },
];

type CallSeed = [
  id: string,
  agentId: string,
  direction: Direction,
  contactName: string,
  contactPhone: string,
  startedAt: string,
  durationSec: number,
  outcome: CallOutcome,
  sentiment: Sentiment,
];

const callSeeds: CallSeed[] = [
  ["c_1048", "aria", "inbound", "Maya Okafor", "+1 555 0142", "2026-12-01T14:32:00Z", 164, "booked", "positive"],
  ["c_1047", "sage", "inbound", "Robert Lindqvist", "+1 555 0166", "2026-12-01T14:18:00Z", 236, "resolved", "neutral"],
  ["c_1046", "relay", "outbound", "Harbor Logistics AP", "+1 555 0172", "2026-12-01T13:55:00Z", 94, "voicemail", "neutral"],
  ["c_1045", "scout", "inbound", "Elena Ruiz", "+1 555 0118", "2026-12-01T13:40:00Z", 311, "qualified", "positive"],
  ["c_1044", "sage", "inbound", "Kwame Mensah", "+1 555 0129", "2026-12-01T13:12:00Z", 402, "escalated", "negative"],
  ["c_1043", "aria", "inbound", "Lucy Hart", "+1 555 0153", "2026-12-01T12:47:00Z", 121, "booked", "positive"],
  ["c_1042", "relay", "outbound", "Ngozi Adeyemi", "+1 555 0187", "2026-12-01T12:20:00Z", 141, "resolved", "positive"],
  ["c_1041", "scout", "outbound", "Jamal Brooks", "+1 555 0134", "2026-12-01T11:58:00Z", 0, "no_answer", "neutral"],
  ["c_1040", "aria", "inbound", "Tomas Berg", "+1 555 0109", "2026-12-01T11:30:00Z", 188, "booked", "positive"],
  ["c_1039", "sage", "inbound", "Hannah Lee", "+1 555 0196", "2026-11-30T17:05:00Z", 265, "resolved", "positive"],
  ["c_1038", "relay", "outbound", "Greenfield Dental", "+1 555 0148", "2026-11-30T16:40:00Z", 58, "voicemail", "neutral"],
  ["c_1037", "scout", "inbound", "Oliver Grant", "+44 7700 900142", "2026-11-30T15:22:00Z", 276, "qualified", "neutral"],
  ["c_1036", "aria", "outbound", "Priya Desai", "+1 555 0177", "2026-11-30T14:10:00Z", 0, "no_answer", "neutral"],
  ["c_1035", "sage", "inbound", "Carmen Ortiz", "+1 555 0121", "2026-11-30T11:48:00Z", 344, "escalated", "negative"],
];

const summaries: Record<CallOutcome, string> = {
  booked: "Booked an appointment and sent the confirmation by SMS.",
  resolved: "Confirmed the shipment status and delivery date. No follow-up needed.",
  escalated:
    "Refund request above the agent limit. Transferred to a team member with the order context.",
  qualified: "Confirmed team size and a Q1 timeline. Meeting request sent to sales.",
  voicemail: "Left a payment reminder with a callback number.",
  no_answer: "No answer. Scheduled a retry for the next business day.",
};

type ScriptLine = [speaker: TranscriptLine["speaker"], at60: number, text: string];

/** Script positions are on a 60-second scale and stretched to the call length. */
function buildScript(agentName: string, contactName: string, outcome: CallOutcome): ScriptLine[] {
  switch (outcome) {
    case "booked":
      return [
        ["agent", 0, `Thanks for calling. This is ${agentName}. How can I help?`],
        ["caller", 7, "Hi, I need a cleaning sometime this week."],
        ["agent", 14, "Happy to help. Can I have your name and date of birth?"],
        ["caller", 22, `It's ${contactName}. March 3, 1988.`],
        ["agent", 34, "Thanks. I have Thursday at 10:30 or Friday at 2:15."],
        ["caller", 42, "Thursday at 10:30 works."],
        ["agent", 50, "You're booked. I've sent the details to your phone."],
        ["caller", 57, "Perfect, thank you."],
      ];
    case "resolved":
      return [
        ["agent", 0, `Thanks for calling. This is ${agentName}. How can I help?`],
        ["caller", 8, "My order from last week still hasn't arrived."],
        ["agent", 16, "I can see it shipped Monday. It's out for delivery today."],
        ["caller", 30, "Oh good. Thanks."],
        ["agent", 40, "Is there anything else I can check for you?"],
        ["caller", 50, "No, that's all."],
      ];
    case "escalated":
      return [
        ["agent", 0, `Thanks for calling. This is ${agentName}. How can I help?`],
        ["caller", 7, "I want a refund for the chair. It arrived cracked."],
        ["agent", 16, "I'm sorry about that. Refunds over $100 need a team member, so I'm connecting you now."],
        ["caller", 36, "Fine, go ahead."],
        ["agent", 46, "I've shared your order and photos, so you won't need to repeat yourself."],
      ];
    case "qualified":
      return [
        ["agent", 0, `Hello, this is ${agentName}. Thanks for requesting a demo. Do you have two minutes?`],
        ["caller", 9, "Sure. We're looking at a reporting tool for about forty people."],
        ["agent", 20, "That's a helpful size. What's your timeline to decide?"],
        ["caller", 31, "We'd like to be live by the end of Q1."],
        ["agent", 42, "Great fit. I'll book a call with an account executive."],
        ["caller", 52, "Sounds good."],
      ];
    case "voicemail":
      return [
        ["agent", 0, `Hi, this is ${agentName} calling about your invoice. Please call us back when you can.`],
      ];
    case "no_answer":
      return [];
  }
}

function buildTranscript(
  agentName: string,
  contactName: string,
  outcome: CallOutcome,
  durationSec: number,
): TranscriptLine[] {
  return buildScript(agentName, contactName, outcome).map(([speaker, at60, text]) => ({
    speaker,
    at: Math.round((at60 * durationSec) / 60),
    text,
  }));
}

const agentNameById = Object.fromEntries(agents.map((a) => [a.id, a.name]));

export const calls: Call[] = callSeeds
  .map(
    ([id, agentId, direction, contactName, contactPhone, startedAt, durationSec, outcome, sentiment]) => {
      const agentName = agentNameById[agentId] ?? "Agent";
      return {
        id,
        agentId,
        agentName,
        direction,
        contactName,
        contactPhone,
        startedAt,
        durationSec,
        outcome,
        sentiment,
        summary: summaries[outcome],
        transcript: buildTranscript(agentName, contactName, outcome, durationSec),
      };
    },
  )
  .sort((a, b) => b.startedAt.localeCompare(a.startedAt));

export const campaigns: Campaign[] = [
  {
    id: "camp_demo_follow",
    name: "Demo no-shows follow-up",
    agentId: "scout",
    agentName: "Scout",
    status: "running",
    contactsTotal: 380,
    contactsReached: 301,
    booked: 61,
    startedAt: "2026-11-28T09:00:00Z",
  },
  {
    id: "camp_q4_renewals",
    name: "Q4 renewal reminders",
    agentId: "relay",
    agentName: "Relay",
    status: "paused",
    contactsTotal: 1200,
    contactsReached: 712,
    booked: 84,
    startedAt: "2026-11-18T09:00:00Z",
  },
  {
    id: "camp_dental_recall",
    name: "Six-month dental recall",
    agentId: "aria",
    agentName: "Aria",
    status: "scheduled",
    contactsTotal: 2400,
    contactsReached: 0,
    booked: 0,
    startedAt: "2026-12-07T09:00:00Z",
  },
  {
    id: "camp_winback",
    name: "Lapsed customer win-back",
    agentId: "relay",
    agentName: "Relay",
    status: "completed",
    contactsTotal: 640,
    contactsReached: 588,
    booked: 97,
    startedAt: "2026-11-03T09:00:00Z",
  },
];

export interface LiveSeed {
  id: string;
  agentId: string;
  agentName: string;
  direction: Direction;
  contactName: string;
  contactPhone: string;
  startedAgoSec: number;
  state: LiveState;
  transcript: TranscriptLine[];
}

export const liveSeeds: LiveSeed[] = [
  {
    id: "live_2201",
    agentId: "aria",
    agentName: "Aria",
    direction: "inbound",
    contactName: "Daniel Reyes",
    contactPhone: "+1 555 0191",
    startedAgoSec: 214,
    state: "caller_speaking",
    transcript: [
      { speaker: "agent", at: 0, text: "Thanks for calling. This is Aria. How can I help?" },
      { speaker: "caller", at: 6, text: "Can I move my appointment to next week?" },
      { speaker: "agent", at: 12, text: "Of course. What day works better for you?" },
      { speaker: "caller", at: 19, text: "Tuesday morning if possible." },
    ],
  },
  {
    id: "live_2202",
    agentId: "sage",
    agentName: "Sage",
    direction: "inbound",
    contactName: "Priya Nair",
    contactPhone: "+1 555 0107",
    startedAgoSec: 58,
    state: "agent_speaking",
    transcript: [
      { speaker: "agent", at: 0, text: "Hi, you've reached Halden Support. I'm Sage. What can I help you with today?" },
      { speaker: "caller", at: 7, text: "My card was charged twice this morning." },
      { speaker: "agent", at: 15, text: "I'm sorry about that. I can see both charges. Let me check the refund timing." },
    ],
  },
  {
    id: "live_2203",
    agentId: "scout",
    agentName: "Scout",
    direction: "inbound",
    contactName: "Tom Whitfield",
    contactPhone: "+44 7700 900210",
    startedAgoSec: 402,
    state: "processing",
    transcript: [
      { speaker: "agent", at: 0, text: "Hello, this is Scout from Brightline. Do you have two minutes?" },
      { speaker: "caller", at: 6, text: "Yes, I'm comparing a few vendors this month." },
      { speaker: "agent", at: 14, text: "Helpful. How many people would use it?" },
      { speaker: "caller", at: 22, text: "About twenty, across two offices." },
    ],
  },
];

/** Daily volume for the last 30 days, ending on 1 December 2026. */
export const volumeSeries: DailyVolume[] = Array.from({ length: 30 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 10, 2 + i)).toISOString().slice(0, 10);
  const inbound = Math.round(340 + 120 * Math.sin(i * 0.7) + i * 6);
  const outbound = Math.round(150 + 70 * Math.cos(i * 0.55));
  const booked = Math.round(inbound * (0.33 + 0.05 * Math.sin(i * 0.9)));
  return { date, inbound, outbound, booked };
});

export const leads: Lead[] = [
  { id: "ld_301", name: "Elena Ruiz", company: "Northwind Analytics", phone: "+1 555 0118", email: "elena@northwind.io", source: "Inbound call", stage: "meeting", score: 92, signals: { budget: true, authority: true, need: true, timeline: true }, agentName: "Scout", lastCallId: "c_1045", lastContactAt: "2026-12-01T13:40:00Z", note: "40 seats, wants to be live by end of Q1. AE call booked Thursday.", value: 24000 },
  { id: "ld_302", name: "Oliver Grant", company: "Grant & Hale", phone: "+44 7700 900142", email: "oliver@granthale.co.uk", source: "Website form", stage: "qualified", score: 78, signals: { budget: true, authority: false, need: true, timeline: true }, agentName: "Scout", lastCallId: "c_1037", lastContactAt: "2026-11-30T15:22:00Z", note: "Needs sign-off from the finance director. Send pricing deck.", value: 12500 },
  { id: "ld_303", name: "Tom Whitfield", company: "Whitfield Logistics", phone: "+44 7700 900210", email: "tom@whitfield.co.uk", source: "Inbound call", stage: "contacted", score: 64, signals: { budget: false, authority: true, need: true, timeline: true }, agentName: "Scout", lastContactAt: "2026-12-02T09:12:00Z", note: "Comparing three vendors this month. 20 users across two offices.", value: 9800 },
  { id: "ld_304", name: "Jamal Brooks", company: "Brooks Fitness", phone: "+1 555 0134", email: "jamal@brooksfit.com", source: "Campaign", stage: "new", score: 31, signals: { budget: false, authority: true, need: false, timeline: false }, agentName: "Scout", lastCallId: "c_1041", lastContactAt: "2026-12-01T11:58:00Z", note: "No answer on first attempt. Retry scheduled.", value: 4200 },
  { id: "ld_305", name: "Sara Lindholm", company: "Fjord Health", phone: "+46 70 555 0182", email: "sara@fjordhealth.se", source: "Referral", stage: "won", score: 95, signals: { budget: true, authority: true, need: true, timeline: true }, agentName: "Scout", lastContactAt: "2026-11-26T10:05:00Z", note: "Signed annual plan for three clinics.", value: 36000 },
  { id: "ld_306", name: "Marcus Bell", company: "Bell Roofing", phone: "+1 555 0161", email: "marcus@bellroofing.com", source: "Website form", stage: "qualified", score: 71, signals: { budget: true, authority: true, need: true, timeline: false }, agentName: "Scout", lastContactAt: "2026-11-29T16:30:00Z", note: "Wants after-hours answering for storm season. Timeline unclear.", value: 7600 },
  { id: "ld_307", name: "Aiko Tanaka", company: "Sakura Dental Group", phone: "+1 555 0193", email: "aiko@sakuradental.com", source: "Campaign", stage: "meeting", score: 86, signals: { budget: true, authority: true, need: true, timeline: true }, agentName: "Aria", lastContactAt: "2026-12-01T17:15:00Z", note: "Five locations. Demo with operations lead on Friday.", value: 31000 },
  { id: "ld_308", name: "Ben Carter", company: "Carter Auto", phone: "+1 555 0115", email: "ben@carterauto.com", source: "Inbound call", stage: "lost", score: 22, signals: { budget: false, authority: false, need: true, timeline: false }, agentName: "Scout", lastContactAt: "2026-11-21T12:40:00Z", note: "Chose an in-house receptionist for now. Revisit in Q3.", value: 5000 },
  { id: "ld_309", name: "Nadia Haddad", company: "Cedar Legal", phone: "+1 555 0126", email: "nadia@cedarlegal.com", source: "Website form", stage: "contacted", score: 58, signals: { budget: true, authority: false, need: true, timeline: false }, agentName: "Scout", lastContactAt: "2026-12-02T08:40:00Z", note: "Intake calls for a 12-person firm. Asked for a security review.", value: 8800 },
  { id: "ld_310", name: "Leo Martins", company: "Martins Property", phone: "+1 555 0139", email: "leo@martinsprop.com", source: "Referral", stage: "new", score: 45, signals: { budget: false, authority: true, need: true, timeline: false }, agentName: "Scout", lastContactAt: "2026-12-02T10:02:00Z", note: "Referred by Fjord Health. First call queued.", value: 6400 },
];

const appt = (
  id: string,
  contactName: string,
  contactPhone: string,
  service: string,
  startsAt: string,
  durationMin: number,
  status: Appointment["status"],
  bookedBy: string,
  calendar: string,
  callId?: string,
): Appointment => ({ id, contactName, contactPhone, service, startsAt, durationMin, status, bookedBy, calendar, callId });

export const appointments: Appointment[] = [
  appt("ap_901", "Maya Okafor", "+1 555 0142", "Cleaning", "2026-12-03T10:30:00Z", 45, "confirmed", "Aria", "Dr. Patel", "c_1048"),
  appt("ap_902", "Lucy Hart", "+1 555 0153", "Check-up", "2026-12-02T15:00:00Z", 30, "confirmed", "Aria", "Dr. Patel", "c_1043"),
  appt("ap_903", "Tomas Berg", "+1 555 0109", "Whitening consult", "2026-12-04T09:00:00Z", 30, "pending", "Aria", "Dr. Kim", "c_1040"),
  appt("ap_904", "Daniel Reyes", "+1 555 0191", "Filling", "2026-12-08T11:00:00Z", 60, "rescheduled", "Aria", "Dr. Kim"),
  appt("ap_905", "Elena Ruiz", "+1 555 0118", "Sales call: Brightline", "2026-12-03T16:00:00Z", 30, "confirmed", "Scout", "Account executives", "c_1045"),
  appt("ap_906", "Aiko Tanaka", "+1 555 0193", "Product demo", "2026-12-04T14:00:00Z", 45, "confirmed", "Aria", "Account executives"),
  appt("ap_907", "Hannah Lee", "+1 555 0196", "Check-up", "2026-12-02T09:30:00Z", 30, "confirmed", "Aria", "Dr. Patel"),
  appt("ap_908", "Priya Desai", "+1 555 0177", "Cleaning", "2026-12-05T13:00:00Z", 45, "cancelled", "Aria", "Dr. Kim"),
  appt("ap_909", "Robert Lindqvist", "+1 555 0166", "Return pickup", "2026-12-02T12:00:00Z", 15, "confirmed", "Sage", "Logistics"),
  appt("ap_910", "Grace Mendes", "+1 555 0110", "Cleaning", "2026-12-03T13:30:00Z", 45, "pending", "Aria", "Dr. Patel"),
  appt("ap_911", "Oliver Grant", "+44 7700 900142", "Pricing review", "2026-12-05T10:00:00Z", 30, "pending", "Scout", "Account executives", "c_1037"),
  appt("ap_912", "Chen Wei", "+1 555 0183", "Crown fitting", "2026-12-04T11:30:00Z", 60, "confirmed", "Aria", "Dr. Kim"),
  appt("ap_913", "Fatima Zahra", "+1 555 0154", "Check-up", "2026-12-06T10:00:00Z", 30, "confirmed", "Aria", "Dr. Patel"),
].sort((a, b) => a.startsAt.localeCompare(b.startsAt));

export const knowledgeSources: KnowledgeSource[] = [
  { id: "kb_1", name: "Northside Dental services and pricing.pdf", kind: "document", status: "synced", chunks: 214, agents: ["Aria"], updatedAt: "2026-11-28T10:12:00Z", sizeLabel: "2.4 MB" },
  { id: "kb_2", name: "help.halden.com", kind: "website", status: "synced", chunks: 1382, agents: ["Sage", "Bridge"], updatedAt: "2026-12-02T06:00:00Z", sizeLabel: "312 pages" },
  { id: "kb_3", name: "Refund and returns policy", kind: "text", status: "synced", chunks: 18, agents: ["Sage"], updatedAt: "2026-11-30T09:02:00Z", sizeLabel: "4 KB" },
  { id: "kb_4", name: "Brightline product FAQ", kind: "faq", status: "syncing", chunks: 96, agents: ["Scout"], updatedAt: "2026-12-02T10:41:00Z", sizeLabel: "48 Q&A" },
  { id: "kb_5", name: "Harbor Logistics payment terms.docx", kind: "document", status: "synced", chunks: 22, agents: ["Relay"], updatedAt: "2026-11-27T13:00:00Z", sizeLabel: "180 KB" },
  { id: "kb_6", name: "brightline.io/pricing", kind: "website", status: "failed", chunks: 0, agents: ["Scout"], updatedAt: "2026-12-01T22:15:00Z", sizeLabel: "1 page" },
  { id: "kb_7", name: "Preguntas frecuentes (ES)", kind: "faq", status: "synced", chunks: 64, agents: ["Bridge"], updatedAt: "2026-12-01T18:30:00Z", sizeLabel: "32 Q&A" },
];

export const integrations: Integration[] = [
  { id: "twilio", name: "Twilio", category: "Telephony", description: "Bring your own numbers and SIP trunks for inbound and outbound calls.", connected: true, mark: "Tw", detail: "4 numbers" },
  { id: "vonage", name: "Vonage", category: "Telephony", description: "Route calls through Vonage Voice API numbers.", connected: false, mark: "Vo" },
  { id: "hubspot", name: "HubSpot", category: "CRM", description: "Look up contacts, log calls, and update deal stages after every call.", connected: true, mark: "Hs", detail: "Synced 4 min ago" },
  { id: "salesforce", name: "Salesforce", category: "CRM", description: "Create leads and log activities against accounts and opportunities.", connected: false, mark: "Sf" },
  { id: "pipedrive", name: "Pipedrive", category: "CRM", description: "Push qualified leads into a pipeline with notes from the call.", connected: false, mark: "Pd" },
  { id: "gcal", name: "Google Calendar", category: "Calendar", description: "Read availability and book events on shared team calendars.", connected: true, mark: "Gc", detail: "3 calendars" },
  { id: "outlook", name: "Microsoft Outlook", category: "Calendar", description: "Book into Outlook and Microsoft 365 calendars.", connected: false, mark: "Ol" },
  { id: "calendly", name: "Calendly", category: "Calendar", description: "Offer slots from Calendly event types during the call.", connected: true, mark: "Cl", detail: "2 event types" },
  { id: "slack", name: "Slack", category: "Messaging", description: "Post escalations and hot leads to a channel in real time.", connected: true, mark: "Sl", detail: "#voice-alerts" },
  { id: "whatsapp", name: "WhatsApp", category: "Messaging", description: "Send booking confirmations and reminders on WhatsApp.", connected: false, mark: "Wa" },
  { id: "zapier", name: "Zapier", category: "Automation", description: "Trigger thousands of apps when a call ends or a lead qualifies.", connected: false, mark: "Zp" },
  { id: "webhooks", name: "Webhooks", category: "Automation", description: "Receive signed JSON events for calls, bookings, and leads.", connected: true, mark: "{}", detail: "2 endpoints" },
];

export const phoneNumbers: PhoneNumber[] = [
  { number: "+1 (555) 010-0200", label: "Northside Dental main line", agentName: "Aria", provider: "Twilio", callsToday: 142 },
  { number: "+1 (555) 010-0300", label: "Halden support", agentName: "Sage", provider: "Twilio", callsToday: 208 },
  { number: "+44 20 5550 0400", label: "Brightline UK sales", agentName: "Scout", provider: "Twilio", callsToday: 37 },
  { number: "+1 (555) 010-0500", label: "Harbor outbound caller ID", agentName: "Relay", provider: "Twilio", callsToday: 0 },
];

export const teamMembers: TeamMember[] = [
  { name: "Ayesha Khan", email: "ayesha@northside.health", role: "Owner", lastActive: "2026-12-02T10:44:00Z" },
  { name: "James Porter", email: "james@northside.health", role: "Admin", lastActive: "2026-12-02T09:20:00Z" },
  { name: "Lina Moreau", email: "lina@northside.health", role: "Supervisor", lastActive: "2026-12-01T18:02:00Z" },
  { name: "Omar Siddiqui", email: "omar@northside.health", role: "Viewer", lastActive: "2026-11-29T14:31:00Z" },
];

/** Call counts by weekday (Mon to Sun) and hour (0 to 23 UTC). */
export const heatmapSeries: number[][] = Array.from({ length: 7 }, (_, d) =>
  Array.from({ length: 24 }, (_, h) => {
    const business = h >= 8 && h <= 19 ? 1 : 0.18;
    const peak = Math.exp(-((h - 11) ** 2) / 10) + 0.8 * Math.exp(-((h - 16) ** 2) / 8);
    const weekend = d >= 5 ? 0.45 : 1;
    return Math.round((12 + 70 * peak) * business * weekend + ((d * 7 + h * 3) % 5));
  }),
);

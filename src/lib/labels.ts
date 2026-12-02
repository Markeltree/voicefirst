import type {
  AppointmentStatus,
  KnowledgeKind,
  KnowledgeStatus,
  LeadStage,
  AgentRole,
  AgentStatus,
  AgentTool,
  CallOutcome,
  CampaignStatus,
  Direction,
  LiveState,
  Sentiment,
  Tone,
} from "./types";

type Meta = { label: string; tone: Tone };

export const agentStatusMeta: Record<AgentStatus, Meta> = {
  live: { label: "Live", tone: "success" },
  paused: { label: "Paused", tone: "on-air" },
  draft: { label: "Draft", tone: "muted" },
};

export const campaignStatusMeta: Record<CampaignStatus, Meta> = {
  running: { label: "Running", tone: "success" },
  scheduled: { label: "Scheduled", tone: "voice" },
  paused: { label: "Paused", tone: "on-air" },
  completed: { label: "Completed", tone: "muted" },
};

export const outcomeMeta: Record<CallOutcome, Meta> = {
  booked: { label: "Booked", tone: "success" },
  qualified: { label: "Qualified", tone: "voice" },
  resolved: { label: "Resolved", tone: "muted" },
  escalated: { label: "Escalated", tone: "on-air" },
  no_answer: { label: "No answer", tone: "muted" },
  voicemail: { label: "Voicemail", tone: "muted" },
};

export const sentimentMeta: Record<Sentiment, Meta> = {
  positive: { label: "Positive", tone: "success" },
  neutral: { label: "Neutral", tone: "muted" },
  negative: { label: "Negative", tone: "danger" },
};

export const liveStateMeta: Record<LiveState, Meta> = {
  agent_speaking: { label: "Agent speaking", tone: "voice" },
  caller_speaking: { label: "Caller speaking", tone: "on-air" },
  processing: { label: "Processing", tone: "muted" },
};

export const directionLabel: Record<Direction, string> = {
  inbound: "Inbound",
  outbound: "Outbound",
};

export const toolMeta: Record<AgentTool, { label: string; hint: string }> = {
  calendar: {
    label: "Calendar booking",
    hint: "Read open slots and book, move, or cancel appointments.",
  },
  crm: {
    label: "CRM lookup",
    hint: "Find the caller's record and add notes after the call.",
  },
  sms: {
    label: "SMS confirmation",
    hint: "Text the caller the details of a booking or the next step.",
  },
  transfer: {
    label: "Transfer to a person",
    hint: "Hand the call to the escalation number with a summary.",
  },
  email: {
    label: "Email follow-up",
    hint: "Send a recap email to the caller when the call ends.",
  },
};

export const agentRoles: AgentRole[] = [
  "Appointment booking",
  "Inbound support",
  "Lead qualification",
  "Outbound follow-up",
];

export const voiceOptions = [
  { value: "Aria", label: "Aria, warm and clear" },
  { value: "Marcus", label: "Marcus, calm and low" },
  { value: "Sofia", label: "Sofia, bright and quick" },
  { value: "Dev", label: "Dev, neutral and formal" },
];

export const languageOptions = [
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "es-ES", label: "Spanish (Spain)" },
];

export const leadStageMeta: Record<LeadStage, Meta> = {
  new: { label: "New", tone: "muted" },
  contacted: { label: "Contacted", tone: "on-air" },
  qualified: { label: "Qualified", tone: "voice" },
  meeting: { label: "Meeting booked", tone: "success" },
  won: { label: "Won", tone: "success" },
  lost: { label: "Lost", tone: "danger" },
};

export const leadStages: LeadStage[] = ["new", "contacted", "qualified", "meeting", "won", "lost"];

export const appointmentStatusMeta: Record<AppointmentStatus, Meta> = {
  confirmed: { label: "Confirmed", tone: "success" },
  pending: { label: "Awaiting reply", tone: "on-air" },
  rescheduled: { label: "Rescheduled", tone: "voice" },
  cancelled: { label: "Cancelled", tone: "danger" },
};

export const knowledgeStatusMeta: Record<KnowledgeStatus, Meta> = {
  synced: { label: "Synced", tone: "success" },
  syncing: { label: "Syncing", tone: "on-air" },
  failed: { label: "Failed", tone: "danger" },
};

export const knowledgeKindLabel: Record<KnowledgeKind, string> = {
  document: "Document",
  website: "Website",
  faq: "FAQ",
  text: "Text snippet",
};

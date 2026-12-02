export type Tone = "success" | "voice" | "on-air" | "danger" | "muted";

export type AgentStatus = "live" | "paused" | "draft";
export type AgentRole =
  | "Appointment booking"
  | "Inbound support"
  | "Lead qualification"
  | "Outbound follow-up";
export type AgentTool = "calendar" | "crm" | "sms" | "transfer" | "email";

export type Direction = "inbound" | "outbound";
export type CallOutcome =
  | "booked"
  | "qualified"
  | "resolved"
  | "escalated"
  | "no_answer"
  | "voicemail";
export type Sentiment = "positive" | "neutral" | "negative";
export type CampaignStatus = "running" | "scheduled" | "paused" | "completed";
export type LiveState = "agent_speaking" | "caller_speaking" | "processing";
export type RangeKey = "7d" | "30d";

export interface AgentMetrics {
  calls30d: number;
  /** Share of inbound calls that ended in a booking. Null when the agent cannot book. */
  bookingRate: number | null;
  /** Share of calls resolved without a human. */
  containment: number;
  avgHandleSec: number;
}

export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  description: string;
  status: AgentStatus;
  voice: string;
  language: string;
  greeting: string;
  instructions: string;
  tools: AgentTool[];
  escalationNumber: string;
  updatedAt: string;
  metrics: AgentMetrics;
}

export interface TranscriptLine {
  speaker: "agent" | "caller";
  /** Seconds from the start of the call. */
  at: number;
  text: string;
}

export interface Call {
  id: string;
  agentId: string;
  agentName: string;
  direction: Direction;
  contactName: string;
  contactPhone: string;
  startedAt: string;
  durationSec: number;
  outcome: CallOutcome;
  sentiment: Sentiment;
  summary: string;
  transcript: TranscriptLine[];
}

/** Call data needed for lists. Transcripts stay on the server until a call is opened. */
export type CallListItem = Omit<Call, "summary" | "transcript">;

export interface LiveCall {
  id: string;
  agentId: string;
  agentName: string;
  direction: Direction;
  contactName: string;
  contactPhone: string;
  startedAt: string;
  state: LiveState;
  transcript: TranscriptLine[];
}

export interface Campaign {
  id: string;
  name: string;
  agentId: string;
  agentName: string;
  status: CampaignStatus;
  contactsTotal: number;
  contactsReached: number;
  booked: number;
  startedAt: string;
}

export interface DailyVolume {
  date: string;
  inbound: number;
  outbound: number;
  booked: number;
}

export interface KpiMetric {
  label: string;
  value: string;
  change: string;
  direction: "up" | "down";
  /** Whether this direction is good for the business. Controls color. */
  good: boolean;
}

export interface OutcomeShare {
  outcome: CallOutcome;
  count: number;
  share: number;
}

export interface Overview {
  range: RangeKey;
  kpis: KpiMetric[];
  volume: DailyVolume[];
  outcomes: OutcomeShare[];
}

export type LeadStage = "new" | "contacted" | "qualified" | "meeting" | "won" | "lost";
export type LeadSource = "Website form" | "Inbound call" | "Campaign" | "Referral";

export interface Lead {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  source: LeadSource;
  stage: LeadStage;
  /** 0 to 100, set by the qualifying agent. */
  score: number;
  /** Budget, authority, need, timeline: what the agent confirmed on the call. */
  signals: { budget: boolean; authority: boolean; need: boolean; timeline: boolean };
  agentName: string;
  lastCallId?: string;
  lastContactAt: string;
  note: string;
  value: number;
}

export type AppointmentStatus = "confirmed" | "pending" | "rescheduled" | "cancelled";

export interface Appointment {
  id: string;
  contactName: string;
  contactPhone: string;
  service: string;
  startsAt: string;
  durationMin: number;
  status: AppointmentStatus;
  bookedBy: string;
  callId?: string;
  calendar: string;
}

export type KnowledgeKind = "document" | "website" | "faq" | "text";
export type KnowledgeStatus = "synced" | "syncing" | "failed";

export interface KnowledgeSource {
  id: string;
  name: string;
  kind: KnowledgeKind;
  status: KnowledgeStatus;
  chunks: number;
  agents: string[];
  updatedAt: string;
  sizeLabel: string;
}

export type IntegrationCategory = "Telephony" | "CRM" | "Calendar" | "Messaging" | "Automation";

export interface Integration {
  id: string;
  name: string;
  category: IntegrationCategory;
  description: string;
  connected: boolean;
  /** Two-letter monogram used as the logo tile. */
  mark: string;
  detail?: string;
}

export interface PhoneNumber {
  number: string;
  label: string;
  agentName: string;
  provider: string;
  callsToday: number;
}

export interface TeamMember {
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Supervisor" | "Viewer";
  lastActive: string;
}

export interface AgentLeaderRow {
  agentId: string;
  name: string;
  role: AgentRole;
  calls: number;
  containment: number;
  csat: number;
  avgHandleSec: number;
}

export interface IntentShare {
  intent: string;
  count: number;
}

export interface Analytics {
  kpis: KpiMetric[];
  /** 7 rows (Mon to Sun) of 24 hourly call counts. */
  heatmap: number[][];
  sentiment: { date: string; positive: number; neutral: number; negative: number }[];
  intents: IntentShare[];
  leaderboard: AgentLeaderRow[];
  latency: { label: string; ms: number }[];
}

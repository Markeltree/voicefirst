// Data-access layer. Pages and components read data only through these
// functions. To connect a real backend, replace the bodies with fetch calls
// (and add auth headers); the signatures can stay the same.
import { connection } from "next/server";
import { formatDuration, formatNumber, formatPercent } from "./format";
import {
  agents,
  appointments,
  calls,
  campaigns,
  heatmapSeries,
  integrations,
  knowledgeSources,
  leads,
  liveSeeds,
  phoneNumbers,
  teamMembers,
  volumeSeries,
} from "./mock-data";
import type {
  Agent,
  Analytics,
  Appointment,
  Integration,
  KnowledgeSource,
  Lead,
  PhoneNumber,
  TeamMember,
  Call,
  CallListItem,
  Campaign,
  LiveCall,
  Overview,
  RangeKey,
} from "./types";

function toListItem({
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
}: Call): CallListItem {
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
  };
}

export async function getAgents(): Promise<Agent[]> {
  return agents;
}

export async function getAgent(id: string): Promise<Agent | undefined> {
  return agents.find((agent) => agent.id === id);
}

export async function getCalls(): Promise<CallListItem[]> {
  return calls.map(toListItem);
}

export async function getCall(id: string): Promise<Call | undefined> {
  return calls.find((call) => call.id === id);
}

/** Live calls get their start time from the current clock on every request. */
export async function getLiveCalls(): Promise<LiveCall[]> {
  // Opts this read into request-time rendering so it is never prerendered stale.
  await connection();
  const now = Date.now();
  return liveSeeds.map(({ startedAgoSec, ...call }) => ({
    ...call,
    startedAt: new Date(now - startedAgoSec * 1000).toISOString(),
  }));
}

export async function getCampaigns(): Promise<Campaign[]> {
  return campaigns;
}

const OUTCOME_SHARE_OF_TOTAL = {
  qualified: 0.1,
  resolved: 0.4,
  escalated: 0.05,
  no_answer: 0.12,
} as const;

export async function getOverview(range: RangeKey): Promise<Overview> {
  const days = range === "7d" ? 7 : 30;
  const volume = volumeSeries.slice(-days);

  const inbound = volume.reduce((sum, day) => sum + day.inbound, 0);
  const outbound = volume.reduce((sum, day) => sum + day.outbound, 0);
  const booked = volume.reduce((sum, day) => sum + day.booked, 0);
  const total = inbound + outbound;
  const bookingRate = inbound ? (booked / inbound) * 100 : 0;

  const bookedShare = total ? booked / total : 0;
  const voicemailShare = Math.max(
    0,
    1 -
      bookedShare -
      Object.values(OUTCOME_SHARE_OF_TOTAL).reduce((sum, share) => sum + share, 0),
  );

  const shares: Array<[Overview["outcomes"][number]["outcome"], number]> = [
    ["booked", bookedShare],
    ["qualified", OUTCOME_SHARE_OF_TOTAL.qualified],
    ["resolved", OUTCOME_SHARE_OF_TOTAL.resolved],
    ["escalated", OUTCOME_SHARE_OF_TOTAL.escalated],
    ["no_answer", OUTCOME_SHARE_OF_TOTAL.no_answer],
    ["voicemail", voicemailShare],
  ];

  return {
    range,
    kpis: [
      {
        label: "Calls handled",
        value: formatNumber(total),
        change: "+8.2%",
        direction: "up",
        good: true,
      },
      {
        label: "Booking rate",
        value: formatPercent(bookingRate),
        change: "+3.1 pts",
        direction: "up",
        good: true,
      },
      {
        label: "Containment",
        value: "71.4%",
        change: "-1.2 pts",
        direction: "down",
        good: false,
      },
      {
        label: "Avg handle time",
        value: formatDuration(161),
        change: "-14 s",
        direction: "down",
        good: true,
      },
    ],
    volume,
    outcomes: shares.map(([outcome, share]) => ({
      outcome,
      share,
      count: Math.round(total * share),
    })),
  };
}

export async function getLeads(): Promise<Lead[]> {
  return leads;
}

export async function getAppointments(): Promise<Appointment[]> {
  return appointments;
}

export async function getKnowledgeSources(): Promise<KnowledgeSource[]> {
  return knowledgeSources;
}

export async function getIntegrations(): Promise<Integration[]> {
  return integrations;
}

export async function getWorkspaceSettings(): Promise<{
  numbers: PhoneNumber[];
  team: TeamMember[];
}> {
  return { numbers: phoneNumbers, team: teamMembers };
}

export async function getAnalytics(): Promise<Analytics> {
  const sentiment = volumeSeries.slice(-14).map((day, i) => {
    const total = day.inbound + day.outbound;
    const positive = Math.round(total * (0.58 + 0.06 * Math.sin(i * 0.8)));
    const negative = Math.round(total * (0.07 + 0.02 * Math.cos(i)));
    return { date: day.date, positive, neutral: total - positive - negative, negative };
  });

  return {
    kpis: [
      { label: "Customer satisfaction", value: "4.6 / 5", change: "+0.2", direction: "up", good: true },
      { label: "First-call resolution", value: "78.3%", change: "+2.4 pts", direction: "up", good: true },
      { label: "Escalation rate", value: "6.1%", change: "-0.8 pts", direction: "down", good: true },
      { label: "Hours saved", value: "1,284", change: "+11.6%", direction: "up", good: true },
    ],
    heatmap: heatmapSeries,
    sentiment,
    intents: [
      { intent: "Book an appointment", count: 3120 },
      { intent: "Order status", count: 2240 },
      { intent: "Reschedule or cancel", count: 1410 },
      { intent: "Pricing question", count: 980 },
      { intent: "Billing issue", count: 760 },
      { intent: "Speak to a person", count: 430 },
    ],
    leaderboard: agents
      .filter((a) => a.metrics.calls30d > 0)
      .map((a, i) => ({
        agentId: a.id,
        name: a.name,
        role: a.role,
        calls: a.metrics.calls30d,
        containment: a.metrics.containment,
        csat: [4.8, 4.5, 4.4, 4.6][i] ?? 4.5,
        avgHandleSec: a.metrics.avgHandleSec,
      }))
      .sort((a, b) => b.calls - a.calls),
    latency: [
      { label: "Speech to text", ms: 180 },
      { label: "Reasoning", ms: 310 },
      { label: "Tool calls", ms: 120 },
      { label: "Text to speech", ms: 150 },
    ],
  };
}

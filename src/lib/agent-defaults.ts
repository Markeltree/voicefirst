import type { Agent } from "./types";

/** Starting point for the "New agent" form. The id "new" tells the server to create. */
export const blankAgent: Agent = {
  id: "new",
  name: "",
  role: "Inbound support",
  description: "",
  status: "draft",
  voice: "Aria",
  language: "en-US",
  greeting: "",
  instructions: "",
  tools: [],
  escalationNumber: "",
  updatedAt: new Date(0).toISOString(),
  metrics: { calls30d: 0, bookingRate: null, containment: 0, avgHandleSec: 0 },
};

import type { Agent } from "./types";

export type AgentFieldErrors = Partial<
  Record<"name" | "greeting" | "instructions" | "escalationNumber", string>
>;

/** Shared by the form (instant feedback) and the server action (the real gate). */
export function validateAgent(
  agent: Pick<Agent, "name" | "greeting" | "instructions" | "escalationNumber">,
): AgentFieldErrors {
  const errors: AgentFieldErrors = {};
  const name = agent.name.trim();

  if (!name) {
    errors.name = "Give the agent a name.";
  } else if (name.length > 40) {
    errors.name = "Keep the name under 40 characters.";
  }

  if (!agent.greeting.trim()) {
    errors.greeting = "Write the first thing the agent says.";
  } else if (agent.greeting.length > 240) {
    errors.greeting = "Keep the greeting under 240 characters.";
  }

  if (agent.instructions.trim().length < 40) {
    errors.instructions = "Describe the agent's job in at least 40 characters.";
  }

  if (agent.escalationNumber && !/^\+?[0-9 ()-]{7,20}$/.test(agent.escalationNumber)) {
    errors.escalationNumber = "Enter a phone number, such as +1 555 0100.";
  }

  return errors;
}

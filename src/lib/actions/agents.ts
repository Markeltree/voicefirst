"use server";

import { revalidatePath } from "next/cache";
import type { Agent } from "@/lib/types";
import { validateAgent } from "@/lib/validation";

export type SaveAgentResult =
  | { ok: true; agent: Agent }
  | { ok: false; error: string };

export async function saveAgent(input: Agent): Promise<SaveAgentResult> {
  if (Object.keys(validateAgent(input)).length > 0) {
    return { ok: false, error: "Fix the highlighted fields before saving." };
  }

  const saved: Agent = {
    ...input,
    id: input.id === "new" ? `agent_${crypto.randomUUID().slice(0, 8)}` : input.id,
    updatedAt: new Date().toISOString(),
  };

  revalidatePath("/agents");
  revalidatePath(`/agents/${saved.id}`);

  return { ok: true, agent: saved };
}

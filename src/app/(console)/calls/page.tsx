import type { Metadata } from "next";
import { CallsBrowser } from "@/components/calls/calls-browser";
import { PageHeader } from "@/components/ui/page-header";
import { getCalls } from "@/lib/api";

export const metadata: Metadata = { title: "Calls" };

export default async function CallsPage() {
  const calls = await getCalls();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Calls"
        description="Every conversation your agents handled. Times are in UTC."
      />
      <CallsBrowser calls={calls} />
    </div>
  );
}

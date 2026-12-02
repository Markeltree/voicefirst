import type { Metadata } from "next";
import { AppointmentsView } from "@/components/appointments/appointments-view";
import { KpiStrip } from "@/components/dashboard/kpi-strip";
import { PageHeader } from "@/components/ui/page-header";
import { getAppointments } from "@/lib/api";

export const metadata: Metadata = { title: "Appointments" };

/** The mock data is anchored to this date. Replace with the request time when live. */
const TODAY = "2026-12-02T08:00:00Z";

export default async function AppointmentsPage() {
  const appointments = await getAppointments();
  const active = appointments.filter((a) => a.status !== "cancelled");
  const pending = appointments.filter((a) => a.status === "pending").length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Appointments"
        description="Bookings your agents made on calls, synced to Google Calendar and Calendly."
      />
      <KpiStrip
        metrics={[
          { label: "Booked this week", value: String(active.length), change: "+18%", direction: "up", good: true },
          { label: "Awaiting confirmation", value: String(pending), change: "-2", direction: "down", good: true },
          { label: "No-show rate", value: "4.2%", change: "-1.9 pts", direction: "down", good: true },
          { label: "Booked after hours", value: "38%", change: "+6 pts", direction: "up", good: true },
        ]}
      />
      <AppointmentsView appointments={appointments} today={TODAY} />
    </div>
  );
}

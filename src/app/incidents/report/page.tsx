import type { Metadata } from "next";
import PageBanner from "@/components/incidents/PageBanner";
import IncidentReportForm from "@/components/incidents/IncidentReportForm";
import { notFound } from "next/navigation";
import { INCIDENTS_ENABLED } from "@/lib/features";

export const metadata: Metadata = {
  title: "Report an Incident – Paragliding Association Of India",
  description: "Report a paragliding accident, incident or near miss to the Paragliding Association of India.",
};

export default function ReportIncidentPage() {
  if (!INCIDENTS_ENABLED) notFound();
  return (
    <main className="flex-1 bg-surface">
      <PageBanner
        crumbs={[{ label: "Home", href: "/" }, { label: "Incidents", href: "/incidents" }, { label: "Report" }]}
        title="Report an Incident"
      >
        Fields marked <span className="text-pai-gold font-semibold">*</span> are required. In an emergency, call{" "}
        <strong className="text-white">112</strong> first — this form is not monitored in real time.
      </PageBanner>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <IncidentReportForm />
      </div>
    </main>
  );
}

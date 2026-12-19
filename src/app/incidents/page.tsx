import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, CalendarDays, Info, MapPin } from "lucide-react";
import PageBanner from "@/components/incidents/PageBanner";
import { getPublicIncidents } from "@/lib/incidents/source";
import { SEVERITIES, type Severity } from "@/lib/incidents/config";
import { notFound } from "next/navigation";
import { INCIDENTS_ENABLED } from "@/lib/features";

export const metadata: Metadata = {
  title: "Incident Reporting & Past Incidents – Paragliding Association Of India",
  description:
    "Report a paragliding incident or near miss to PAI, and learn from reviewed, anonymised past incidents across India.",
};

// Re-read the published sheet at most once an hour.
export const revalidate = 3600;

const SEVERITY_STYLE: Record<Severity, string> = {
  "near-miss": "bg-sky-50 text-sky-800 ring-sky-200",
  minor: "bg-amber-50 text-amber-800 ring-amber-200",
  serious: "bg-orange-50 text-orange-800 ring-orange-200",
  fatal: "bg-red-50 text-red-800 ring-red-200",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export default async function IncidentsPage() {
  if (!INCIDENTS_ENABLED) notFound();
  const { incidents, source, error } = await getPublicIncidents();

  const counts = SEVERITIES.map((s) => ({
    ...s,
    count: incidents.filter((i) => i.severity === s.value).length,
  }));

  return (
    <main className="flex-1 bg-surface">
      <PageBanner crumbs={[{ label: "Home", href: "/" }, { label: "Incidents" }]} title="Incident Reporting">
        Every report helps make Indian skies safer. Report an accident, incident or near miss in confidence — PAI
        reviews each one and publishes anonymised lessons so the whole community can learn.
      </PageBanner>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 flex flex-col gap-10">
        {/* Call to action */}
        <div className="rounded-2xl bg-white p-6 sm:p-8 shadow-sm border border-gray-200 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-pai-red/10 p-3 text-pai-red">
              <AlertTriangle className="h-6 w-6" aria-hidden />
            </div>
            <div>
              <h2 className="font-roboto-slab text-xl font-semibold text-pai-navy">Been involved in or seen an incident?</h2>
              <p className="mt-1 text-sm text-gray-600">
                It takes about 5 minutes. You can attach photos or short videos. Near misses matter too.
              </p>
            </div>
          </div>
          <Link
            href="/incidents/report"
            data-track="incident_report_cta"
            className="inline-flex flex-shrink-0 items-center justify-center rounded-lg bg-pai-red px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-pai-red-dark"
          >
            Report an incident
          </Link>
        </div>

        {/* Past incidents */}
        <section aria-labelledby="past-incidents">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5">
            <div>
              <h2 id="past-incidents" className="font-roboto-slab text-2xl font-bold text-pai-navy">
                Past incidents
              </h2>
              <p className="text-sm text-gray-600 mt-1">Reviewed and anonymised by PAI. Newest first.</p>
            </div>
            <ul className="flex flex-wrap gap-2">
              {counts.map((c) => (
                <li key={c.value} className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ${SEVERITY_STYLE[c.value]}`}>
                  {c.label.replace(" (no injury)", "")}: {c.count}
                </li>
              ))}
            </ul>
          </div>

          {source === "sample" && (
            <div className="mb-5 flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <Info className="h-5 w-5 flex-shrink-0" aria-hidden />
              <span>
                <strong>Sample data for testing.</strong> These entries are fictional and will be replaced by PAI&apos;s
                reviewed incident records.
              </span>
            </div>
          )}

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-pai-red-dark">{error}</p>
          )}

          {!error && incidents.length === 0 && (
            <p className="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-600">
              No incidents have been published yet.
            </p>
          )}

          <ol className="flex flex-col gap-4">
            {incidents.map((inc) => (
              <li key={inc.id}>
                <article className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${SEVERITY_STYLE[inc.severity]}`}>
                      {SEVERITIES.find((s) => s.value === inc.severity)?.label}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4" aria-hidden />
                      <time dateTime={inc.date}>{formatDate(inc.date)}</time>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" aria-hidden />
                      {[inc.location, inc.state].filter(Boolean).join(", ")}
                    </span>
                  </div>
                  <h3 className="mt-3 font-semibold text-pai-navy text-lg">{inc.incidentType || "Incident"}</h3>
                  {(inc.activity || inc.phase) && (
                    <p className="text-xs uppercase tracking-wide text-gray-500 mt-0.5">
                      {[inc.activity, inc.phase].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  <p className="mt-3 text-gray-700 leading-relaxed">{inc.summary}</p>
                  {inc.lessons && (
                    <p className="mt-3 rounded-lg bg-surface px-4 py-3 text-sm text-gray-700">
                      <strong className="text-pai-navy">Lesson learned:</strong> {inc.lessons}
                    </p>
                  )}
                </article>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}

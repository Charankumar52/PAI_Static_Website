/**
 * Public incident list — server-side loader.
 *
 * REAL mode: set INCIDENTS_SHEET_CSV_URL to the "Publish to web → CSV" link of
 * the reviewed "Public" tab in PAI's Google Sheet. Expected header row
 * (case/spacing doesn't matter):
 *   id, date, location, state, activity, phase, incident_type, severity, summary, lessons
 * `date` as YYYY-MM-DD; `severity` one of near-miss | minor | serious | fatal.
 *
 * MOCK mode (no URL): returns the fictional entries in src/data/incidents.sample.ts.
 */
import { sampleIncidents } from "@/data/incidents.sample";
import { SEVERITIES, type Severity } from "./config";

export interface PublicIncident {
  id: string;
  date: string; // YYYY-MM-DD
  location: string;
  state: string;
  activity: string;
  phase: string;
  incidentType: string;
  severity: Severity;
  summary: string;
  lessons: string;
}

export interface IncidentListResult {
  incidents: PublicIncident[];
  source: "sheet" | "sample";
  error?: string;
}

const REVALIDATE_SECONDS = 3600;

export async function getPublicIncidents(): Promise<IncidentListResult> {
  const url = process.env.INCIDENTS_SHEET_CSV_URL?.trim();

  if (!url) {
    return { incidents: sortNewestFirst(sampleIncidents), source: "sample" };
  }

  try {
    const res = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) throw new Error(`Sheet responded with ${res.status}`);
    const incidents = rowsToIncidents(parseCsv(await res.text()));
    return { incidents: sortNewestFirst(incidents), source: "sheet" };
  } catch (err) {
    console.error("[incidents] failed to load public incidents sheet:", err);
    return { incidents: [], source: "sheet", error: "The incident list could not be loaded right now." };
  }
}

function sortNewestFirst(list: PublicIncident[]): PublicIncident[] {
  return [...list].sort((a, b) => b.date.localeCompare(a.date));
}

function rowsToIncidents(rows: string[][]): PublicIncident[] {
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase().replace(/[\s-]+/g, "_"));
  const col = (row: string[], name: string) => (row[header.indexOf(name)] ?? "").trim();

  return rows
    .slice(1)
    .map((row, i): PublicIncident | null => {
      const date = col(row, "date");
      const severity = col(row, "severity").toLowerCase();
      const summary = col(row, "summary");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !summary) return null;
      if (!SEVERITIES.some((s) => s.value === severity)) return null;

      return {
        id: col(row, "id") || `row-${i + 2}`,
        date,
        location: col(row, "location"),
        state: col(row, "state"),
        activity: col(row, "activity"),
        phase: col(row, "phase"),
        incidentType: col(row, "incident_type"),
        severity: severity as Severity,
        summary,
        lessons: col(row, "lessons"),
      };
    })
    .filter((x): x is PublicIncident => x !== null);
}

/** Minimal RFC 4180 CSV parser (quoted fields, escaped quotes, newlines in quotes). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

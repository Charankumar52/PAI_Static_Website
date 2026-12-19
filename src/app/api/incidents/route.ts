/**
 * POST /api/incidents — receives an incident report (multipart form data).
 *
 * MOCK mode (no INCIDENT_WEBHOOK_URL): validates the report, logs a summary to
 * the server console and returns a reference ID. Nothing is stored.
 *
 * REAL mode: forwards the validated report + attachments to INCIDENT_WEBHOOK_URL
 * (e.g. a Google Apps Script web app that writes to PAI's Sheet and Drive).
 * The backend choice is still open — adjust forwardReport() when it is decided.
 */
import { NextResponse } from "next/server";
import { validateFiles, validateReport, type ReportFields } from "@/lib/incidents/validation";
import { INCIDENTS_ENABLED } from "@/lib/features";

function makeReferenceId(): string {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `PAI-INC-${year}-${rand}`;
}

export async function POST(request: Request) {
  if (!INCIDENTS_ENABLED) {
    return NextResponse.json({ ok: false, message: "Not found." }, { status: 404 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid form submission." }, { status: 400 });
  }

  const webhook = process.env.INCIDENT_WEBHOOK_URL?.trim();
  const mode = webhook ? "live" : "mock";

  // Honeypot: real users never fill the hidden "website" field. Pretend success for bots.
  if (String(form.get("website") ?? "").length > 0) {
    return NextResponse.json({ ok: true, referenceId: makeReferenceId(), mode });
  }

  const fields: ReportFields = {};
  const files: File[] = [];
  for (const [key, value] of form.entries()) {
    if (key === "website") continue;
    if (typeof value === "string") fields[key] = value.trim();
    else if (key === "attachments" && value.size > 0) files.push(value);
  }

  const errors = validateReport(fields);
  const fileError = validateFiles(files.map((f) => ({ name: f.name, size: f.size, type: f.type })));
  if (fileError) errors.attachments = fileError;

  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { ok: false, message: "Please correct the highlighted fields.", errors },
      { status: 422 },
    );
  }

  const referenceId = makeReferenceId();

  if (!webhook) {
    console.info("[incidents:mock] report received", {
      referenceId,
      date: fields.incidentDate,
      site: fields.siteName,
      state: fields.state,
      type: fields.incidentType,
      severity: fields.severity,
      attachments: files.map((f) => `${f.name} (${f.type}, ${f.size} bytes)`),
    });
    return NextResponse.json({ ok: true, referenceId, mode });
  }

  try {
    await forwardReport(webhook, referenceId, fields, files);
    return NextResponse.json({ ok: true, referenceId, mode });
  } catch (err) {
    console.error("[incidents] forwarding failed:", err);
    return NextResponse.json(
      { ok: false, message: "We couldn't submit your report right now. Please try again or email base@pgaoi.org." },
      { status: 502 },
    );
  }
}

async function forwardReport(url: string, referenceId: string, fields: ReportFields, files: File[]) {
  const body = new FormData();
  body.set("referenceId", referenceId);
  body.set("submittedAt", new Date().toISOString());
  for (const [k, v] of Object.entries(fields)) body.set(k, v);
  for (const file of files) body.append("attachments", file, file.name);

  const res = await fetch(url, { method: "POST", body });
  if (!res.ok) throw new Error(`Webhook responded with ${res.status}`);
}

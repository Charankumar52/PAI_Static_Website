/**
 * Shared validation for incident reports — used by the browser form and the
 * /api/incidents route, so both enforce exactly the same rules.
 */
import { INCIDENT_TYPES, REPORTER_ROLES, SEVERITIES, UPLOAD_LIMITS } from "./config";

export const MAX_FIELD_LENGTH = 5000;

export type ReportFields = Record<string, string>;
export type FieldErrors = Record<string, string>;

export interface FileMeta {
  name: string;
  size: number;
  type: string;
}

const MB = 1024 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s-]{7,16}$/;

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function validateReport(f: ReportFields): FieldErrors {
  const errors: FieldErrors = {};
  const v = (k: string) => (f[k] ?? "").trim();

  if (!v("reporterName")) errors.reporterName = "Please enter your name.";

  const email = v("reporterEmail");
  const phone = v("reporterPhone");
  if (!email && !phone) {
    errors.reporterEmail = "Please give an email or phone number so PAI can follow up.";
  }
  if (email && !EMAIL_RE.test(email)) errors.reporterEmail = "Please enter a valid email address.";
  if (phone && !PHONE_RE.test(phone)) errors.reporterPhone = "Please enter a valid phone number.";

  if (!(REPORTER_ROLES as readonly string[]).includes(v("reporterRole"))) {
    errors.reporterRole = "Please select your role.";
  }

  const date = v("incidentDate");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.incidentDate = "Please enter the date of the incident.";
  else if (date > todayIso()) errors.incidentDate = "The date cannot be in the future.";

  if (!v("siteName")) errors.siteName = "Please enter the site or location.";
  if (!v("state")) errors.state = "Please enter the state / UT.";

  if (!(INCIDENT_TYPES as readonly string[]).includes(v("incidentType"))) {
    errors.incidentType = "Please select the type of incident.";
  }
  if (!SEVERITIES.some((s) => s.value === v("severity"))) {
    errors.severity = "Please select the severity.";
  }

  if (v("description").length < 30) {
    errors.description = "Please describe what happened (at least 30 characters).";
  }

  if (v("consentAccurate") !== "yes") {
    errors.consentAccurate = "Please confirm the information is accurate.";
  }

  for (const [key, value] of Object.entries(f)) {
    if (value.length > MAX_FIELD_LENGTH) errors[key] = `Please keep this under ${MAX_FIELD_LENGTH} characters.`;
  }

  return errors;
}

/** Returns an error message, or null when the files are within the limits. */
export function validateFiles(files: FileMeta[]): string | null {
  const L = UPLOAD_LIMITS;
  if (files.length > L.maxFiles) return `You can attach up to ${L.maxFiles} files.`;

  let total = 0;
  for (const file of files) {
    total += file.size;
    const isImage = (L.imageTypes as readonly string[]).includes(file.type);
    const isVideo = (L.videoTypes as readonly string[]).includes(file.type);

    if (!isImage && !isVideo) return `"${file.name}" is not a supported photo or video format.`;
    if (isImage && file.size > L.maxImageMB * MB) return `"${file.name}" is larger than ${L.maxImageMB} MB.`;
    if (isVideo && file.size > L.maxVideoMB * MB) return `"${file.name}" is larger than ${L.maxVideoMB} MB.`;
  }

  if (total > L.maxTotalMB * MB) return `All files together must be under ${L.maxTotalMB} MB.`;
  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < MB) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / MB).toFixed(1)} MB`;
}

"use client";

import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, Paperclip, Upload, X, AlertTriangle, Loader2 } from "lucide-react";
import {
  ACCEPT_ATTRIBUTE,
  ACTIVITY_TYPES,
  FLIGHT_PHASES,
  INCIDENT_TYPES,
  REPORTER_ROLES,
  SEVERITIES,
  UPLOAD_LIMITS,
} from "@/lib/incidents/config";
import { formatBytes, validateFiles, validateReport, type FieldErrors } from "@/lib/incidents/validation";
import { trackEvent } from "@/lib/analytics";

function clearAttachmentError(prev: FieldErrors): FieldErrors {
  const next = { ...prev };
  delete next.attachments;
  return next;
}

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; referenceId: string; mode: string }
  | { kind: "error"; message: string };

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-pai-sky focus:outline-none focus:ring-2 focus:ring-pai-sky/30 aria-[invalid=true]:border-pai-red";

export default function IncidentReportForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [started, setStarted] = useState(false);

  const onFirstInput = () => {
    if (!started) {
      setStarted(true);
      trackEvent("incident_report_start");
    }
  };

  const onFilesChosen = (e: ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(e.target.files ?? []);
    e.target.value = "";
    const next = [...files, ...chosen];
    const fileError = validateFiles(next);
    if (fileError) {
      setErrors((prev) => ({ ...prev, attachments: fileError }));
      return;
    }
    setErrors(clearAttachmentError);
    setFiles(next);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setErrors(clearAttachmentError);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    const fields: Record<string, string> = {};
    for (const [k, v] of data.entries()) if (typeof v === "string") fields[k] = v.trim();

    const clientErrors = validateReport(fields);
    const fileError = validateFiles(files);
    if (fileError) clientErrors.attachments = fileError;
    setErrors(clientErrors);

    if (Object.keys(clientErrors).length > 0) {
      const firstKey = Object.keys(clientErrors)[0];
      form.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus();
      return;
    }

    data.delete("attachments");
    files.forEach((f) => data.append("attachments", f, f.name));

    setStatus({ kind: "submitting" });
    try {
      const res = await fetch("/api/incidents", { method: "POST", body: data });
      const json = await res.json().catch(() => ({}));

      if (!res.ok || !json.ok) {
        if (json.errors) setErrors(json.errors);
        setStatus({ kind: "error", message: json.message ?? "Something went wrong. Please try again." });
        trackEvent("incident_report_error", { status: res.status });
        return;
      }

      trackEvent("incident_report_submit", {
        severity: fields.severity,
        incident_type: fields.incidentType,
        attachments: files.length,
      });
      setStatus({ kind: "success", referenceId: json.referenceId, mode: json.mode });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setStatus({ kind: "error", message: "Network error. Please check your connection and try again." });
      trackEvent("incident_report_error", { status: "network" });
    }
  };

  const reset = () => {
    formRef.current?.reset();
    setFiles([]);
    setErrors({});
    setStarted(false);
    setStatus({ kind: "idle" });
  };

  if (status.kind === "success") {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6 sm:p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" aria-hidden />
        <h2 className="mt-4 font-roboto-slab text-2xl font-bold text-pai-navy">Thank you — report received</h2>
        <p className="mt-2 text-gray-700">
          Your reference number is{" "}
          <strong className="font-mono text-pai-navy">{status.referenceId}</strong>. Please keep it for any follow-up.
        </p>
        <p className="mt-2 text-sm text-gray-600">
          The PAI safety team reviews every report. An anonymised summary may be added to the public incident list
          after review — personal details are never published.
        </p>
        {status.mode === "mock" && (
          <p className="mt-4 inline-block rounded-md bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-800">
            Test mode: this report was validated but not stored anywhere.
          </p>
        )}
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={reset}
            className="px-5 py-2.5 rounded-lg border border-pai-navy text-pai-navy font-semibold text-sm hover:bg-pai-navy/5"
          >
            Submit another report
          </button>
          <Link
            href="/incidents"
            className="px-5 py-2.5 rounded-lg bg-pai-navy text-white font-semibold text-sm hover:bg-pai-navy-dark"
          >
            View past incidents
          </Link>
        </div>
      </div>
    );
  }

  const submitting = status.kind === "submitting";

  return (
    <form ref={formRef} onSubmit={onSubmit} onInput={onFirstInput} noValidate className="flex flex-col gap-8">
      {/* Honeypot — hidden from people, bots tend to fill it */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Fieldset title="1. About you" note="Your contact details stay private and are used only for follow-up.">
        <Field label="Full name" name="reporterName" required errors={errors}>
          <input id="reporterName" name="reporterName" type="text" autoComplete="name" className={inputClass} aria-invalid={!!errors.reporterName} />
        </Field>
        <Field label="Your role" name="reporterRole" required errors={errors}>
          <Select name="reporterRole" options={REPORTER_ROLES} invalid={!!errors.reporterRole} />
        </Field>
        <Field label="Email" name="reporterEmail" errors={errors} hint="Email or phone is required">
          <input id="reporterEmail" name="reporterEmail" type="email" autoComplete="email" className={inputClass} aria-invalid={!!errors.reporterEmail} />
        </Field>
        <Field label="Phone" name="reporterPhone" errors={errors}>
          <input id="reporterPhone" name="reporterPhone" type="tel" autoComplete="tel" placeholder="+91 …" className={inputClass} aria-invalid={!!errors.reporterPhone} />
        </Field>
        <Field label="PAI member ID (if any)" name="memberId" errors={errors}>
          <input id="memberId" name="memberId" type="text" className={inputClass} />
        </Field>
      </Fieldset>

      <Fieldset title="2. When and where">
        <Field label="Date of incident" name="incidentDate" required errors={errors}>
          <input id="incidentDate" name="incidentDate" type="date" className={inputClass} aria-invalid={!!errors.incidentDate} />
        </Field>
        <Field label="Approximate time" name="incidentTime" errors={errors}>
          <input id="incidentTime" name="incidentTime" type="time" className={inputClass} />
        </Field>
        <Field label="Site / location" name="siteName" required errors={errors}>
          <input id="siteName" name="siteName" type="text" placeholder="e.g. launch or landing site name" className={inputClass} aria-invalid={!!errors.siteName} />
        </Field>
        <Field label="State / UT" name="state" required errors={errors}>
          <input id="state" name="state" type="text" className={inputClass} aria-invalid={!!errors.state} />
        </Field>
      </Fieldset>

      <Fieldset title="3. What happened">
        <Field label="Activity" name="activityType" errors={errors}>
          <Select name="activityType" options={ACTIVITY_TYPES} />
        </Field>
        <Field label="Phase of flight" name="flightPhase" errors={errors}>
          <Select name="flightPhase" options={FLIGHT_PHASES} />
        </Field>
        <Field label="Type of incident" name="incidentType" required errors={errors}>
          <Select name="incidentType" options={INCIDENT_TYPES} invalid={!!errors.incidentType} />
        </Field>
        <Field label="Severity" name="severity" required errors={errors}>
          <select id="severity" name="severity" defaultValue="" className={inputClass} aria-invalid={!!errors.severity}>
            <option value="" disabled>Select…</option>
            {SEVERITIES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Number of people involved" name="peopleInvolved" errors={errors}>
          <input id="peopleInvolved" name="peopleInvolved" type="number" min={1} max={50} className={inputClass} />
        </Field>
        <Field label="Weather / wind conditions" name="weather" errors={errors}>
          <input id="weather" name="weather" type="text" placeholder="e.g. strong thermals, 20 km/h W" className={inputClass} />
        </Field>
        <Field label="Equipment (wing, harness, reserve)" name="equipment" errors={errors} wide>
          <input id="equipment" name="equipment" type="text" placeholder="Make / model / certification, if known" className={inputClass} />
        </Field>
        <Field label="Description of what happened" name="description" required errors={errors} wide>
          <textarea id="description" name="description" rows={6} placeholder="Describe the sequence of events as clearly as you can." className={inputClass} aria-invalid={!!errors.description} />
        </Field>
        <Field label="Contributing factors" name="contributingFactors" errors={errors} wide>
          <textarea id="contributingFactors" name="contributingFactors" rows={3} className={inputClass} />
        </Field>
        <Field label="Lessons learned / safety suggestions" name="lessons" errors={errors} wide>
          <textarea id="lessons" name="lessons" rows={3} className={inputClass} />
        </Field>
      </Fieldset>

      <Fieldset
        title="4. Photos and videos (optional)"
        note={`Up to ${UPLOAD_LIMITS.maxFiles} files · photos max ${UPLOAD_LIMITS.maxImageMB} MB · videos max ${UPLOAD_LIMITS.maxVideoMB} MB · ${UPLOAD_LIMITS.maxTotalMB} MB total`}
      >
        <div className="sm:col-span-2">
          <input
            ref={fileInputRef}
            id="attachments"
            name="attachments"
            type="file"
            multiple
            accept={ACCEPT_ATTRIBUTE}
            onChange={onFilesChosen}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={files.length >= UPLOAD_LIMITS.maxFiles}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-surface px-4 py-8 text-sm text-gray-600 hover:border-pai-sky hover:text-pai-navy disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Upload className="h-6 w-6" aria-hidden />
            <span className="font-medium">Choose photos or videos</span>
            <span className="text-xs text-gray-500">JPG, PNG, WEBP, HEIC, MP4, MOV, WEBM</span>
          </button>

          {files.length > 0 && (
            <ul className="mt-3 flex flex-col gap-2">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    <Paperclip className="h-4 w-4 flex-shrink-0 text-gray-400" aria-hidden />
                    <span className="truncate">{f.name}</span>
                    <span className="flex-shrink-0 text-xs text-gray-500">{formatBytes(f.size)}</span>
                  </span>
                  <button type="button" onClick={() => removeFile(i)} className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-pai-red" aria-label={`Remove ${f.name}`}>
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {errors.attachments && <p className="mt-2 text-sm text-pai-red" role="alert">{errors.attachments}</p>}
        </div>
      </Fieldset>

      <Fieldset title="5. Declaration">
        <div className="sm:col-span-2 flex flex-col gap-3 text-sm text-gray-700">
          <label className="flex items-start gap-3">
            <input type="checkbox" name="consentAccurate" value="yes" className="mt-0.5 h-4 w-4 accent-pai-navy" aria-invalid={!!errors.consentAccurate} />
            <span>
              I confirm the information above is accurate to the best of my knowledge. <span className="text-pai-red">*</span>
            </span>
          </label>
          {errors.consentAccurate && <p className="text-sm text-pai-red" role="alert">{errors.consentAccurate}</p>}
          <label className="flex items-start gap-3">
            <input type="checkbox" name="consentPublish" value="yes" className="mt-0.5 h-4 w-4 accent-pai-navy" />
            <span>
              PAI may publish an <strong>anonymised</strong> summary of this incident for safety awareness. Names and
              contact details are never published.
            </span>
          </label>
        </div>
      </Fieldset>

      {status.kind === "error" && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-pai-red-dark" role="alert">
          <AlertTriangle className="h-5 w-5 flex-shrink-0" aria-hidden />
          <span>{status.message}</span>
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-gray-200 pt-6">
        <p className="text-xs text-gray-500">
          See our{" "}
          <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-pai-navy">
            Privacy Policy
          </Link>{" "}
          for how report data is handled.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-pai-red px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-pai-red-dark disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {submitting ? "Submitting…" : "Submit report"}
        </button>
      </div>
    </form>
  );
}

function Fieldset({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm">
      <legend className="px-2 font-roboto-slab text-lg font-semibold text-pai-navy">{title}</legend>
      {note && <p className="-mt-1 mb-4 text-xs text-gray-500">{note}</p>}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Field({
  label,
  name,
  required,
  hint,
  wide,
  errors,
  children,
}: {
  label: string;
  name: string;
  required?: boolean;
  hint?: string;
  wide?: boolean;
  errors: FieldErrors;
  children: ReactNode;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-gray-800">
        {label} {required && <span className="text-pai-red">*</span>}
        {hint && <span className="ml-1 text-xs font-normal text-gray-500">({hint})</span>}
      </label>
      {children}
      {errors[name] && (
        <p className="mt-1 text-sm text-pai-red" role="alert">
          {errors[name]}
        </p>
      )}
    </div>
  );
}

function Select({ name, options, invalid }: { name: string; options: readonly string[]; invalid?: boolean }) {
  return (
    <select id={name} name={name} defaultValue="" className={inputClass} aria-invalid={invalid}>
      <option value="" disabled>
        Select…
      </option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

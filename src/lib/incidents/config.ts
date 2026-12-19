/**
 * Incident reporting — field options and upload limits.
 *
 * DRAFT field list: to be aligned with PAI's existing incident report format
 * (and any government / federation format) once it is shared.
 */

export const REPORTER_ROLES = [
  "Solo pilot",
  "Tandem pilot",
  "Tandem passenger",
  "Instructor",
  "Student pilot",
  "Witness",
  "Site operator / organiser",
  "Other",
] as const;

export const ACTIVITY_TYPES = [
  "Solo flight",
  "Tandem flight",
  "Training",
  "Competition",
  "Ground handling",
  "Other",
] as const;

export const FLIGHT_PHASES = [
  "Pre-flight / launch preparation",
  "Launch",
  "In flight",
  "Approach",
  "Landing",
  "Ground handling",
  "Other",
] as const;

export const INCIDENT_TYPES = [
  "Wing collapse / deflation",
  "Mid-air collision",
  "Collision with terrain or obstacle",
  "Tree landing",
  "Water landing",
  "Reserve deployment",
  "Equipment failure",
  "Weather-related",
  "Hard / off-field landing",
  "Medical issue",
  "Other",
] as const;

export const SEVERITIES = [
  { value: "near-miss", label: "Near miss (no injury)" },
  { value: "minor", label: "Minor injury" },
  { value: "serious", label: "Serious injury" },
  { value: "fatal", label: "Fatal" },
] as const;

export type Severity = (typeof SEVERITIES)[number]["value"];

export const UPLOAD_LIMITS = {
  maxFiles: 5,
  maxImageMB: 10,
  maxVideoMB: 50,
  maxTotalMB: 100,
  imageTypes: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"],
  videoTypes: ["video/mp4", "video/quicktime", "video/webm"],
} as const;

export const ACCEPT_ATTRIBUTE = [...UPLOAD_LIMITS.imageTypes, ...UPLOAD_LIMITS.videoTypes].join(",");

/**
 * SAMPLE incidents — fictional entries used only to test the "Past Incidents"
 * page until the real Google Sheet is connected (INCIDENTS_SHEET_CSV_URL).
 * The page shows a clear "Sample data" notice while these are in use.
 */
import type { PublicIncident } from "@/lib/incidents/source";

export const sampleIncidents: PublicIncident[] = [
  {
    id: "SAMPLE-001",
    date: "2026-11-22",
    location: "Sample Site A",
    state: "Himachal Pradesh",
    activity: "Solo flight",
    phase: "In flight",
    incidentType: "Wing collapse / deflation",
    severity: "minor",
    summary:
      "Asymmetric collapse in strong midday thermals near the ridge. Pilot recovered but landed hard in the bailout field with a sprained ankle.",
    lessons: "Avoid flying close to terrain in peak thermal hours; keep active piloting and extra clearance.",
  },
  {
    id: "SAMPLE-002",
    date: "2026-10-08",
    location: "Sample Site B",
    state: "Maharashtra",
    activity: "Tandem flight",
    phase: "Landing",
    incidentType: "Hard / off-field landing",
    severity: "near-miss",
    summary:
      "Unexpected wind switch on final approach. Tandem pilot chose an alternate field and landed safely; no injuries.",
    lessons: "Brief passengers on landing posture; always keep a backup landing option in mind.",
  },
  {
    id: "SAMPLE-003",
    date: "2026-09-14",
    location: "Sample Site C",
    state: "Sikkim",
    activity: "Competition",
    phase: "In flight",
    incidentType: "Reserve deployment",
    severity: "near-miss",
    summary:
      "Pilot threw the reserve after a cascade following a frontal collapse. Landed under reserve in open ground without injury.",
    lessons: "Regular reserve repacking and throw practice made the deployment quick and clean.",
  },
  {
    id: "SAMPLE-004",
    date: "2026-07-03",
    location: "Sample Site D",
    state: "Kerala",
    activity: "Training",
    phase: "Launch",
    incidentType: "Collision with terrain or obstacle",
    severity: "serious",
    summary:
      "Student pilot launched with a line tangle and veered into bushes beside the launch. Treated for a fractured wrist.",
    lessons: "Mandatory line check and buddy check before every launch, especially for students.",
  },
  {
    id: "SAMPLE-005",
    date: "2026-03-19",
    location: "Sample Site E",
    state: "Uttarakhand",
    activity: "Solo flight",
    phase: "Approach",
    incidentType: "Tree landing",
    severity: "near-miss",
    summary:
      "Pilot misjudged sink on approach and landed in a tree short of the landing zone. Retrieved by local team; no injuries.",
    lessons: "Carry a rescue kit (rope, phone) and plan approaches with generous height margins.",
  },
];

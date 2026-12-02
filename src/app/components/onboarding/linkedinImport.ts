import type { WorkExperience } from "../connect/types";

/** True for links like https://www.linkedin.com/in/jane-doe */
export const isLinkedInUrl = (url: string) =>
  /^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^\s/?#]+/i.test(url.trim());

/** Splits CSV text into rows of cells. Handles quoted cells that contain commas, quotes or line breaks. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

/**
 * Reads Positions.csv from LinkedIn's "Get a copy of your data" download.
 * (LinkedIn doesn't let other sites read a profile from its URL, so the member's own export is the reliable way in.)
 */
export function parsePositionsCsv(text: string): WorkExperience[] {
  const rows = parseCsv(text.replace(/^\uFEFF/, "")).filter((r) => r.some((c) => c.trim()));
  // Some exports put a note above the header, so look for the header row.
  const headerAt = rows.findIndex((r) => r.includes("Company Name") && r.includes("Title"));
  if (headerAt < 0) {
    throw new Error("That doesn't look like LinkedIn's Positions.csv. Look for the file named Positions.csv.");
  }

  const header = rows[headerAt];
  const at = (name: string) => header.indexOf(name);
  const [company, title, started, finished] = ["Company Name", "Title", "Started On", "Finished On"].map(at);

  return rows
    .slice(headerAt + 1)
    .map((r, i): WorkExperience => ({
      id: `linkedin-${i}`,
      title: (r[title] ?? "").trim(),
      company: (r[company] ?? "").trim(),
      employmentType: "",
      startedOn: started >= 0 ? (r[started] ?? "").trim() || undefined : undefined,
      endedOn: finished >= 0 ? (r[finished] ?? "").trim() || undefined : undefined,
      // A job with no end date is one they still have.
      current: finished >= 0 ? !(r[finished] ?? "").trim() : false,
    }))
    .filter((e) => e.title || e.company);
}

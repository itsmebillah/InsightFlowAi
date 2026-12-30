/**
 * CSV serialization for dashboard exports.
 *
 * The previous export joined headers and cell values with commas, so any
 * value containing a comma, quote, or newline shifted every later column
 * or split one record across lines. Headers also came from the first row
 * only, so a key that first appeared in a later row was dropped, and a
 * string cell starting with =, +, -, or @ was written verbatim, which
 * spreadsheet apps can interpret as a formula when the export is opened.
 */

export type CsvValue = string | number | boolean | Date | null | undefined;
export type CsvRow = Record<string, CsvValue>;

/**
 * Neutralize spreadsheet formula injection in string cells.
 *
 * Only strings are prefixed: a numeric -5 is a real number and must stay
 * numeric. Leading whitespace is ignored by some spreadsheet apps before
 * they check for a formula marker, so it is skipped for the check but
 * kept in the output.
 */
function neutralizeFormula(value: string): string {
  const firstMeaningful = value.replace(/^[\t\r ]+/, "").charAt(0);
  if (
    firstMeaningful === "=" ||
    firstMeaningful === "+" ||
    firstMeaningful === "-" ||
    firstMeaningful === "@" ||
    firstMeaningful === "|" ||
    firstMeaningful === "%"
  ) {
    return "'" + value;
  }
  return value;
}

/** Format one cell, applying RFC 4180 quoting when needed. */
export function escapeCsvCell(value: CsvValue): string {
  if (value === null || value === undefined) {
    return "";
  }

  let text: string;
  if (value instanceof Date) {
    text = Number.isNaN(value.getTime()) ? "" : value.toISOString();
  } else if (typeof value === "string") {
    text = neutralizeFormula(value);
  } else {
    text = String(value);
  }

  if (/[",\r\n]/.test(text)) {
    return '"' + text.replace(/"/g, '""') + '"';
  }
  return text;
}

/**
 * Serialize rows to CSV text.
 *
 * Headers are the union of all row keys in first-seen order, so ragged
 * rows keep every column and each value lands under its own header
 * instead of wherever Object.values happened to put it. Records are
 * separated with CRLF as RFC 4180 specifies. Returns "" for no rows.
 */
export function rowsToCsv(rows: CsvRow[]): string {
  if (rows.length === 0) {
    return "";
  }

  const headers: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key);
        headers.push(key);
      }
    }
  }

  const lines = [headers.map((header) => escapeCsvCell(header)).join(",")];
  for (const row of rows) {
    lines.push(headers.map((header) => escapeCsvCell(row[header])).join(","));
  }
  return lines.join("\r\n");
}

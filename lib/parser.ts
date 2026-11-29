import * as XLSX from "xlsx";

export type SpreadsheetValue = string | number | boolean | Date | null | undefined;
export type SpreadsheetRow = Record<string, SpreadsheetValue>;

/**
 * Parse a spreadsheet cell into a number.
 *
 * Excel cells often arrive as formatted text, e.g. "1,250", "$1,250.00",
 * "৳1,250" or "(1,250)" for a negative amount. Plain Number() turns all of
 * those into NaN, and a single NaN poisons every KPI sum it feeds into, so
 * one formatted cell used to break total sales, average sales, profit
 * margin and every chart at once.
 *
 * parseNumber strips currency symbols, thousand separators and whitespace,
 * understands accounting-style negatives in parentheses, and returns 0 for
 * anything that still is not a number, so one bad cell can never break the
 * whole dashboard.
 */
export function parseNumber(value: SpreadsheetValue): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (value instanceof Date) return 0;

  const text = String(value).trim();
  if (text === "") return 0;

  const isNegative = /^\(.*\)$/.test(text);
  const cleaned = text.replace(/[()]/g, "").replace(/[^0-9.\-]/g, "");

  if (cleaned === "" || cleaned === "-" || cleaned === ".") return 0;

  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return 0;
  return isNegative ? -Math.abs(parsed) : parsed;
}

export async function parseExcelFile(file: File) {
  const data = await file.arrayBuffer();

  const workbook = XLSX.read(data, {
    type: "array",
  });

  const sheetName = workbook.SheetNames[0];

  const worksheet = workbook.Sheets[sheetName];

  const jsonData = XLSX.utils.sheet_to_json<SpreadsheetRow>(worksheet, {
    defval: null,
  });

  return jsonData;
}

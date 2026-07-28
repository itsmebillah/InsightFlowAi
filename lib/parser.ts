import * as XLSX from "xlsx";

export type SpreadsheetValue = string | number | boolean | Date | null | undefined;
export type SpreadsheetRow = Record<string, SpreadsheetValue>;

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

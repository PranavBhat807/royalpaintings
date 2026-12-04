import { readFile } from "fs/promises";
import path from "path";

export interface NationalityCurrencyOption {
  nationality: string;
  currencyCode: string;
  currencySymbol: string;
}

export interface NationalityLoadResult {
  items: NationalityCurrencyOption[];
  error: string | null;
}

const CSV_FILE_PATH = path.join(
  process.cwd(),
  "src",
  "app",
  "nationality_currency_list.csv"
);

export function getCurrencySymbol(currencyCode: string): string {
  const code = currencyCode.trim().toUpperCase();
  if (!code) return "";

  for (const display of ["narrowSymbol", "symbol"] as const) {
    try {
      const parts = new Intl.NumberFormat("en", {
        style: "currency",
        currency: code,
        currencyDisplay: display,
      }).formatToParts(0);
      const currencyPart = parts.find((p) => p.type === "currency")?.value;
      if (currencyPart) {
        return currencyPart;
      }
    } catch {
      // Try next display mode or fallback to currency code
    }
  }

  return code;
}

function cleanCell(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function parseCsvContent(content: string): NationalityCurrencyOption[] {
  const lines = content
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) {
    throw new Error("Nationality CSV file is empty.");
  }

  const delimiter = lines[0].includes("\t") ? "\t" : ",";
  const seen = new Set<string>();
  const items: NationalityCurrencyOption[] = [];

  for (let i = 0; i < lines.length; i++) {
    const columns = lines[i].split(delimiter).map(cleanCell);
    if (columns.length < 2) {
      throw new Error(`Malformed row at line ${i + 1} in nationality CSV.`);
    }

    const [col1, col2] = columns;

    // Skip header row
    if (
      i === 0 &&
      col1.toLowerCase() === "nationality" &&
      col2.toLowerCase().replace(/\s+/g, "_") === "currency_code"
    ) {
      continue;
    }

    const nationality = col1;
    const currencyCode = col2.toUpperCase();

    if (!nationality || !/^[A-Z]{3}$/.test(currencyCode)) {
      throw new Error(`Invalid nationality or currency code at line ${i + 1}.`);
    }

    const key = nationality.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    items.push({
      nationality,
      currencyCode,
      currencySymbol: getCurrencySymbol(currencyCode),
    });
  }

  if (items.length === 0) {
    throw new Error("No valid nationality entries found in CSV.");
  }

  return items;
}

export async function loadNationalityCurrencyList(): Promise<NationalityLoadResult> {
  try {
    const raw = await readFile(CSV_FILE_PATH, "utf8");
    const items = parseCsvContent(raw);
    return { items, error: null };
  } catch (err) {
    console.error("Failed to load nationality_currency_list.csv:", err);
    return {
      items: [],
      error:
        "Unable to load the nationality list right now. Please try again shortly.",
    };
  }
}

export function findNationalityOption(
  items: NationalityCurrencyOption[],
  nationality: string
): NationalityCurrencyOption | undefined {
  const target = nationality.trim().toLowerCase();
  if (!target) return undefined;
  return items.find((item) => item.nationality.toLowerCase() === target);
}

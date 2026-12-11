import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export interface GiftCodeEntry {
  id: string;
  code: string;
  balance: number;
  email: string;
  createdAt: string;
}

const CODES_FILE = path.join(process.cwd(), "data", "codes.json");

let writeQueue: Promise<void> = Promise.resolve();

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export function normalizeGiftCode(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

export async function readCodes(): Promise<GiftCodeEntry[]> {
  try {
    const raw = await fs.readFile(CODES_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    throw err;
  }
}

async function writeCodes(entries: GiftCodeEntry[]): Promise<void> {
  await fs.mkdir(path.dirname(CODES_FILE), { recursive: true });
  const tempFile = `${CODES_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(entries, null, 2), "utf-8");
  await fs.rename(tempFile, CODES_FILE);
}

export async function addCodeEntry(
  rawCode: string,
  balance: number,
  email = ""
): Promise<GiftCodeEntry> {
  return enqueueWrite(async () => {
    const entries = await readCodes();
    const record: GiftCodeEntry = {
      id: crypto.randomUUID(),
      code: normalizeGiftCode(rawCode),
      balance,
      email: email.trim().toLowerCase(),
      createdAt: new Date().toISOString(),
    };
    entries.unshift(record);
    await writeCodes(entries);
    return record;
  });
}

export async function deleteCodeEntry(id: string): Promise<boolean> {
  return enqueueWrite(async () => {
    const entries = await readCodes();
    const filtered = entries.filter((entry) => entry.id !== id);
    if (filtered.length === entries.length) {
      return false;
    }
    await writeCodes(filtered);
    return true;
  });
}

export async function clearCodeEntries(): Promise<void> {
  return enqueueWrite(async () => {
    await writeCodes([]);
  });
}

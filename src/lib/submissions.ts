import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export type CardDesign = "obsidian" | "silver" | "graphite" | "pearl";
export type DeliveryMethod = "email" | "physical";

export interface GiftSubmission {
  id: string;
  design: CardDesign;
  amount: number;
  delivery: DeliveryMethod;
  recipientName: string;
  recipientEmail: string;
  senderName: string;
  message: string;
  createdAt: string;
}

export interface NewGiftSubmission {
  design: CardDesign;
  amount: number;
  delivery: DeliveryMethod;
  recipientName: string;
  recipientEmail: string;
  senderName: string;
  message?: string;
}

const DATA_FILE = path.join(process.cwd(), "data", "submissions.json");

// Serialize writes in-process so concurrent submissions never interleave or corrupt JSON.
let writeQueue: Promise<void> = Promise.resolve();

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export async function readSubmissions(): Promise<GiftSubmission[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    throw err;
  }
}

async function writeSubmissions(entries: GiftSubmission[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(entries, null, 2), "utf-8");
  await fs.rename(tempFile, DATA_FILE);
}

export async function addSubmission(
  input: NewGiftSubmission
): Promise<GiftSubmission> {
  return enqueueWrite(async () => {
    const entries = await readSubmissions();
    const record: GiftSubmission = {
      id: crypto.randomUUID(),
      design: input.design,
      amount: input.amount,
      delivery: input.delivery,
      recipientName: input.recipientName.trim(),
      recipientEmail: input.recipientEmail.trim().toLowerCase(),
      senderName: input.senderName.trim(),
      message: (input.message ?? "").trim(),
      createdAt: new Date().toISOString(),
    };
    entries.unshift(record);
    await writeSubmissions(entries);
    return record;
  });
}

export async function deleteSubmission(id: string): Promise<boolean> {
  return enqueueWrite(async () => {
    const entries = await readSubmissions();
    const filtered = entries.filter((entry) => entry.id !== id);
    if (filtered.length === entries.length) {
      return false;
    }
    await writeSubmissions(filtered);
    return true;
  });
}

export async function clearSubmissions(): Promise<void> {
  return enqueueWrite(async () => {
    await writeSubmissions([]);
  });
}

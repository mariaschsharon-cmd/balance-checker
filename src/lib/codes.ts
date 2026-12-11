import crypto from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { giftCodes } from "@/lib/db/schema";

export interface GiftCodeEntry {
  id: string;
  code: string;
  balance: number;
  email: string;
  createdAt: string;
}

export function normalizeGiftCode(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

export async function readCodes(): Promise<GiftCodeEntry[]> {
  const rows = await getDb()
    .select()
    .from(giftCodes)
    .orderBy(desc(giftCodes.createdAt));

  return rows.map((row) => ({
    id: row.id,
    code: row.code,
    balance: row.balance,
    email: row.email,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function addCodeEntry(
  rawCode: string,
  balance: number,
  email = ""
): Promise<GiftCodeEntry> {
  const record: GiftCodeEntry = {
    id: crypto.randomUUID(),
    code: normalizeGiftCode(rawCode),
    balance,
    email: email.trim().toLowerCase(),
    createdAt: new Date().toISOString(),
  };
  await getDb().insert(giftCodes).values({
    id: record.id,
    code: record.code,
    balance: record.balance,
    email: record.email,
    createdAt: new Date(record.createdAt),
  });
  return record;
}

export async function deleteCodeEntry(id: string): Promise<boolean> {
  if (!isUuid(id)) return false;
  const deleted = await getDb()
    .delete(giftCodes)
    .where(eq(giftCodes.id, id))
    .returning({ id: giftCodes.id });
  return deleted.length > 0;
}

export async function clearCodeEntries(): Promise<void> {
  await getDb().delete(giftCodes);
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

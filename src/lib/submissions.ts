import crypto from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { giftSubmissions } from "@/lib/db/schema";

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

export async function readSubmissions(): Promise<GiftSubmission[]> {
  const rows = await getDb()
    .select()
    .from(giftSubmissions)
    .orderBy(desc(giftSubmissions.createdAt));

  return rows.map((row) => ({
    id: row.id,
    design: row.design,
    amount: row.amount,
    delivery: row.delivery,
    recipientName: row.recipientName,
    recipientEmail: row.recipientEmail,
    senderName: row.senderName,
    message: row.message,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function addSubmission(
  input: NewGiftSubmission
): Promise<GiftSubmission> {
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
  await getDb().insert(giftSubmissions).values({
    ...record,
    createdAt: new Date(record.createdAt),
  });
  return record;
}

export async function deleteSubmission(id: string): Promise<boolean> {
  if (!isUuid(id)) return false;
  const deleted = await getDb()
    .delete(giftSubmissions)
    .where(eq(giftSubmissions.id, id))
    .returning({ id: giftSubmissions.id });
  return deleted.length > 0;
}

export async function clearSubmissions(): Promise<void> {
  await getDb().delete(giftSubmissions);
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

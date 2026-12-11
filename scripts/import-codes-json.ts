import { loadEnvConfig } from "@next/env";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getDb } from "../src/lib/db";
import { giftCodes } from "../src/lib/db/schema";

interface LegacyCodeEntry {
  id: string;
  code: string;
  balance: number;
  email: string;
  createdAt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseCodeEntries(value: unknown): LegacyCodeEntry[] {
  if (!Array.isArray(value)) {
    throw new Error("data/codes.json must contain an array.");
  }

  return value.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`Code record ${index + 1} must be an object.`);
    }

    const { id, code, balance, email, createdAt } = item;
    if (
      typeof id !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        id
      ) ||
      typeof code !== "string" ||
      code.length !== 16 ||
      typeof balance !== "number" ||
      !Number.isFinite(balance) ||
      typeof email !== "string" ||
      typeof createdAt !== "string" ||
      Number.isNaN(Date.parse(createdAt))
    ) {
      throw new Error(`Code record ${index + 1} has invalid fields.`);
    }

    return { id, code, balance, email, createdAt };
  });
}

async function main() {
  loadEnvConfig(process.cwd());
  const contents = await readFile(join(process.cwd(), "data", "codes.json"), "utf8");
  const records = parseCodeEntries(JSON.parse(contents));

  if (records.length === 0) {
    console.log("No code records found to import.");
    return;
  }

  const inserted = await getDb()
    .insert(giftCodes)
    .values(
      records.map((record) => ({
        ...record,
        createdAt: new Date(record.createdAt),
      }))
    )
    .onConflictDoNothing({ target: giftCodes.id })
    .returning({ id: giftCodes.id });

  console.log(
    `Imported ${inserted.length} of ${records.length} code records; existing IDs were skipped.`
  );
}

main().catch((error: unknown) => {
  console.error("Could not import code records from data/codes.json.");
  console.error(error instanceof Error ? error.message : "Unknown error.");
  process.exitCode = 1;
});

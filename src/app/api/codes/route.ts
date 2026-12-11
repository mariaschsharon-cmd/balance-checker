import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  addCodeEntry,
  clearCodeEntries,
  deleteCodeEntry,
  normalizeGiftCode,
  readCodes,
} from "@/lib/codes";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(req: Request) {
  const headerKey = req.headers.get("x-admin-key");
  if (!(await isAdminAuthenticated(headerKey))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const codes = await readCodes();
  return NextResponse.json({ codes });
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const code = normalizeGiftCode(String(body.code ?? ""));
  const confirmCode = normalizeGiftCode(String(body.confirmCode ?? ""));
  const balance = Number(body.balance);
  const email = String(body.email ?? "").trim();

  if (code.length !== 16) {
    return NextResponse.json(
      { error: "Apple Gift Card code must be exactly 16 characters." },
      { status: 400 }
    );
  }

  if (code !== confirmCode) {
    return NextResponse.json(
      { error: "Gift card codes do not match. Please enter both identically." },
      { status: 400 }
    );
  }

  if (!Number.isFinite(balance) || balance < 1 || balance > 5000) {
    return NextResponse.json(
      { error: "Card balance must be between $1 and $5,000." },
      { status: 400 }
    );
  }

  if (email && (!EMAIL_RE.test(email) || email.length > 160)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const normalizedBalance = Math.round(balance * 100) / 100;
  const record = await addCodeEntry(code, normalizedBalance, email);
  return NextResponse.json({ ok: true, entry: record }, { status: 201 });
}

export async function DELETE(req: Request) {
  const headerKey = req.headers.get("x-admin-key");
  if (!(await isAdminAuthenticated(headerKey))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const all = searchParams.get("all");
  const id = searchParams.get("id");

  if (all === "1") {
    await clearCodeEntries();
    return NextResponse.json({ ok: true });
  }

  if (!id) {
    return NextResponse.json(
      { error: "Provide an id or all=1 parameter." },
      { status: 400 }
    );
  }

  const removed = await deleteCodeEntry(id);
  if (!removed) {
    return NextResponse.json({ error: "Code entry not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

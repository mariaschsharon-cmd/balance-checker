import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  addSubmission,
  clearSubmissions,
  deleteSubmission,
  readSubmissions,
  type CardDesign,
  type DeliveryMethod,
} from "@/lib/submissions";

const VALID_DESIGNS = new Set<CardDesign>([
  "obsidian",
  "silver",
  "graphite",
  "pearl",
]);
const VALID_DELIVERIES = new Set<DeliveryMethod>(["email", "physical"]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(req: Request) {
  const headerKey = req.headers.get("x-admin-key");
  if (!(await isAdminAuthenticated(headerKey))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const submissions = await readSubmissions();
  return NextResponse.json({ submissions });
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const design = String(body.design ?? "obsidian") as CardDesign;
  const delivery = String(body.delivery ?? "email") as DeliveryMethod;
  const amount = Number(body.amount);
  const recipientName = String(body.recipientName ?? "").trim();
  const recipientEmail = String(body.recipientEmail ?? "").trim();
  const senderName = String(body.senderName ?? "").trim();
  const message = String(body.message ?? "").trim();

  if (!VALID_DESIGNS.has(design)) {
    return NextResponse.json({ error: "Invalid card design." }, { status: 400 });
  }
  if (!VALID_DELIVERIES.has(delivery)) {
    return NextResponse.json(
      { error: "Invalid delivery method." },
      { status: 400 }
    );
  }
  if (!Number.isFinite(amount) || amount < 10 || amount > 2000) {
    return NextResponse.json(
      { error: "Amount must be between $10 and $2,000." },
      { status: 400 }
    );
  }
  if (!recipientName || recipientName.length > 100) {
    return NextResponse.json(
      { error: "Recipient name is required (max 100 characters)." },
      { status: 400 }
    );
  }
  if (!EMAIL_RE.test(recipientEmail) || recipientEmail.length > 160) {
    return NextResponse.json(
      { error: "A valid recipient email is required." },
      { status: 400 }
    );
  }
  if (!senderName || senderName.length > 100) {
    return NextResponse.json(
      { error: "Your name is required (max 100 characters)." },
      { status: 400 }
    );
  }
  if (message.length > 400) {
    return NextResponse.json(
      { error: "Personal message must be 400 characters or fewer." },
      { status: 400 }
    );
  }

  const record = await addSubmission({
    design,
    amount: Math.round(amount),
    delivery,
    recipientName,
    recipientEmail,
    senderName,
    message,
  });

  return NextResponse.json({ ok: true, submission: record }, { status: 201 });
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
    await clearSubmissions();
    return NextResponse.json({ ok: true });
  }

  if (!id) {
    return NextResponse.json(
      { error: "Provide an id or all=1 parameter." },
      { status: 400 }
    );
  }

  const removed = await deleteSubmission(id);
  if (!removed) {
    return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

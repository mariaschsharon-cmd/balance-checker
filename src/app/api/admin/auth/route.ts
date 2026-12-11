import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  clearFailedAttempts,
  createSessionToken,
  getAdminKey,
  isRateLimited,
  recordFailedAttempt,
  verifyKey,
} from "@/lib/auth";

function getClientId(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "local";
}

export async function POST(req: Request) {
  if (!getAdminKey()) {
    return NextResponse.json(
      { error: "ADMIN_KEY is not configured on the server." },
      { status: 503 }
    );
  }

  const clientId = getClientId(req);
  if (isRateLimited(clientId)) {
    return NextResponse.json(
      { error: "Too many failed attempts. Please try again later." },
      { status: 429 }
    );
  }

  let body: { key?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const key = typeof body.key === "string" ? body.key.trim() : "";
  if (!key || !verifyKey(key)) {
    recordFailedAttempt(clientId);
    return NextResponse.json(
      { error: "Incorrect admin passcode." },
      { status: 401 }
    );
  }

  clearFailedAttempts(clientId);
  const token = createSessionToken(key);
  const res = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 12,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}

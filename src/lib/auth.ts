import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "apple_gift_admin_session";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

export function getAdminKey(): string | null {
  const key = process.env.ADMIN_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

export function createSessionToken(key: string): string {
  return crypto
    .createHmac("sha256", key)
    .update("apple-gift-admin-v1")
    .digest("hex");
}

export function verifyKey(candidate: string): boolean {
  const expected = getAdminKey();
  if (!expected) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifySessionToken(token?: string): boolean {
  if (!token) return false;
  const expectedKey = getAdminKey();
  if (!expectedKey) return false;
  const expected = createSessionToken(expectedKey);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isAdminAuthenticated(
  headerKey?: string | null
): Promise<boolean> {
  if (headerKey && verifyKey(headerKey)) {
    return true;
  }
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(sessionCookie);
}

export function isRateLimited(clientId: string): boolean {
  const now = Date.now();
  const entry = failedAttempts.get(clientId);
  if (!entry) return false;
  if (now > entry.resetAt) {
    failedAttempts.delete(clientId);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

export function recordFailedAttempt(clientId: string): void {
  const now = Date.now();
  const entry = failedAttempts.get(clientId);
  if (!entry || now > entry.resetAt) {
    failedAttempts.set(clientId, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  entry.count += 1;
}

export function clearFailedAttempts(clientId: string): void {
  failedAttempts.delete(clientId);
}

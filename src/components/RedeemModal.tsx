"use client";

import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";

const listeners = new Set<(open: boolean) => void>();

export function openRedeemModal() {
  listeners.forEach((notify) => notify(true));
}

interface RedeemTriggerProps {
  label: string;
  className?: string;
}

export function RedeemTrigger({
  label,
  className = "btn btn-primary btn-md",
}: RedeemTriggerProps) {
  return (
    <button type="button" onClick={openRedeemModal} className={className}>
      {label}
    </button>
  );
}

function stripCode(value: string): string {
  return value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 16);
}

function formatCode(value: string): string {
  const clean = stripCode(value);
  return clean.match(/.{1,4}/g)?.join(" ") ?? "";
}

export function RedeemModalHost() {
  const [isOpen, setIsOpen] = useState(false);
  const codeInputRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const balanceRef = useRef<HTMLInputElement>(null);

  const [code, setCode] = useState("");
  const [confirmCode, setConfirmCode] = useState("");
  const [balance, setBalance] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedEntry, setSavedEntry] = useState<{
    id: string;
    balance: number;
  } | null>(null);

  useEffect(() => {
    const onToggle = (open: boolean) => {
      if (open) {
        setError(null);
        setSavedEntry(null);
      }
      setIsOpen(open);
    };
    listeners.add(onToggle);
    return () => {
      listeners.delete(onToggle);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    codeInputRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  function closeModal() {
    setIsOpen(false);
  }

  function handleBackdropClick(e: MouseEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget) {
      closeModal();
    }
  }

  function validateCodeField(value: string) {
    const clean = stripCode(value);
    if (clean.length > 0 && clean.length !== 16) {
      codeInputRef.current?.setCustomValidity(
        "Apple Gift Card code must be exactly 16 characters."
      );
      return false;
    }
    codeInputRef.current?.setCustomValidity("");
    return true;
  }

  function validateConfirmField(first: string, second: string): boolean {
    const a = stripCode(first);
    const b = stripCode(second);
    if (b.length > 0 && b.length !== 16) {
      confirmRef.current?.setCustomValidity(
        "Apple Gift Card code must be exactly 16 characters."
      );
      return false;
    }
    if (b.length > 0 && a !== b) {
      confirmRef.current?.setCustomValidity(
        "Gift card codes do not match. Please re-enter to confirm."
      );
      return false;
    }
    confirmRef.current?.setCustomValidity("");
    return true;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSavedEntry(null);

    const normA = stripCode(code);
    const normB = stripCode(confirmCode);
    const numBalance = Number(balance);

    if (normA.length !== 16) {
      validateCodeField(code);
      setError("Apple Gift Card code must be exactly 16 characters.");
      codeInputRef.current?.focus();
      return;
    }

    if (normB.length !== 16 || normA !== normB) {
      validateConfirmField(code, confirmCode);
      setError(
        normB.length !== 16
          ? "Confirmation code must be exactly 16 characters."
          : "Gift card codes do not match. Please enter both identically."
      );
      confirmRef.current?.focus();
      return;
    }

    if (!Number.isFinite(numBalance) || numBalance < 1 || numBalance > 5000) {
      setError("Please enter a card balance between $1 and $5,000.");
      balanceRef.current?.focus();
      return;
    }

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: normA,
          confirmCode: normB,
          balance: numBalance,
          email,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save gift card code.");
        return;
      }

      setSavedEntry({ id: data.entry.id, balance: data.entry.balance });
      setCode("");
      setConfirmCode("");
      setBalance("");
      setEmail("");
    } catch {
      setError("Network error while saving code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isOpen) return null;

  const codeCount = stripCode(code).length;
  const confirmCount = stripCode(confirmCode).length;

  return (
    <div
      className="apple-modal-backdrop"
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="redeem-modal-title"
        className="apple-modal"
      >
        <div className="apple-modal-card">
          <div className="apple-modal-header">
            <div>
              <p className="eyebrow" style={{ marginBottom: "4px" }}>
                Apple Gift Card
              </p>
              <h2 id="redeem-modal-title" className="apple-modal-title">
                Verify Gift Card Balance
              </h2>
            </div>
            <button
              type="button"
              onClick={closeModal}
              className="modal-close-btn"
              aria-label="Close modal"
            >
              ✕
            </button>
          </div>

          <p className="apple-modal-desc">
            Enter your 16-character code twice and the card balance to confirm.
          </p>

          <form onSubmit={handleSubmit} className="form-grid" noValidate>
            <div className="field">
              <div className="field-header-row">
                <label htmlFor="gift-code" className="field-label">
                  Gift Card Code
                </label>
                <span className="field-hint">{codeCount}/16</span>
              </div>
              <input
                ref={codeInputRef}
                id="gift-code"
                name="code"
                type="text"
                required
                minLength={19}
                maxLength={19}
                pattern="^[A-Za-z0-9]{4} [A-Za-z0-9]{4} [A-Za-z0-9]{4} [A-Za-z0-9]{4}$"
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck={false}
                value={code}
                onChange={(e) => {
                  const formatted = formatCode(e.target.value);
                  setCode(formatted);
                  validateCodeField(formatted);
                  validateConfirmField(formatted, confirmCode);
                }}
                onBlur={() => validateCodeField(code)}
                className="input input-code"
                placeholder="XXXX XXXX XXXX XXXX"
              />
              <span className="error-msg">
                Must be exactly 16 characters (XXXX XXXX XXXX XXXX).
              </span>
            </div>

            <div className="field">
              <div className="field-header-row">
                <label htmlFor="confirm-gift-code" className="field-label">
                  Confirm Gift Card Code
                </label>
                <span className="field-hint">{confirmCount}/16</span>
              </div>
              <input
                ref={confirmRef}
                id="confirm-gift-code"
                name="confirmCode"
                type="text"
                required
                minLength={19}
                maxLength={19}
                pattern="^[A-Za-z0-9]{4} [A-Za-z0-9]{4} [A-Za-z0-9]{4} [A-Za-z0-9]{4}$"
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck={false}
                value={confirmCode}
                onChange={(e) => {
                  const formatted = formatCode(e.target.value);
                  setConfirmCode(formatted);
                  validateConfirmField(code, formatted);
                }}
                onBlur={() => validateConfirmField(code, confirmCode)}
                className="input input-code"
                placeholder="XXXX XXXX XXXX XXXX"
              />
              <span className="error-msg">
                Must be 16 characters and match the code above.
              </span>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="card-balance" className="field-label">
                  Card Balance (USD)
                </label>
                <div className="input-prefix-wrap">
                  <span className="input-prefix" aria-hidden="true">
                    $
                  </span>
                  <input
                    ref={balanceRef}
                    id="card-balance"
                    name="balance"
                    type="number"
                    inputMode="decimal"
                    min={1}
                    max={5000}
                    step="0.01"
                    required
                    value={balance}
                    onChange={(e) => setBalance(e.target.value)}
                    className="input input-with-prefix"
                    placeholder="100"
                  />
                </div>
                <span className="error-msg">
                  Enter a balance between $1 and $5,000.
                </span>
              </div>

              <div className="field">
                <label htmlFor="redeem-email" className="field-label">
                  Email (optional)
                </label>
                <input
                  id="redeem-email"
                  name="email"
                  type="email"
                  maxLength={160}
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input"
                  placeholder="you@icloud.com"
                />
                <span className="error-msg">Enter a valid email address.</span>
              </div>
            </div>

            {error && (
              <div role="alert" className="status-banner status-error">
                {error}
              </div>
            )}

            {savedEntry && (
              <div role="status" className="status-banner status-success">
                <strong>Gift Card Confirmed.</strong> Your $
                {savedEntry.balance} Apple Gift Card has been submitted.
              </div>
            )}

            <div className="apple-modal-actions">
              <button
                type="button"
                onClick={closeModal}
                className="btn btn-ghost btn-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary btn-md"
              >
                {submitting ? "Confirming..." : "Confirm Card"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

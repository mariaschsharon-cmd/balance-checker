"use client";

import { useState, type FormEvent } from "react";
import type { CardDesign, DeliveryMethod } from "@/lib/submissions";
import { GiftCardVisual } from "./GiftCardVisual";

const PRESET_AMOUNTS = [25, 50, 100, 250];
const DESIGNS: { id: CardDesign; label: string }[] = [
  { id: "obsidian", label: "Obsidian" },
  { id: "silver", label: "Silver" },
  { id: "graphite", label: "Graphite" },
  { id: "pearl", label: "Pearl" },
];

export function GiftOrderForm() {
  const [design, setDesign] = useState<CardDesign>("obsidian");
  const [amount, setAmount] = useState<number>(100);
  const [isCustomAmount, setIsCustomAmount] = useState(false);
  const [customAmount, setCustomAmount] = useState("150");
  const [delivery, setDelivery] = useState<DeliveryMethod>("email");
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    id: string;
    recipientName: string;
    amount: number;
    design: string;
  } | null>(null);

  const effectiveAmount = isCustomAmount
    ? Number(customAmount) || 0
    : amount;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setReceipt(null);

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          design,
          amount: effectiveAmount,
          delivery,
          recipientName,
          recipientEmail,
          senderName,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save gift card request.");
        return;
      }

      setReceipt({
        id: data.submission.id,
        recipientName: data.submission.recipientName,
        amount: data.submission.amount,
        design: data.submission.design,
      });
      setRecipientName("");
      setRecipientEmail("");
      setSenderName("");
      setMessage("");
    } catch {
      setError("Network error while saving your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="buy-grid">
      <div className="preview-box">
        <GiftCardVisual
          design={design}
          amount={effectiveAmount >= 10 ? effectiveAmount : undefined}
          label={`Selected ${design} Apple Gift Card preview`}
        />
        <p className="field-hint" style={{ textAlign: "center", margin: 0 }}>
          Live preview updates as you choose a finish and amount.
        </p>
      </div>

      <div className="order-card">
        <form onSubmit={handleSubmit} className="form-grid" noValidate>
          <fieldset className="chip-fieldset">
            <legend className="chip-legend">1. Choose a finish</legend>
            <div className="chip-group">
              {DESIGNS.map((item) => (
                <div key={item.id} className="chip-option">
                  <input
                    type="radio"
                    id={`design-${item.id}`}
                    name="design"
                    value={item.id}
                    checked={design === item.id}
                    onChange={() => setDesign(item.id)}
                    className="chip-input"
                  />
                  <label htmlFor={`design-${item.id}`} className="chip-label">
                    {item.label}
                  </label>
                </div>
              ))}
            </div>
          </fieldset>

          <fieldset className="chip-fieldset">
            <legend className="chip-legend">2. Select an amount</legend>
            <div className="chip-group">
              {PRESET_AMOUNTS.map((val) => (
                <div key={val} className="chip-option">
                  <input
                    type="radio"
                    id={`amount-${val}`}
                    name="amountPreset"
                    value={val}
                    checked={!isCustomAmount && amount === val}
                    onChange={() => {
                      setIsCustomAmount(false);
                      setAmount(val);
                    }}
                    className="chip-input"
                  />
                  <label htmlFor={`amount-${val}`} className="chip-label">
                    ${val}
                  </label>
                </div>
              ))}
              <div className="chip-option">
                <input
                  type="radio"
                  id="amount-custom"
                  name="amountPreset"
                  value="custom"
                  checked={isCustomAmount}
                  onChange={() => setIsCustomAmount(true)}
                  className="chip-input"
                />
                <label htmlFor="amount-custom" className="chip-label">
                  Custom
                </label>
              </div>
            </div>
          </fieldset>

          {isCustomAmount && (
            <div className="field">
              <label htmlFor="custom-amount" className="field-label">
                Custom amount ($10 – $2,000)
              </label>
              <input
                id="custom-amount"
                name="customAmount"
                type="number"
                min={10}
                max={2000}
                required
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="input"
              />
              <span className="error-msg">
                Enter an amount between $10 and $2,000.
              </span>
            </div>
          )}

          <fieldset className="chip-fieldset">
            <legend className="chip-legend">3. Delivery method</legend>
            <div className="chip-group">
              <div className="chip-option">
                <input
                  type="radio"
                  id="delivery-email"
                  name="delivery"
                  value="email"
                  checked={delivery === "email"}
                  onChange={() => setDelivery("email")}
                  className="chip-input"
                />
                <label htmlFor="delivery-email" className="chip-label">
                  Email (Instant)
                </label>
              </div>
              <div className="chip-option">
                <input
                  type="radio"
                  id="delivery-physical"
                  name="delivery"
                  value="physical"
                  checked={delivery === "physical"}
                  onChange={() => setDelivery("physical")}
                  className="chip-input"
                />
                <label htmlFor="delivery-physical" className="chip-label">
                  Physical Card
                </label>
              </div>
            </div>
          </fieldset>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="recipient-name" className="field-label">
                Recipient name
              </label>
              <input
                id="recipient-name"
                name="recipientName"
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="input"
                placeholder="Alex Rivera"
              />
              <span className="error-msg">Please enter the recipient name.</span>
            </div>

            <div className="field">
              <label htmlFor="recipient-email" className="field-label">
                Recipient email
              </label>
              <input
                id="recipient-email"
                name="recipientEmail"
                type="email"
                required
                maxLength={160}
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                className="input"
                placeholder="alex@example.com"
              />
              <span className="error-msg">
                Enter a valid email address (e.g. alex@example.com).
              </span>
            </div>
          </div>

          <div className="field">
            <label htmlFor="sender-name" className="field-label">
              From (your name)
            </label>
            <input
              id="sender-name"
              name="senderName"
              type="text"
              required
              maxLength={100}
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="input"
              placeholder="Jordan Lee"
            />
            <span className="error-msg">Please enter your name.</span>
          </div>

          <div className="field">
            <label htmlFor="gift-message" className="field-label">
              Personal message (optional)
            </label>
            <textarea
              id="gift-message"
              name="message"
              maxLength={400}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="textarea"
              placeholder="Enjoy something special on Apple."
            />
          </div>

          {error && (
            <div role="alert" className="status-banner status-error">
              {error}
            </div>
          )}

          {receipt && (
            <div role="status" className="status-banner status-success">
              <strong>Saved for testing.</strong> Gift card for{" "}
              <strong>{receipt.recipientName}</strong> (${receipt.amount},{" "}
              {receipt.design}) was recorded with ID{" "}
              <code>{receipt.id.slice(0, 8)}</code>.
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary btn-lg"
          >
            {submitting
              ? "Saving request..."
              : `Send $${effectiveAmount >= 10 ? effectiveAmount : 0} Gift Card`}
          </button>
        </form>
      </div>
    </div>
  );
}

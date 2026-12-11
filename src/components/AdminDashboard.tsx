"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { GiftCodeEntry } from "@/lib/codes";
import type { GiftSubmission } from "@/lib/submissions";

interface AdminDashboardProps {
  authenticated: boolean;
  initialSubmissions: GiftSubmission[];
  initialCodes: GiftCodeEntry[];
}

type SelectedItem =
  | { kind: "code"; item: GiftCodeEntry }
  | { kind: "order"; item: GiftSubmission };

function formatCodeDisplay(raw: string): string {
  return raw.match(/.{1,4}/g)?.join(" ") ?? raw;
}

export function AdminDashboard({
  authenticated,
  initialSubmissions,
  initialCodes,
}: AdminDashboardProps) {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<"codes" | "orders">("codes");
  const [submissions, setSubmissions] =
    useState<GiftSubmission[]>(initialSubmissions);
  const [codes, setCodes] = useState<GiftCodeEntry[]>(initialCodes);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selected, setSelected] = useState<SelectedItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSubmissions(initialSubmissions);
    setCodes(initialCodes);
  }, [initialSubmissions, initialCodes]);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid key code.");
        return;
      }
      setPasscode("");
      router.refresh();
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.refresh();
  }

  async function handleDeleteOrder(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/submissions?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSubmissions((prev) => prev.filter((item) => item.id !== id));
        if (selected?.kind === "order" && selected.item.id === id) {
          setSelected(null);
        }
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteCode(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/codes?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCodes((prev) => prev.filter((item) => item.id !== id));
        if (selected?.kind === "code" && selected.item.id === id) {
          setSelected(null);
        }
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleClearAll() {
    if (!window.confirm("Clear all saved test submissions and codes?")) return;
    setBusyId("ALL");
    try {
      const [resSub, resCode] = await Promise.all([
        fetch("/api/submissions?all=1", { method: "DELETE" }),
        fetch("/api/codes?all=1", { method: "DELETE" }),
      ]);
      if (resSub.ok) setSubmissions([]);
      if (resCode.ok) setCodes([]);
      setSelected(null);
    } finally {
      setBusyId(null);
    }
  }

  function handleExportJson() {
    const blob = new Blob(
      [JSON.stringify({ codes, submissions }, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "apple-gift-admin-export.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCopyCode(id: string, rawCode: string) {
    try {
      await navigator.clipboard.writeText(formatCodeDisplay(rawCode));
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {}
  }

  if (!authenticated) {
    return (
      <main className="admin-shell">
        <div className="container">
          <div className="admin-card admin-auth-wrap">
            <p className="eyebrow">Admin Access</p>
            <h1
              style={{
                margin: "0 0 8px",
                fontSize: "26px",
                fontWeight: 600,
                letterSpacing: "-0.025em",
              }}
            >
              Enter key code
            </h1>
            <p
              style={{
                margin: "0 0 24px",
                fontSize: "14px",
                color: "var(--ink-secondary)",
              }}
            >
              Protected testing dashboard for saved Apple Gift Card records.
            </p>

            <form onSubmit={handleLogin} className="form-grid">
              <div className="field">
                <label htmlFor="admin-key" className="field-label">
                  Admin key code
                </label>
                <input
                  id="admin-key"
                  name="key"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="input"
                  placeholder="Enter admin key"
                />
              </div>

              {authError && (
                <div role="alert" className="status-banner status-error">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="btn btn-dark btn-lg"
              >
                {authLoading ? "Verifying..." : "Unlock Admin"}
              </button>
            </form>

            <div style={{ marginTop: "20px", fontSize: "13px" }}>
              <Link href="/" style={{ color: "var(--accent)" }}>
                ← Back to Gift Card page
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const totalCodeBalance = codes.reduce(
    (sum, item) => sum + (typeof item.balance === "number" ? item.balance : 0),
    0
  );

  return (
    <main className="admin-shell">
      <div className="container">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
          }}
        >
          <div>
            <p className="eyebrow" style={{ marginBottom: "4px" }}>
              Testing Phase • Local JSON Store
            </p>
            <h1
              style={{
                margin: 0,
                fontSize: "30px",
                fontWeight: 600,
                letterSpacing: "-0.025em",
              }}
            >
              Admin Portal
            </h1>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            <Link href="/" className="btn btn-ghost btn-sm">
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleExportJson}
              className="btn btn-ghost btn-sm"
              disabled={submissions.length === 0 && codes.length === 0}
            >
              Export JSON
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="btn btn-ghost btn-sm"
              disabled={
                (submissions.length === 0 && codes.length === 0) ||
                busyId === "ALL"
              }
            >
              Clear All
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-dark btn-sm"
            >
              Lock
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-tile">
            <div className="stat-label">Verified Codes</div>
            <div className="stat-value">{codes.length}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Total Card Balance</div>
            <div className="stat-value">
              ${totalCodeBalance.toLocaleString()}
            </div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Card Orders</div>
            <div className="stat-value">{submissions.length}</div>
          </div>
        </div>

        {/* Single-view segmented switch */}
        <div
          role="tablist"
          aria-label="Admin data views"
          style={{
            display: "inline-flex",
            padding: "4px",
            borderRadius: "var(--radius-pill)",
            background: "var(--bg)",
            border: "1px solid var(--border)",
            marginBottom: "18px",
            gap: "4px",
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "codes"}
            onClick={() => setActiveTab("codes")}
            className={`btn btn-sm ${
              activeTab === "codes" ? "btn-dark" : "btn-ghost"
            }`}
            style={{ border: 0 }}
          >
            Verified Codes ({codes.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "orders"}
            onClick={() => setActiveTab("orders")}
            className={`btn btn-sm ${
              activeTab === "orders" ? "btn-dark" : "btn-ghost"
            }`}
            style={{ border: 0 }}
          >
            Card Orders ({submissions.length})
          </button>
        </div>

        {activeTab === "codes" && (
          <>
            {codes.length === 0 ? (
              <div
                className="admin-card"
                style={{ textAlign: "center", padding: "56px 24px" }}
              >
                <p
                  style={{
                    margin: "0 0 8px",
                    fontSize: "17px",
                    fontWeight: 500,
                  }}
                >
                  No gift card codes submitted yet
                </p>
                <p
                  style={{
                    margin: "0 0 20px",
                    fontSize: "14px",
                    color: "var(--ink-secondary)",
                  }}
                >
                  Submit a code through the modal on the landing page to inspect
                  it here.
                </p>
                <Link href="/" className="btn btn-primary btn-sm">
                  Open Storefront
                </Link>
              </div>
            ) : (
              <div
                tabIndex={0}
                role="region"
                aria-labelledby="codes-caption"
                className="table-wrapper"
              >
                <table className="data-table">
                  <caption id="codes-caption" className="visually-hidden">
                    Saved Apple Gift Card codes
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Code (Confirmed x2)</th>
                      <th scope="col">Balance</th>
                      <th scope="col">Email</th>
                      <th scope="col">Submitted</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {codes.map((item) => (
                      <tr key={item.id}>
                        <th
                          scope="row"
                          style={{
                            fontVariantNumeric: "tabular-nums",
                            letterSpacing: "0.06em",
                            fontWeight: 600,
                          }}
                        >
                          {formatCodeDisplay(item.code)}
                        </th>
                        <td style={{ fontWeight: 600 }}>
                          {typeof item.balance === "number"
                            ? `$${item.balance.toLocaleString()}`
                            : "—"}
                        </td>
                        <td>{item.email || "—"}</td>
                        <td style={{ whiteSpace: "nowrap", fontSize: "12px" }}>
                          {new Date(item.createdAt).toLocaleString()}
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              type="button"
                              onClick={() =>
                                setSelected({ kind: "code", item })
                              }
                              className="btn btn-ghost btn-sm"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCode(item.id)}
                              disabled={busyId === item.id}
                              className="btn btn-ghost btn-sm"
                            >
                              {busyId === item.id ? "..." : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {activeTab === "orders" && (
          <>
            {submissions.length === 0 ? (
              <div
                className="admin-card"
                style={{ textAlign: "center", padding: "56px 24px" }}
              >
                <p
                  style={{
                    margin: "0 0 8px",
                    fontSize: "17px",
                    fontWeight: 500,
                  }}
                >
                  No card orders recorded yet
                </p>
                <p
                  style={{
                    margin: "0 0 20px",
                    fontSize: "14px",
                    color: "var(--ink-secondary)",
                  }}
                >
                  Submit an order in the #buy section to inspect it here.
                </p>
                <Link href="/#buy" className="btn btn-primary btn-sm">
                  Create test order
                </Link>
              </div>
            ) : (
              <div
                tabIndex={0}
                role="region"
                aria-labelledby="submissions-caption"
                className="table-wrapper"
              >
                <table className="data-table">
                  <caption id="submissions-caption" className="visually-hidden">
                    Saved Apple Gift Card orders
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Recipient</th>
                      <th scope="col">Finish</th>
                      <th scope="col">Amount</th>
                      <th scope="col">Delivery</th>
                      <th scope="col">Created</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((item) => (
                      <tr key={item.id}>
                        <th scope="row" style={{ fontWeight: 500 }}>
                          <div>{item.recipientName}</div>
                          <div
                            style={{
                              fontSize: "12px",
                              color: "var(--ink-secondary)",
                              fontWeight: 400,
                            }}
                          >
                            {item.recipientEmail}
                          </div>
                        </th>
                        <td>
                          <span className="badge">{item.design}</span>
                        </td>
                        <td style={{ fontWeight: 600 }}>${item.amount}</td>
                        <td style={{ textTransform: "capitalize" }}>
                          {item.delivery}
                        </td>
                        <td style={{ whiteSpace: "nowrap", fontSize: "12px" }}>
                          {new Date(item.createdAt).toLocaleString()}
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              type="button"
                              onClick={() =>
                                setSelected({ kind: "order", item })
                              }
                              className="btn btn-ghost btn-sm"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(item.id)}
                              disabled={busyId === item.id}
                              className="btn btn-ghost btn-sm"
                            >
                              {busyId === item.id ? "..." : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* Single-Record Detail Modal */}
      {selected && (
        <div
          className="apple-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-modal-title"
            className="apple-modal"
          >
            <div className="apple-modal-card">
              <div className="apple-modal-header">
                <div>
                  <p className="eyebrow" style={{ marginBottom: "4px" }}>
                    {selected.kind === "code"
                      ? "Verified Gift Card"
                      : "Gift Card Order"}
                  </p>
                  <h2 id="detail-modal-title" className="apple-modal-title">
                    {selected.kind === "code"
                      ? `$${selected.item.balance ?? 0} Card Details`
                      : `$${selected.item.amount} Order Details`}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="modal-close-btn"
                  aria-label="Close details"
                >
                  ✕
                </button>
              </div>

              {selected.kind === "code" ? (
                <div
                  style={{
                    marginTop: "20px",
                    display: "grid",
                    gap: "14px",
                    fontSize: "14px",
                  }}
                >
                  <div
                    style={{
                      padding: "16px",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--surface)",
                      border: "1px solid var(--border)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 600,
                        fontSize: "17px",
                        letterSpacing: "0.08em",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {formatCodeDisplay(selected.item.code)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyCode(selected.item.id, selected.item.code)
                      }
                      className="btn btn-dark btn-sm"
                    >
                      {copiedId === selected.item.id ? "Copied" : "Copy"}
                    </button>
                  </div>

                  <div>
                    <span className="field-hint">Card Balance</span>
                    <div style={{ fontWeight: 600 }}>
                      ${selected.item.balance?.toLocaleString() ?? "0"}
                    </div>
                  </div>
                  <div>
                    <span className="field-hint">Email</span>
                    <div>{selected.item.email || "—"}</div>
                  </div>
                  <div>
                    <span className="field-hint">Reference ID</span>
                    <div style={{ fontSize: "12px", color: "var(--ink-secondary)" }}>
                      {selected.item.id}
                    </div>
                  </div>
                  <div>
                    <span className="field-hint">Submitted</span>
                    <div>
                      {new Date(selected.item.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    marginTop: "20px",
                    display: "grid",
                    gap: "12px",
                    fontSize: "14px",
                  }}
                >
                  <div>
                    <span className="field-hint">Recipient</span>
                    <div style={{ fontWeight: 500 }}>
                      {selected.item.recipientName} (
                      {selected.item.recipientEmail})
                    </div>
                  </div>
                  <div>
                    <span className="field-hint">From</span>
                    <div>{selected.item.senderName}</div>
                  </div>
                  <div>
                    <span className="field-hint">Finish &amp; Delivery</span>
                    <div style={{ textTransform: "capitalize" }}>
                      {selected.item.design} • {selected.item.delivery}
                    </div>
                  </div>
                  <div>
                    <span className="field-hint">Message</span>
                    <div>{selected.item.message || "—"}</div>
                  </div>
                  <div>
                    <span className="field-hint">Created</span>
                    <div>
                      {new Date(selected.item.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              )}

              <div
                className="apple-modal-actions"
                style={{ marginTop: "24px" }}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (selected.kind === "code") {
                      handleDeleteCode(selected.item.id);
                    } else {
                      handleDeleteOrder(selected.item.id);
                    }
                  }}
                  className="btn btn-ghost btn-sm"
                >
                  Delete Record
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="btn btn-primary btn-sm"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

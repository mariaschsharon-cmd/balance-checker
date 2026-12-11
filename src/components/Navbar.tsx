"use client";

import { useEffect, useRef, useState } from "react";
import { openRedeemModal } from "./RedeemModal";

const NAV_ITEMS = [
  { label: "Overview", href: "#overview", headingId: "overview-heading" },
  { label: "Uses", href: "#uses", headingId: "uses-heading" },
  {
    label: "How it works",
    href: "#how-it-works",
    headingId: "how-it-works-heading",
  },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleMobileSelect = (headingId: string) => {
    setMenuOpen(false);
    requestAnimationFrame(() => {
      const target = document.getElementById(headingId);
      if (target) {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    });
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#top" className="brand-link" aria-label="Apple Gift Card Home">
          <span>Apple Gift Card</span>
        </a>

        <nav className="nav-desktop" aria-label="Primary">
          <ul className="nav-links">
            {NAV_ITEMS.map((item, idx) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className={`nav-link ${idx === 0 ? "nav-link-active" : ""}`.trim()}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={openRedeemModal}
            className="btn btn-primary btn-xs"
          >
            Buy
          </button>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {menuOpen ? (
              <>
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="18" y1="6" x2="6" y2="18" />
              </>
            ) : (
              <>
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </>
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-menu"
          className="mobile-menu"
          aria-label="Mobile Primary"
        >
          <ul className="mobile-menu-list">
            {[
              ...NAV_ITEMS,
              { label: "Buy", href: "#buy", headingId: "buy-heading" },
            ].map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="mobile-menu-link"
                  onClick={() => handleMobileSelect(item.headingId)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

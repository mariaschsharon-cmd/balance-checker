import Image from "next/image";
import Link from "next/link";
import { GiftOrderForm } from "@/components/GiftOrderForm";
import { Navbar } from "@/components/Navbar";
import { RedeemModalHost, RedeemTrigger } from "@/components/RedeemModal";

const HARDWARE_ITEMS = [
  {
    label: "Mac",
    icon: (
      <svg width="42" height="30" viewBox="0 0 42 30" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <rect x="6" y="3" width="30" height="20" rx="2" />
        <path d="M2 25h38" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "iPhone",
    icon: (
      <svg width="22" height="34" viewBox="0 0 22 34" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <rect x="2" y="2" width="18" height="30" rx="3.5" />
        <line x1="9" y1="5" x2="13" y2="5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "iPad",
    icon: (
      <svg width="26" height="34" viewBox="0 0 26 34" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <rect x="2" y="2" width="22" height="30" rx="3" />
      </svg>
    ),
  },
  {
    label: "Watch",
    icon: (
      <svg width="22" height="34" viewBox="0 0 22 34" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M7 2h8M7 32h8" strokeLinecap="round" />
        <rect x="3" y="7" width="16" height="20" rx="4" />
      </svg>
    ),
  },
  {
    label: "Apple Vision Pro",
    icon: (
      <svg width="40" height="24" viewBox="0 0 40 24" fill="currentColor" aria-hidden="true">
        <path d="M7 5c-3.5 0-5 2.5-5 6.5S4 19 8.5 19c3 0 5.5-2 7.5-3.5 1.3-1 2.7-1.5 4-1.5s2.7.5 4 1.5C26 17 28.5 19 31.5 19 36 19 38 15.5 38 11.5S36.5 5 33 5H7z" />
      </svg>
    ),
  },
  {
    label: "Home",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M4 14L16 4l12 10v14H4V14z" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    label: "Accessories",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
        <circle cx="10" cy="11" r="4.5" />
        <rect x="11.5" y="13" width="3" height="11" rx="1.5" />
        <circle cx="22" cy="11" r="4.5" />
        <rect x="17.5" y="13" width="3" height="11" rx="1.5" />
      </svg>
    ),
  },
];

const SERVICE_ITEMS = [
  { label: "App Store", bg: "#0a84ff", fg: "#ffffff", glyph: "A" },
  { label: "Arcade", bg: "#ff3b30", fg: "#ffffff", glyph: "▶" },
  { label: "Music", bg: "#ffffff", fg: "#1d1d1f", glyph: "♫" },
  { label: "TV", bg: "#1d1d1f", fg: "#ffffff", glyph: "tv" },
  { label: "iTunes", bg: "#bf5af2", fg: "#ffffff", glyph: "★" },
  { label: "Apple One", bg: "#f5f5f7", fg: "#1d1d1f", glyph: "One" },
  { label: "Fitness+", bg: "#1d1d1f", fg: "#30d158", glyph: "◎" },
  { label: "iCloud+", bg: "#f5f5f7", fg: "#0a84ff", glyph: "☁" },
  { label: "News+", bg: "#ffffff", fg: "#ff2d55", glyph: "N" },
  { label: "Books", bg: "#ff9500", fg: "#ffffff", glyph: "📖" },
];

export default function HomePage() {
  return (
    <div id="top">
      <Navbar />

      <main>
        {/* 1. Centered Hero / Overview */}
        <section
          id="overview"
          className="hero"
          aria-labelledby="overview-heading"
        >
          <div className="container hero-centered">
            <h1 id="overview-heading" className="hero-title">
              For everything
              <br />
              and everyone.
            </h1>
            <div className="hero-actions">
              <RedeemTrigger label="Check Card Balance" className="btn btn-primary btn-md" />
              {/* <RedeemTrigger
                label="Redeem Code"
                className="btn btn-ghost btn-md"
              /> */}
            </div>
            <div className="hero-media">
              <Image
                src="/images/hero-cards.jpg"
                alt="Apple Gift Cards fanned out with the message The gift card for everything Apple"
                width={1030}
                height={420}
                priority
                className="hero-image"
              />
            </div>
          </div>
        </section>

        {/* 2. Uses: Hardware + Digital Services + Scam Notice */}
        <section id="uses" className="section" aria-labelledby="uses-heading">
          <div className="container">
            <h2 id="uses-heading" className="uses-lead">
              Products, accessories, apps, games, music, movies, TV shows,
              iCloud+, and more. This gift card does it all. And then some.
            </h2>

            <div className="icon-row" aria-label="Apple hardware and accessories">
              {HARDWARE_ITEMS.map((item) => (
                <div key={item.label} className="icon-item">
                  <div className="icon-glyph">{item.icon}</div>
                  <span className="icon-label">{item.label}</span>
                </div>
              ))}
            </div>

            <div
              className="icon-row icon-row-services"
              aria-label="Apple apps and services"
            >
              {SERVICE_ITEMS.map((item) => (
                <div key={item.label} className="icon-item">
                  <div
                    className="service-tile"
                    style={{ background: item.bg, color: item.fg }}
                    aria-hidden="true"
                  >
                    {item.glyph}
                  </div>
                  <span className="icon-label">{item.label}</span>
                </div>
              ))}
            </div>

            <p className="scam-note">
              Apple Gift Cards can be used only to purchase products and
              services from Apple. If someone asks you to use Apple Gift Cards
              to purchase something not sold by Apple, you might be the target
              of a scam.{" "}
              <a href="#buy">Contact Apple Support</a> if you believe you&apos;re
              the victim of a scam involving Apple Gift Cards.
            </p>
          </div>
        </section>

        {/* 3. How it works: Dark Apple Account Balance Section */}
        <section
          id="how-it-works"
          className="section-black"
          aria-labelledby="how-it-works-heading"
        >
          <div className="container">
            <h2 id="how-it-works-heading" className="balance-hero-heading">
              Shop with your Apple Account balance.
            </h2>

            <div className="feature-stack">
              <div className="balance-split">
                <div>
                  <h3 className="balance-title">Your balance. In Wallet.</h3>
                  <p className="balance-copy">
                    When you redeem an Apple Gift Card or add money to your
                    account, the funds are automatically added to your Apple
                    Account card in Wallet — so you can quickly and conveniently
                    check your balance, view past purchases, and pay for
                    everything Apple whether you&apos;re shopping at an Apple
                    Store or in the App Store.
                  </p>
                  <div className="balance-links">
                    <RedeemTrigger label="Redeem ↗" className="link-btn" />
                    <RedeemTrigger label="Add money ↗" className="link-btn" />
                  </div>
                </div>

                <div className="balance-media">
                  <Image
                    src="/images/wallet-hand.jpg"
                    alt="iPhone showing Apple Account balance in Wallet"
                    width={420}
                    height={900}
                    className="balance-hand-img"
                  />
                </div>
              </div>

              <div className="balance-split balance-split-reverse">
                <div>
                  <h3 className="balance-title">Need more? Add more.</h3>
                  <p className="balance-copy">
                    Add money to your Apple Account balance anytime, no gift
                    card needed. It&apos;s fast, secure and easy to do directly
                    from your device using your credit or debit cards in Wallet.
                  </p>
                  <div className="balance-links">
                    <RedeemTrigger label="Learn more ↗" className="link-btn" />
                    <RedeemTrigger label="Add money ↗" className="link-btn" />
                  </div>
                </div>

                <div className="balance-media">
                  <Image
                    src="/images/add-money-phone.jpg"
                    alt="iPhone showing Add Money keypad for Apple Account"
                    width={420}
                    height={820}
                    className="balance-phone-img"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Business Gifting Panel */}
        <section className="section" aria-labelledby="business-heading">
          <div className="container">
            <div className="section-dark business-panel">
              <div className="business-content">
                <h2
                  id="business-heading"
                  className="feature-title"
                  style={{ color: "#ffffff" }}
                >
                  Apple Gift Cards for Business
                </h2>
                <p
                  className="feature-copy"
                  style={{ color: "#d2d2d7", marginBottom: "20px" }}
                >
                  Give the gift of everything Apple. To the people who mean
                  everything to your business. Discover how to use Apple Gift
                  Cards as customer thank-yous, promotional incentives, and
                  rewards for a job well done.
                </p>
                <RedeemTrigger
                  label="Start an order ›"
                  className="link-btn"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <div className="legal-strip">
        <div className="container">
          <p>
            <strong>Beware of gift card scams. Do not share your code.</strong>
          </p>
          <p>
            Valid only for U.S. transactions in Apple properties.
            For assistance, visit Apple Support (Opens in a new window) or call 800-272-2272.
            Not redeemable at Apple resellers or for cash, and no resale, refunds, or exchanges, except as required by law.
            Apple is not responsible for unauthorized use.
            Terms apply; see Legal - iTunes Gift Cards and Codes - Apple (Opens in a new window). Issued by Apple Value Services, LLC (AVS)
            © 2026 Apple Inc. All rights reserved.
          </p>
        </div>
      </div>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p style={{ margin: 0 }}>
            Copyright © 2026 Apple Inc. All rights reserved.
          </p>
          <div className="footer-links">
            <a href="#overview">Privacy Policy</a>
            <a href="#uses"> Terms of Use</a>
            <a href="#how-it-works">Refunds Legal</a>
          </div>
        </div>
      </footer>
      <RedeemModalHost />
    </div>
  );
}

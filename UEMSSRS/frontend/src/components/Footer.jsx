import React from 'react'
import { Link } from 'react-router-dom'
import bduLogo from '../assets/bdu-logo.svg'

// ── Trust / Privacy pillars ──────────────────────────────────────────────
const TRUST_PILLARS = [
  {
    icon: '🔒',
    title: 'Confidential Reporting',
    desc: 'All reports are handled with strict confidentiality. Anonymous submissions do not capture or store any identifying information.',
  },
  {
    icon: '🛡️',
    title: 'Secure Information Handling',
    desc: 'Data is transmitted over encrypted connections and stored securely in accordance with university data protection policies.',
  },
  {
    icon: '⚖️',
    title: 'Fair and Impartial Review',
    desc: 'Every report receives a fair, impartial, and evidence-based review by trained safeguarding officers.',
  },
  {
    icon: '📂',
    title: 'Responsible Case Management',
    desc: 'Cases are managed by authorised personnel following established university procedures and applicable law.',
  },
]

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">

      {/* ── Trust / Privacy Section ── */}
      <div className="footer-trust">
        <div className="container">
          <div className="footer-trust__heading">
            <span className="footer-trust__badge">Our Commitment</span>
            <h2>Your Safety and Privacy Are Our Priority</h2>
            <p>
              UEMSSRS is built on the principles of confidentiality, fairness, and
              institutional accountability. Every report is taken seriously.
            </p>
          </div>
          <div className="footer-trust__grid">
            {TRUST_PILLARS.map(({ icon, title, desc }) => (
              <div key={title} className="footer-trust__card">
                <div className="footer-trust__icon">{icon}</div>
                <h4>{title}</h4>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main Footer ── */}
      <div className="footer-main">
        <div className="container footer-main__grid">

          {/* Column 1 — Branding */}
          <div className="footer-col footer-col--brand">
            <div className="footer-brand">
              <img src={bduLogo} alt="Bahir Dar University" className="footer-logo" />
              <div>
                <div className="footer-brand__name">BDU · UEMSSRS</div>
                <div className="footer-brand__sub">Bahir Dar University</div>
              </div>
            </div>
            <p className="footer-col__desc">
              A secure and confidential platform for reporting ethics violations,
              misconduct, harassment, corruption, and breaches of university policies.
            </p>
            <div className="footer-col__tagline">
              <span className="footer-accent">"</span>
              Wisdom at the Source of the Blue Nile
              <span className="footer-accent">"</span>
            </div>
          </div>

          {/* Column 2 — Quick Links */}
          <div className="footer-col">
            <h4 className="footer-col__title">Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/submit">Report Incident</Link></li>
              <li><Link to="/track">Track Report</Link></li>
            </ul>
          </div>

          {/* Column 3 — Reporting Info */}
          <div className="footer-col">
            <h4 className="footer-col__title">Reporting Information</h4>
            <ul className="footer-links">
              <li><Link to="/about#how-to-report">How to Report</Link></li>
              <li><Link to="/about#confidentiality">Confidentiality</Link></li>
              <li><Link to="/about#guidelines">Reporting Guidelines</Link></li>
              <li><Link to="/about#faq">Frequently Asked Questions</Link></li>
            </ul>
          </div>

          {/* Column 4 — Contact */}
          <div className="footer-col">
            <h4 className="footer-col__title">Contact &amp; Support</h4>
            <ul className="footer-contact">
              <li>
                <span className="footer-contact__icon">🏛️</span>
                <span>Bahir Dar University</span>
              </li>
              <li>
                <span className="footer-contact__icon">📍</span>
                <span>Bahir Dar, Amhara Region, Ethiopia</span>
              </li>
              <li>
                <span className="footer-contact__icon">🌐</span>
                <a
                  href="https://www.bdu.edu.et"
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  www.bdu.edu.et
                </a>
              </li>
              <li>
                <span className="footer-contact__icon">📧</span>
                <a href="mailto:info@bdu.edu.et">info@bdu.edu.et</a>
              </li>
              <li>
                <span className="footer-contact__icon">📞</span>
                <span>+251 582 220 629</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── Bottom Bar ── */}
      <div className="footer-bottom">
        <div className="container footer-bottom__inner">
          <div className="footer-bottom__left">
            <span>© {year} Bahir Dar University.</span>
            <span className="footer-bottom__sep">·</span>
            <span>UEMSSRS – Ethics &amp; Misconduct Reporting System</span>
          </div>
          <div className="footer-bottom__right">
            <Link to="/about">Privacy Policy</Link>
            <span className="footer-bottom__sep">·</span>
            <Link to="/about">Terms of Use</Link>
            <span className="footer-bottom__sep">·</span>
            <Link to="/officer/login">Staff Login</Link>
          </div>
        </div>
      </div>

    </footer>
  )
}

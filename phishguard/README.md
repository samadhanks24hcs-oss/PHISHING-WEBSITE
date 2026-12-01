# PhishGuard — Phishing Attack Simulation and Detection Platform

**Tagline:** *Detect Threats. Simulate Attacks. Stay Protected.*

**GitHub Description:** Browser-based phishing attack simulation, heuristic email/header/URL inspection, and cybersecurity awareness training platform built for education and static GitHub Pages deployment.

**Suggested GitHub Topics:** `cybersecurity` `phishing-detection` `security-awareness` `phishing-simulation` `url-analyzer` `email-header-analysis` `static-web-app` `github-pages` `typescript` `tailwindcss`

---

## 1. Project Introduction

**PhishGuard** is an interactive, zero-backend cybersecurity awareness and phishing detection web platform. It demonstrates how phishing attacks operate, helps users dissect suspicious emails, raw mail headers, and deceptive URLs locally in their browser, and provides hands-on attack simulations alongside a 22-question randomized awareness quiz.

## 2. Problem Statement

Phishing remains the leading initial access vector for credential theft, ransomware, and Business Email Compromise (BEC). Traditional security training often relies on passive slide decks that do not let learners inspect real structural clues—such as Reply-To header mismatches, Punycode IDN homographs, deceptive subdomain chains, or psychological urgency cues—in a safe, consequence-free environment.

## 3. Project Objectives

- Demonstrate phishing lures and social engineering mechanics safely without collecting real credentials or connecting to malicious infrastructure.
- Implement transparent, rule-based JavaScript heuristics for **Email Content**, **Raw Email Headers**, and **Website URLs** with clear explanations for every triggered rule.
- Provide an evaluator-ready **Demo Mode** (`Explore Demo`) with clearly labeled sample data.
- Track session scan history (privacy-sanitized), awareness simulation scores, and quiz mastery locally in the browser with client-side **CSV** and **PDF** report exports.
- Maintain 100% static compatibility for local `index.html` execution and **GitHub Pages** hosting.

## 4. Features

- **Main Security Operations Dashboard**: Live session + toggleable sample metrics, severity-tier activity bar chart, threat category distribution, training progress, and recent scan feed.
- **Email Phishing Scanner**: Weighted 10-category heuristic analyzer with 3 ready-made examples (`Safe Email`, `Suspicious Email`, `High-Risk Phishing Email`) and PDF report export.
- **Email Header Analyzer**: Offline RFC-5322 header parser inspecting `From`, `Reply-To`, `Return-Path`, `Received` relay hops, and `Authentication-Results` (`SPF`, `DKIM`, `DMARC` outcomes: `PASS`, `FAIL`, `SOFTFAIL`, `NONE`, `UNAVAILABLE`).
- **Website & URL Security Analyzer**: Non-fetching local URL anatomy parser inspecting protocol, raw IP hosts, Punycode (`xn--`), URL shorteners, excessive length, deep subdomains, brand typosquatting, `@` userinfo tricks, and encoded redirect parameters.
- **Explore Demo Mode**: One-click guided launcher for testing sample phishing/safe emails, suspicious/safe URLs, spoofed headers, simulations, and reports.
- **Phishing Attack Simulation Lab**: Three fictionalized scenarios (*Fake Login Page*, *Fake Banking Alert*, *Fake Prize and Reward Scam*) with selectable indicators, false-positive scoring, explanations, and a consolidated Final Simulation Readiness Report.
- **22-Question Cybersecurity Awareness Quiz**: Randomized question ordering on every attempt/restart, progress indicator, jump navigator, Previous/Next controls, and complete post-submission answer explanations.
- **Learning Center**: Covers Phishing attacks, Spear phishing, Whaling, Smishing, Vishing, Email spoofing, Clone phishing, Social engineering, Fake websites, Password security, Two-factor authentication (2FA), and SPF/DKIM/DMARC.
- **Scan History, Analytics & Reports**: Filterable local scan history (omitting sensitive body text), dynamic charts, Clear History, RFC-4180 **CSV export**, and **jsPDF client-side PDF generation**.
- **Settings & About PhishGuard**: Dark/Light theme toggle, local data clearing, quiz reset, methodology overview, and educational disclaimers.

## 5. Technology Stack

- **Frontend:** HTML5, CSS3 (Tailwind CSS v4), TypeScript, React 19, Vite 8
- **Icons & Visuals:** Lucide Icons, custom inline SVG charts and lifecycle diagrams
- **Client-Side Reporting:** `jspdf` (PDF generation) and browser Blob API (RFC-4180 CSV)
- **Persistence:** Browser `localStorage` (zero backend, zero external database, zero API keys)

## 6. System Architecture

```text
PhishGuard (100% Client-Side Browser Execution)
├── src/modules/
│   ├── emailScanner.ts       # 10-rule email heuristic engine + presets
│   ├── headerAnalyzer.ts     # Offline RFC-5322 header & SPF/DKIM/DMARC parser
│   ├── websiteScanner.ts     # Local URL anatomy & structural risk engine
│   ├── simulation.ts         # 3 fictional phishing labs & scoring logic
│   ├── quiz.ts               # 22-question bank + Fisher-Yates shuffler
│   ├── learningContent.ts    # 12-topic educational curriculum
│   ├── storage.ts            # Sanitized localStorage persistence & sample data
│   └── reportExport.ts       # CSV & jsPDF browser report generator
└── src/components/           # Modular UI views + DemoModeModal + AboutPhishGuard
```

## 7. Detection Methodology

- **Email Inspection**: Extracts sender email/domain, checks display-name spoofing, matches claimed organizations against official domains, scans for urgency, password/OTP harvesting, risky attachment extensions (`.xlsm`, `.exe`, `.html`), financial lures, URL shorteners, and brand homoglyphs.
- **Header Inspection**: Unfolds multi-line headers locally, compares `From` vs `Reply-To` and `Return-Path` domains, counts `Received` hops, and parses supplied `Authentication-Results` tokens without making live DNS queries.
- **URL Inspection**: Parses strings via the standard `URL` constructor (prepending `http://` only for parsing if omitted, never issuing network requests) to separate scheme, subdomains, registered domain, TLD, path, and query parameters.

## 8. Risk Scoring Methodology

Each triggered heuristic rule adds deterministic points (capped at `100`):

| Score Range | Classification | Meaning |
| :--- | :--- | :--- |
| `0 – 14` | **Safe** | No significant heuristic phishing indicators triggered |
| `15 – 34` | **Low** | Minor supporting or structural signals detected |
| `35 – 59` | **Medium** | Suspicious indicators present; independent verification advised |
| `60 – 79` | **High** | Strong phishing or spoofing patterns detected |
| `80 – 100` | **Critical** | Multiple high-severity deception, credential, or spoofing cues |

## 9. Installation Instructions (Run Locally)

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/PhishGuard.git
cd PhishGuard

# 2. Install dependencies
npm install

# 3. Start local development server (http://localhost:3000)
npm run dev

# 4. Type-check and build static production bundle (outputs to dist/)
npm run lint
npm run build
```

## 10. GitHub Pages Deployment Instructions

PhishGuard is configured with `base: './'` in `vite.config.ts` so all JavaScript, CSS, and image assets (`./assets/aistudio/image_783f3a40.png`) resolve cleanly on both root domains and repository subpaths (`https://<user>.github.io/PhishGuard/`).

1. Run `npm run build` to generate the static `dist/` folder.
2. Push the `dist/` contents to a `gh-pages` branch (or configure **GitHub Actions** to build with `npm run build` and deploy `./dist` via `actions/deploy-pages`).
3. In your GitHub repository go to **Settings → Pages**, choose the deployed source, and open the published URL.

## 11. Screenshots Section

When publishing to GitHub, capture and place screenshots in `docs/screenshots/`:
- `dashboard-dark.png` — Main Dashboard with digital shield hero banner and live threat charts
- `email-scanner.png` — Email Phishing Analyzer showing weighted breakdown
- `header-analyzer.png` — Email Header Analyzer showing SPF/DKIM/DMARC & Reply-To mismatch
- `website-scanner.png` — URL Anatomy & Punycode inspection
- `attack-simulation.png` — Sandboxed Fake Login & Bank Alert simulations

## 12. Test Cases and Expected Results

| Module | Test Input | Expected Outcome |
| :--- | :--- | :--- |
| **Email Scanner** | `Safe Email` preset (`northstar-logistics.com`) | Score `0/100`, Classification `Safe`, `0` indicators |
| **Email Scanner** | `Suspicious Email` preset (`gmail.com` + `bit.ly` + urgency) | Score `35–59`, Classification `Medium` |
| **Email Scanner** | `High-Risk Phishing Email` (`paypa1-support-desk.xyz` + OTP + `.xlsm`) | Score `80–100`, Classification `Critical` |
| **Header Analyzer** | `Authenticated Corporate Header` preset | SPF `PASS`, DKIM `PASS`, DMARC `PASS`, `Safe` |
| **Header Analyzer** | `Spoofed Header & Reply-To Mismatch` preset | SPF `SOFTFAIL`, DKIM `FAIL`, DMARC `FAIL`, Reply-To mismatch flagged, `Critical` |
| **Header Analyzer** | `Missing / Incomplete Authentication Fields` preset | Auth fields explicitly marked `UNAVAILABLE`, Reply-To mismatch flagged |
| **Website Scanner** | `https://developer.mozilla.org/en-US/docs/Web/Security` | Score `0/100`, `Safe · Low Risk Pattern` |
| **Website Scanner** | `http://paypa1-security-verify.xyz/auth/login?redirect=...` | Score `80+`, `Critical · High-Risk Phishing Pattern` |
| **Awareness Quiz** | Select all 22 correct answers and submit | Randomized question order, Score `22 / 22 (100%)` |

## 13. Limitations

- **No Live Threat Intelligence**: Local heuristics cannot verify domain age, WHOIS records, live SSL/TLS certificate chains, or zero-day phishing hosts.
- **Offline Header Analysis**: SPF, DKIM, and DMARC statuses are read solely from pasted `Authentication-Results` / `Received-SPF` headers; missing headers are honestly reported as `UNAVAILABLE`.
- **HTTPS Myth Clarification**: Presence of `https://` only confirms encrypted transit syntax and does not imply site legitimacy.

## 14. Future Enhancements

- Optional browser extension companion for real-time hover link dissection.
- Multilingual phishing lure examples and expanded BEC simulation scenarios.
- Custom instructor scenario builder with JSON import/export.

## 15. Educational Disclaimer

PhishGuard is strictly an **educational cybersecurity awareness and demonstration platform**. It is not a replacement for enterprise email gateways, DNS authentication enforcement, endpoint detection, or professional incident response tools. All simulation scenarios use fictional entities and never collect, store, or transmit real passwords or sensitive personal information.

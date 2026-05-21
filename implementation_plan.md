# Implementation Plan — Merge Cyber Risk Quantification Platform

Merge is a Cyber Risk Quantification (CRQ) platform designed to translate a company's technical security posture into board-level financial risk language. The project comprises a Node.js/Express backend and a React frontend built with Tailwind CSS and Recharts.

---

## User Review Required

> [!IMPORTANT]
> **Tailwind CSS Version Confirmation**: The default option in modern setups is Tailwind CSS v3 (using PostCSS config) or Tailwind CSS v4. Please specify your preference. We recommend **Tailwind CSS v3** for its robust tooling compatibility with Vite and standard configurations.
>
> **Currency Conversion**: The prompt requests showing "Estimated Annual Loss Exposure" in INR/USD. We plan to add a prominent **USD / INR toggle** at the top of the dashboard and on the onboarding screen to dynamically convert all figures (using a standard exchange rate constant like `1 USD = 83.5 INR`).

---

## Open Questions

1. **Exchange Rate Constant**: Is `1 USD = 83.5 INR` acceptable as the baseline exchange rate for the platform's multi-currency display, or would you prefer a different rate?
2. **NVD Search Strategy**: Since NVD rate limits requests (5 requests per 30 seconds without an API key), we will query NVD with a 90-day window and fallback to a high-quality, pre-compiled set of realistic industry CVEs if the API fails, rate-limits, or returns empty. Does this fallback approach meet your requirements?

---

## Technical Specifications & Calculations

### 1. Cost of Data Breach Constants (IBM 2024 Averages)
We will hardcode the following baseline costs (in USD) representing the average cost of a data breach per industry:
*   **Healthcare**: $7,420,000
*   **Finance**: $5,560,000
*   **Technology**: $4,970,000
*   **Retail**: $3,900,000 (estimated proxy between retail/services)
*   **E-commerce**: $2,960,000
*   **Government**: $2,830,000

#### Company Size Multipliers:
*   **Small (<500)**: `0.2` (scales down average exposure to account for lower scale)
*   **Mid (500-5000)**: `1.0` (standard industry average baseline)
*   **Enterprise (5000+)**: `2.5` (scales up exposure due to higher record volume)

### 2. FAIR Risk Quantification Methodology
Risk is quantified as **Annual Loss Exposure (ALE)**:
$$\text{ALE} = \text{Loss Event Frequency (LEF)} \times \text{Loss Magnitude (LM)}$$

*   **Threat Event Frequency (TEF)** (Baseline probability of targeted attack attempts per year):
    *   *Finance, Healthcare, Technology*: `0.9` (High target industries)
    *   *Retail, E-commerce, Government*: `0.7` (Moderate target industries)
*   **Vulnerability (Vuln)** (Probability of threat succeeding, reduced by security controls):
    *   *Base Vulnerability*: `0.8` (No tools in use)
    *   *Security Controls Mitigations*:
        *   **Firewall**: Reduces Vuln by `0.15` (Covers Network Intrusion)
        *   **WAF**: Reduces Vuln by `0.15` (Covers Web App Attacks)
        *   **EDR**: Reduces Vuln by `0.15` (Covers Endpoint Compromise/Ransomware)
        *   **SIEM**: Reduces Vuln by `0.10` (Covers Lateral Movement/Internal Threat)
        *   **DLP**: Reduces Vuln by `0.10` (Covers Data Exfiltration)
        *   **Vulnerability Scanner**: Reduces Vuln by `0.10` (Covers Known Exploits)
        *   **SOAR**: Reduces Vuln by `0.05` (Covers Speed of Response)
    *   *Vulnerability Floor*: `0.10` (No security setup is completely bulletproof)
*   **Loss Event Frequency (LEF)**:
    $$\text{LEF} = \text{TEF} \times \text{Vuln}$$

*   **Loss Magnitude (LM)**:
    We break down the total cost of a breach into four categories based on IBM cost distribution and scale them:
    1.  **Estimated Breach Cost** (Detection & Response): `35%` of total base cost
    2.  **Regulatory Fine Exposure**: `15%` of total base cost (reduced by `20%` if **DLP** is active)
    3.  **Downtime / Operational Loss**: `30%` of total base cost (reduced by `30%` if **SOAR** and `10%` if **EDR** are active)
    4.  **Reputational Damage Estimate**: `20%` of total base cost (reduced by `15%` if **SIEM** or **WAF** are active)
    $$\text{LM} = (\text{Breach Cost} + \text{Regulatory Fines} + \text{Downtime} + \text{Reputational Damage}) \times \text{Size Multiplier}$$

---

## Proposed Changes

### Component 1: Express Backend (`/backend`)
We will create a lightweight Node.js/Express server in `/backend`.

#### [NEW] [package.json](file:///Users/vanshajrana/Merge/backend/package.json)
Standard dependencies: `express`, `cors`, `dotenv`, `axios`.

#### [NEW] [server.js](file:///Users/vanshajrana/Merge/backend/server.js)
Sets up Express server and CORS. Registers the `/api/analyze` endpoint.

#### [NEW] [analyzer.js](file:///Users/vanshajrana/Merge/backend/analyzer.js)
Contains the calculation engine (FAIR formulas) and handles calling the NVD API with industry-relevant query strings.
*   Maps industries to search queries (e.g. `healthcare` queries NVD for `healthcare` or `medical` keyword).
*   Requests NIST NVD API v2 with a 90-day window (`pubStartDate` and `pubEndDate`).
*   Extracts top 5 critical/high vulnerability matches.
*   Handles NVD API timeouts, 503s, or rate limits by serving custom high-fidelity industry-specific mock CVEs.

---

### Component 2: React Frontend (`/frontend`)
We will bootstrap a Vite + React application in `/frontend` and install Tailwind CSS + Recharts + Lucide React.

#### [NEW] [App.jsx](file:///Users/vanshajrana/Merge/frontend/src/App.jsx)
Main coordinator. Manages the active screen state:
1.  **Screen 1 — Onboarding**: Corporate styling, industry/size inputs, security tool checklist, USD/INR toggle.
2.  **Screen 2 — Processing**: Minimal, premium loading animation showing sequential phases with progress bars and status text.
3.  **Screen 3 — Dashboard**: Grid layout representing:
    *   *Risk Exposure Header*: Big exposure figure, risk tier badge (Low/Moderate/High/Critical), currency switcher.
    *   *Financial Breakdown Chart*: Donut chart (Recharts) with clean corporate colors (Navy, Slate, Gold, Steel Blue) showing cost composition.
    *   *Security Gap Analysis*: Custom badge markers for covered vectors vs. red-highlighted "UNMITIGATED" vectors.
    *   *Board-Level Summary*: Paragraph summarizing the company's posture, exposing vulnerability indices, and giving a financial rationale.
    *   *Vulnerability Intelligence Panel*: Real/fallback CVE details fetched from NVD.
    *   *Risk Reduction Recommendations*: List showing recommendations prioritized by ROI (greatest financial risk reduction per unit implementation effort).

---

## Verification Plan

### Automated/Local Verification
- Verify backend API returns expected structured JSON format on request:
  `curl -X POST -H "Content-Type: application/json" -d '{"name":"Acme Corp","industry":"Finance","size":"Enterprise","tools":["Firewall","SIEM"]}' http://localhost:5001/api/analyze`
- Verify React build executes correctly.

### Manual UI Verification
- Interact with Onboarding Form to verify validations.
- Verify processing state transitions cleanly with timed delays.
- Verify all chart calculations scale correctly when changing Company Size or Industry.
- Verify USD/INR toggle updates all currency numbers instantly on screen.

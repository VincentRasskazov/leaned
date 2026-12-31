# Lean Education

Interactive web platform for **Lean Education**, the cyber security vocational education arm of Sydney penetration testing firm Lean Security, structured for delivery under a Third-Party Arrangement with an Australian Registered Training Organisation (`[Partner RTO Name] (RTO #XXXXX)`).

## Architecture & Feature Scope

- **Storefront (`StorefrontView.tsx`):** `ICT50220` Diploma of Information Technology (Cyber Security) — 20 units (6 Core + 5 Group G Cyber Security Specialisation units including `ICTSAS526` + 9 electives) and stackable 5-unit Skill Set `ICTSS00149` (Cyber Security for Intermediate Roles). Supports B2C (Section 18 prepaid fee cap instalments) and B2B volume pricing, checkout syncing live to the Partner RTO Register, and course enquiries.
- **Student Portal (`src/components/student/`):**
  - **Overview:** Pathway unit progress, LLND & USI onboarding summary, printable HTML Training Plan download, and course notices.
  - **Coursework & Labs:** Complete 7-module, 22-section technical academy for `ICTCYS407` (~50 nominal hours: 44 hrs guided coursework + 6 hrs formal assessments) anchored around simulated Sydney operator Portside Freight Systems Pty Ltd, with inline SVG diagrams (`src/components/diagrams/`), interactive labs (`LessonWidgets.tsx`), progression-gated section checks, and a 4-task formal assessment suite (AT1 10 written questions, AT2 45-event unlabelled SIEM workbench with CAB Change Register and CSV/JSON export, AT3 5-section Incident Report with Markdown export, AT4 walkthrough or live assessor call booking).
  - **Results & Feedback:** Live-synced unit outcome, full attempt history with element-by-element outcomes and assessor feedback, working `Revise & Submit` resubmission flow, and viewable/printable AQF Statement of Attainment record upon issuance.
  - **Requests & Records:** Direct assessor messaging, Reasonable Adjustment requests (Outcome Standards 1.4 / 2.6), Credit Transfer / RPL applications, and Complaints & Appeals lodgement (Outcome Standard 2.7).
- **Trainer / Assessor Desk (`TrainerView.tsx`):** Tabbed workspace covering the Marking Queue (AT1–AT4 evidence review, deterministic Rubric Check draft, active Reasonable Adjustment banner, prior attempt history, and mandatory human TAE40122 sign-off), live Student Messages inbox, and Assessor Credential & Currency Matrix (Outcome Standards 3.2 & 3.3).
- **Partner RTO Compliance Hub (`RtoAdminView.tsx`):** Tabbed compliance portal covering the searchable Student Register (USI verification, Audit Bundle JSON export, AQF register record preview without NRT logo, Outcome Standard 1.5 validation sample export, SMS/STARS sync drawer), full-width `ICTCYS407` TAS Mapping Matrix with CSV export, Governance & Requests queue (RPL/CT approval, Reasonable Adjustments, Complaints & Appeals 10-day SLA register, Section 17 TPA monitoring), and chronological Audit Log with JSON export.

## Local Development & Verification

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run test:e2e
```

## Custom Domain Deployment (`preview.leansecurity.com.au`)

`vite.config.ts` uses relative asset paths (`base: './'`) and `public/robots.txt` blocks search indexing alongside `<meta name="robots" content="noindex, nofollow" />`. The same production build works on both `https://vincentrasskazov.github.io/leaned/` and a custom subdomain.

To switch GitHub Pages to `preview.leansecurity.com.au` once DNS is ready:
1. Create a `CNAME` DNS record for `preview.leansecurity.com.au` pointing to `vincentrasskazov.github.io`.
2. Add `public/CNAME` containing `preview.leansecurity.com.au` and push to `main` (or configure the Custom Domain in repository Settings -> Pages and enable Enforce HTTPS).

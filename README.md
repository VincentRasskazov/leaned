# Lean Education

Interactive web platform for **Lean Education**, the cyber security vocational education arm of Sydney penetration testing firm Lean Security, structured for delivery under a Third-Party Arrangement with an Australian Registered Training Organisation (`[Partner RTO Name] (RTO #XXXXX)`).

## Architecture & Unit Scope

- **Curriculum (`src/data/curriculum/`):** Complete 7-module, 22-section technical academy for `ICTCYS407 — Gather, analyse and interpret threat data` (~50 nominal hours), anchored around simulated Sydney logistics operator **Portside Freight Systems Pty Ltd** (Alexandria HQ & AWS `ap-southeast-2`). Includes custom inline SVG network/pipeline/attack/risk diagrams (`src/components/diagrams/`) and inline interactive labs (`src/components/student/LessonWidgets.tsx`).
- **4-Task Assessment Suite (`src/data/assessments/`, `src/components/student/`):**
  - **AT1:** 10 short-answer & scenario written knowledge questions covering Australian privacy/NDB obligations, multi-tier sensors, SIEM/Suricata/YARA tooling, troubleshooting, SQLi, DDoS, Wi-Fi attacks, false positives/negatives, and business-function impact.
  - **AT2:** 45-event unlabelled multi-source SIEM workbench across router NetFlow, perimeter firewall, WAF, API gateway, Linux SSH bastion, Windows AD Domain Controller, and 802.1X Wireless LAN Controller, with `key:value` query filtering, CSV/JSON dataset export, and slide-over Reference Drawers (Network Map, CAB Change Register, Org Policies, UTC/AEDT Time-Sync & Notes).
  - **AT3:** 5-section Threat Intelligence & Incident Report builder with Markdown export.
  - **AT4:** Walkthrough recording or 10-minute live assessor Q&A booking, 3 verbal defence prompts, and Student Authenticity Declaration.
- **Assessor & Partner RTO Compliance (`TrainerView.tsx`, `RtoAdminView.tsx`, `markingAssistant.ts`):** Deterministic client-side pre-screen evaluator across AT1–AT4, mandatory human TAE40122 sign-off across Elements 1–3 and Overall Competency, line-by-line `ICTCYS407` Release 1 TAS Mapping Matrix modal, JSON Audit Bundle export, AQF register record preview (no NRT logo), ASQA Outcome Standard 1.5 validation sample export, and SMS/STARS sync validation.

## Local Development & Verification

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run test:e2e
```

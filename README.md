# Lean Education

Interactive web application prototype for **Lean Education**, a cyber security and IT vocational education platform backed by Sydney penetration testing firm Lean Security and structured for operation under a Third-Party Arrangement with an Australian Registered Training Organisation (`[Partner RTO Name] (RTO #XXXXX)`).

## Architecture

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide icons.
- **State & Persistence:** Client-side state persisted in `localStorage` across Storefront, Student, Trainer/Assessor, and Partner RTO Compliance Admin views, with one-click reset (`Reset Demo`) and hash-based view routing (`#/storefront`, `#/student`, `#/trainer`, `#/rto-admin`) compatible with GitHub Pages.
- **Deterministic Review Assist:** Client-side rubric evaluator (`src/utils/markingAssistant.ts`) analyses actual submitted SIEM flags, triage report text, walkthrough alignment, and interaction telemetry against `ICTCYS407` Elements 1–3, strictly requiring manual human TAE40122 assessor judgements and sign-off.
- **Compliance Alignment:** Models Standards for RTOs 2025 workflows including Outcome Standard 1.1 learning gates, Outcome Standard 1.5 validation sampling, Clause 9 30-day certification SLA tracking, Clause 17 third-party disclosures (without NRT logo usage), and Clause 18 $1,500 domestic prepaid fee caps.

## Local Development

```bash
npm install
npm run dev
```

## Typecheck, Build & End-to-End Tests

```bash
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`, building `dist/` with `base: '/leaned/'` and publishing to GitHub Pages.

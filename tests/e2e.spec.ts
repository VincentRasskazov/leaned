import { expect, test } from '@playwright/test';
import fs from 'node:fs';

async function openPreviewControls(page: import('@playwright/test').Page) {
  const expandBtn = page.getByTestId('switcher-expand-btn');
  if (await expandBtn.isVisible()) {
    await expandBtn.click();
  }
  await expect(page.getByTestId('floating-view-switcher')).toBeVisible();
}

test.describe('Lean Education Production Verification', () => {
  test('1. Storefront ICT50220 + ICTSS00149 (5 units), Section 18 cap, modals, Escape close, and checkout sync', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('./');
    await expect(page.getByTestId('preview-footer-notice')).toBeVisible();
    await expect(page.getByTestId('switcher-expand-btn')).toBeVisible();

    // VET & Compliance checks
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toContain('ICTSS00160');
    expect(bodyText).not.toContain('Price Match Guarantee');

    await expect(page.locator('#curriculum')).toContainText('ICTSS00149');
    await expect(page.locator('#curriculum')).toContainText(
      'Cyber Security for Intermediate Roles',
    );
    await expect(page.locator('#curriculum')).toContainText(
      '5-unit accredited skill set',
    );
    await expect(page.locator('#curriculum')).toContainText('ICTSAS526');
    await expect(page.locator('#curriculum')).toContainText(
      'Plus 9 additional ICT/Cyber elective units',
    );

    // Section 18 tooltip check
    await page.getByLabel('Instalment cap details').click();
    await expect(page.getByTestId('b2c-pricing-panel')).toContainText(
      'Section 18',
    );
    await expect(page.getByTestId('b2c-pricing-panel')).toContainText(
      'Units 1–9',
    );

    const robots = await page
      .locator('meta[name="robots"]')
      .getAttribute('content');
    expect(robots).toBe('noindex, nofollow');

    // B2C upfront strictly < $1,500
    const upfrontText = await page
      .getByTestId('b2c-upfront-amount')
      .textContent();
    const upfrontVal = Number(
      (upfrontText ?? '').match(/\$(\d+)/)?.[1] ?? 0,
    );
    expect(upfrontVal).toBe(995);
    expect(upfrontVal).toBeLessThan(1500);

    // B2B seat calculator
    await page.getByTestId('toggle-b2b').click();
    await expect(page.getByTestId('b2b-seats-value')).toHaveText('6');
    await expect(page.getByTestId('b2b-total-price')).toContainText('$11,286');
    await page.getByTestId('b2b-seats-inc').click();
    await expect(page.getByTestId('b2b-seats-value')).toHaveText('7');
    await page.getByTestId('toggle-b2c').click();

    // Enquiry modal closes on Escape & submits cleanly
    await page.getByTestId('open-enquiry-btn').click();
    await expect(page.getByTestId('enquiry-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('enquiry-modal')).toBeHidden();

    await page.getByTestId('open-enquiry-btn').click();
    await page.fill('#enq-name', "Rachel O'Brien");
    await page.fill('#enq-email', 'rachel.obrien@domain.com.au');
    await page.getByTestId('enquiry-submit-btn').click();
    await expect(page.getByTestId('enquiry-confirmation')).toBeVisible();
    await page.getByRole('button', { name: 'Done' }).click();

    // Checkout -> RTO Admin live sync
    await page.getByTestId('enrol-now-btn').click();
    await page.fill('#checkout-name', 'Daniel Kowalski');
    await page.fill('#checkout-email', 'daniel.kowalski@sydneytech.com.au');
    await page.fill('#checkout-usi', 'DEMOUSI099');
    await page.getByTestId('checkout-submit-btn').click();
    await expect(page.getByTestId('checkout-confirmation')).toBeVisible();
    await page.getByTestId('view-enrolled-in-rto-btn').click();

    await expect(page.getByTestId('rto-roster-table')).toContainText(
      'Daniel Kowalski',
    );
    await expect(page.getByTestId('kpi-active-students')).toContainText('7');
    expect(errors).toEqual([]);
  });

  test('2. Student Overview, Training Plan download, Coursework progression gate, SVG diagrams & AT2 zero-spoiler check', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('./');

    // Login role switches
    await page.getByTestId('portal-login-btn').click();
    await page.getByTestId('demo-login-trainer').click();
    await expect(page.getByTestId('trainer-evidence-pane')).toBeVisible();

    await page.getByTestId('portal-login-btn').click();
    await page.getByTestId('demo-login-rto').click();
    await expect(page.getByTestId('rto-roster-table')).toBeVisible();

    await page.getByTestId('portal-login-btn').click();
    await page.getByTestId('demo-login-student').click();

    // Overview tab: Training Plan download + pathway units
    await expect(page.getByTestId('student-overview-panel')).toBeVisible();
    await expect(page.getByTestId('student-overview-panel')).toContainText(
      'ICTSS00149',
    );
    await expect(page.getByTestId('student-overview-panel')).toContainText(
      'ICTSAS526',
    );
    const [planDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('download-training-plan-btn').click(),
    ]);
    expect(planDownload.suggestedFilename()).toContain('training-plan-');

    // Jump into Coursework & Labs
    await page.getByTestId('overview-continue-unit-btn').click();
    await expect(page.getByTestId('student-lesson-reader')).toBeVisible();

    // Section 0.1 progression gate: Mark Complete & Next disabled until challenge solved
    await expect(
      page.getByTestId('svg-diagram-network-topology'),
    ).toBeVisible();
    await expect(page.getByTestId('student-assessment-nav-btn')).toBeDisabled();
    await expect(page.getByTestId('lesson-complete-next-btn')).toBeDisabled();

    await page.getByTestId('flag-input-chal-0-1').fill('wlc-syd-hq-01');
    await page.getByTestId('flag-submit-chal-0-1').click();
    await expect(page.getByTestId('challenge-solved-badge')).toBeVisible();
    await expect(page.getByTestId('lesson-complete-next-btn')).toBeEnabled();

    await page.getByTestId('lesson-complete-next-btn').click();
    await expect(page.getByTestId('challenge-chal-0-2')).toBeVisible();

    // Check interactive widgets & SVG diagrams
    await page.getByTestId('nav-sec-1-2').click();
    await expect(page.getByTestId('widget-field-classifier')).toBeVisible();

    await page.getByTestId('module-toggle-2').click();
    await page.getByTestId('nav-sec-2-4').click();
    await expect(page.getByTestId('svg-diagram-siem-pipeline')).toBeVisible();
    await page.getByTestId('log-parser-sample-waf').click();
    await expect(page.getByTestId('widget-log-parser')).toContainText(
      '203.0.113.104',
    );
    await page.getByTestId('log-parser-sample-dc').click();
    await expect(page.getByTestId('widget-log-parser')).toContainText(
      'dc-syd-01',
    );

    await page.getByTestId('module-toggle-3').click();
    await page.getByTestId('nav-sec-3-3').click();
    await expect(page.getByTestId('widget-query-lab')).toBeVisible();

    await page.getByTestId('module-toggle-4').click();
    await page.getByTestId('nav-sec-4-2').click();
    await expect(page.getByTestId('svg-diagram-attack-sequence')).toBeVisible();

    await page.getByTestId('module-toggle-6').click();
    await page.getByTestId('nav-sec-6-1').click();
    await expect(page.getByTestId('svg-diagram-risk-matrix')).toBeVisible();

    // Unlock AT2 and confirm zero literal backticks & zero SYN_FLOOD/ROGUE_AP answer spoilers
    await openPreviewControls(page);
    await page.getByTestId('demo-jump-assessment-btn').click();
    await page.getByTestId('switcher-hide-btn').click();
    await expect(page.getByTestId('at2-panel')).toBeVisible();
    const at2Text = await page.getByTestId('at2-panel').innerText();
    expect(at2Text).not.toContain('`source:wlc`');
    expect(at2Text).not.toContain('SYN_FLOOD');
    await expect(page.getByTestId('siem-row-EVT-132')).toContainText(
      'STATE_WARN',
    );

    // Payload drawer closes cleanly with Escape
    await page.getByTestId('siem-row-EVT-138').click();
    await expect(page.getByTestId('raw-payload-drawer')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('raw-payload-drawer')).toBeHidden();

    expect(errors).toEqual([]);
  });

  test('3. Full round-trip: Support requests -> Weak Attempt #1 (NYS) -> Student Results & Resubmission Attempt #2 (Satisfactory) -> RTO Governance, Cert Issue & Student SoA', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('./');
    await openPreviewControls(page);
    await page.getByTestId('reset-demo-btn').click();
    await page.getByTestId('nav-tab-student').click();
    await page.getByTestId('switcher-hide-btn').click();

    // A. Student Requests & Records: Message, Reasonable Adjustment, RPL, Appeal
    await page.getByTestId('student-tab-requests').click();
    await expect(page.getByTestId('student-requests-panel')).toBeVisible();

    await page
      .getByTestId('student-msg-input')
      .fill('Hi David, confirming whether dc-syd-01 +192s skew goes in Section 1.');
    await page.getByTestId('student-msg-send-btn').click();
    await expect(page.getByTestId('student-message-thread')).toContainText(
      '+192s skew',
    );

    await page
      .getByTestId('ra-notes-input')
      .fill('Requesting 15-minute live Q&A slot after 16:00 AEDT.');
    await page.getByTestId('ra-submit-btn').click();
    await expect(page.getByTestId('student-ra-list')).toContainText(
      'Extended live verbal Q&A',
    );

    await page.getByTestId('rpl-ref-input').fill('USI-SOA-2025-LACHLAN');
    await page.getByTestId('rpl-submit-btn').click();
    await expect(page.getByTestId('student-rpl-list')).toContainText(
      'USI-SOA-2025-LACHLAN',
    );

    await page
      .getByTestId('appeal-subject-input')
      .fill('Clarification on lab timeframe');
    await page
      .getByTestId('appeal-details-input')
      .fill('Requesting confirmation of 10-day marking turnaround policy.');
    await page.getByTestId('appeal-submit-btn').click();
    await expect(page.getByTestId('student-appeals-list')).toContainText(
      'Clarification on lab timeframe',
    );

    // B. Submit Weak Attempt #1
    await openPreviewControls(page);
    await page.getByTestId('demo-jump-assessment-btn').click();
    await page.getByTestId('switcher-hide-btn').click();

    await page.getByTestId('tab-at1').click();
    await page.getByTestId('input-at1_q1').fill('Mask passwords before SIEM.');
    await page.getByTestId('input-at1_q2').fill('Ask IT manager for logs.');
    await page.getByTestId('input-at1_q3').fill('Routers and firewalls log IPs.');
    await page.getByTestId('input-at1_q4').fill('SIEM correlates alerts.');

    await page.getByTestId('tab-at2').click();
    await page.getByTestId('flag-threat-EVT-106').click();
    await page.getByTestId('flag-threat-EVT-117').click();
    await page.getByTestId('flag-threat-EVT-112').click();
    // Mis-tag active SQLi EVT-109 as Benign FP
    await page.getByTestId('siem-row-EVT-109').click();
    await page
      .getByTestId('raw-payload-drawer')
      .getByRole('button', { name: 'False Positive (Benign)' })
      .click();
    await page.getByRole('button', { name: 'Done' }).click();

    await page.getByTestId('tab-at3').click();
    await page
      .getByTestId('at3-datasetScopeReliability')
      .fill('Looked through some firewall and web logs from Sydney.');
    await page
      .getByTestId('at3-discrepancyAnalysis')
      .fill('Saw SQL injection, SSH login failures, and a scan from 10.20.99.50.');
    await page
      .getByTestId('at3-remediationPlan')
      .fill('Block all three IPs on the perimeter firewall immediately.');

    await page.getByTestId('tab-at4').click();
    await expect(page.getByTestId('at4-readiness-warning')).toBeVisible();
    await page.getByTestId('verify-mode-call').click();
    await expect(page.getByTestId('live-call-slots')).not.toContainText(
      '31 Dec',
    );
    await page.getByTestId('live-call-slots').locator('button').first().click();
    await page.getByTestId('authenticity-checkbox').check();
    await page.getByTestId('submit-assessment-btn').click();
    await page.getByTestId('jump-to-trainer-btn').click();

    // C. Trainer Marks Attempt #1 Not Yet Satisfactory (checks RA notice & Missed Threat badge)
    await expect(page.getByTestId('trainer-ra-notice')).toContainText(
      'Extended live verbal Q&A',
    );
    await expect(page.getByTestId('trainer-at2-event-EVT-109')).toContainText(
      'Missed Threat (Marked FP)',
    );
    await expect(page.getByTestId('assist-recommendation-badge')).toContainText(
      'Not Yet Satisfactory',
    );

    await page.getByTestId('judge-element1-nys').click();
    await page.getByTestId('judge-element2-nys').click();
    await page.getByTestId('judge-element3-nys').click();
    await page.getByTestId('judge-overall-nys').click();
    await page
      .getByTestId('assessor-feedback-textarea')
      .fill(
        'Please review CHG-4812, identify the leaked token, DDoS, and Wi-Fi campaigns, and re-submit Attempt #2.',
      );
    await page.getByTestId('human-assessor-signoff-btn').click();
    await expect(page.getByTestId('signoff-confirmation-banner')).toBeVisible();

    // Trainer replies to Student Message & checks Assessor Matrix
    await page.getByTestId('trainer-portal-tab-messages').click();
    await page.getByTestId('msg-thread-stu-lachlan').click();
    await page
      .getByTestId('trainer-reply-input')
      .fill('Yes Lachlan, document the +192s dc-syd-01 drift in Section 1.');
    await page.getByTestId('trainer-reply-send-btn').click();
    await expect(page.getByTestId('trainer-message-thread')).toContainText(
      'document the +192s',
    );

    await page.getByTestId('trainer-portal-tab-matrix').click();
    await expect(page.getByTestId('trainer-matrix-panel')).toContainText(
      'TAE40122',
    );

    // D. Student sees NYS Feedback, Trainer Reply, & Clicks Revise & Submit Attempt #2
    await openPreviewControls(page);
    await page.getByTestId('nav-tab-student').click();
    await page.getByTestId('switcher-hide-btn').click();

    await page.getByTestId('student-tab-requests').click();
    await expect(page.getByTestId('student-message-thread')).toContainText(
      'document the +192s',
    );

    await page.getByTestId('student-tab-results').click();
    await expect(page.getByTestId('student-official-status')).toContainText(
      'Not Yet Satisfactory',
    );
    await expect(page.getByTestId('attempt-feedback-1')).toContainText(
      'review CHG-4812',
    );
    await page.getByTestId('revise-resubmit-btn').click();
    await expect(page.getByTestId('at1-panel')).toBeVisible();

    // Complete Attempt #2 cleanly & submit
    await openPreviewControls(page);
    await page.getByTestId('demo-prefill-lab-btn').click();
    await page.getByTestId('switcher-hide-btn').click();

    await page.getByTestId('tab-at2').click();
    const [csvDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('export-dataset-csv-btn').click(),
    ]);
    expect(csvDownload.suggestedFilename()).toBe(
      'portside-ictcys407-scoped-dataset.csv',
    );

    await page.getByTestId('tab-at3').click();
    const [mdDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('export-report-md-btn').click(),
    ]);
    expect(mdDownload.suggestedFilename()).toBe(
      'ictcys407-threat-intelligence-report.md',
    );

    await page.getByTestId('tab-at4').click();
    await page.getByTestId('submit-assessment-btn').click();
    await page.getByTestId('jump-to-trainer-btn').click();

    // E. Trainer sees Attempt #2 + Attempt #1 history, signs off Satisfactory
    await page.getByTestId('trainer-portal-tab-queue').click();
    await expect(page.getByTestId('trainer-evidence-pane')).toContainText(
      'Attempt #2',
    );
    await expect(page.getByTestId('trainer-attempt-history')).toBeVisible();
    await expect(page.getByTestId('assist-recommendation-badge')).toContainText(
      'Satisfactory',
    );

    await page.getByTestId('judge-element1-sat').click();
    await page.getByTestId('judge-element2-sat').click();
    await page.getByTestId('judge-element3-sat').click();
    await page.getByTestId('judge-overall-sat').click();
    await page.getByTestId('human-assessor-signoff-btn').click();
    await page.getByTestId('go-to-rto-admin-btn').click();

    // F. Partner RTO Admin: Mapping CSV, Governance approvals, Audit Log export, Audit Bundle, Cert Issue, STARS Sync
    await page.getByTestId('rto-tab-mapping').click();
    await expect(page.getByTestId('rto-mapping-panel')).not.toContainText(
      '6.4',
    );
    const [mapCsv] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('export-mapping-csv-btn').click(),
    ]);
    expect(mapCsv.suggestedFilename()).toBe('ictcys407-tas-mapping-matrix.csv');

    await page.getByTestId('rto-tab-governance').click();
    await page
      .getByTestId('rto-rpl-list')
      .getByRole('button', { name: 'Approve' })
      .first()
      .click();
    await expect(page.getByTestId('rto-rpl-list')).toContainText('Approved');
    await page
      .getByTestId('rto-appeals-list')
      .getByRole('button', { name: 'Resolve' })
      .first()
      .click();
    await expect(page.getByTestId('rto-appeals-list')).toContainText('Resolved');

    await page.getByTestId('rto-tab-audit').click();
    const [auditLogJson] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('export-audit-log-btn').click(),
    ]);
    expect(auditLogJson.suggestedFilename()).toBe(
      'rto-compliance-audit-log.json',
    );

    await page.getByTestId('rto-tab-register').click();
    const [auditDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('download-audit-stu-lachlan').click(),
    ]);
    const auditJson = JSON.parse(
      fs.readFileSync((await auditDownload.path())!, 'utf-8'),
    );
    expect(auditJson.student.name).toBe('Lachlan Reid');
    expect(
      auditJson.assessmentEvidence.humanAssessorRecord.signedOffBy,
    ).toBe('David Kowalski');

    await page.getByTestId('issue-cert-stu-lachlan').click();
    await expect(page.getByTestId('cert-preview-modal')).toContainText(
      '[Partner RTO Name] (RTO #XXXXX)',
    );
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('cert-preview-modal')).toBeHidden();

    await page.getByTestId('sync-stars-btn').click();
    await expect(page.getByTestId('stars-sync-complete')).toBeVisible({
      timeout: 5000,
    });
    await page.getByRole('button', { name: 'Done' }).click();

    // G. Student Results & Feedback immediately shows Issued Statement of Attainment!
    await openPreviewControls(page);
    await page.getByTestId('nav-tab-student').click();
    await page.getByTestId('switcher-hide-btn').click();
    await page.getByTestId('student-tab-results').click();
    await expect(page.getByTestId('student-official-status')).toContainText(
      'Statement of Attainment Issued',
    );
    await expect(page.getByTestId('student-soa-card')).toBeVisible();
    await page.getByTestId('student-view-soa-btn').click();
    await expect(page.getByTestId('student-soa-modal')).toContainText(
      '[Partner RTO Name] (RTO #XXXXX)',
    );
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('student-soa-modal')).toBeHidden();

    expect(errors).toEqual([]);
  });

  test('4. Zero AI text audit + responsive non-overlap audit at desktop (1440x900) and mobile (390x844)', async ({
    page,
  }) => {
    const viewports = [
      { name: 'desktop', width: 1440, height: 900 },
      { name: 'mobile', width: 390, height: 844 },
    ];
    const tabs = ['storefront', 'student', 'trainer', 'rto-admin'] as const;

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('./#/storefront');

      const enrolBox = await page.getByTestId('enrol-now-btn').boundingBox();
      const pillBox = await page
        .getByTestId('switcher-expand-btn')
        .boundingBox();
      if (enrolBox && pillBox) {
        const overlaps =
          enrolBox.x < pillBox.x + pillBox.width &&
          enrolBox.x + enrolBox.width > pillBox.x &&
          enrolBox.y < pillBox.y + pillBox.height &&
          enrolBox.y + enrolBox.height > pillBox.y;
        expect(overlaps).toBe(false);
      }

      for (const tab of tabs) {
        await openPreviewControls(page);
        await page.getByTestId(`nav-tab-${tab}`).click();
        await page.getByTestId('switcher-hide-btn').click();
        await page.waitForTimeout(100);

        const text = await page.locator('body').innerText();
        expect(text, `AI reference found on ${tab}`).not.toMatch(
          /\bAI\b|Co-Pilot|Copilot|\bLLM\b/i,
        );

        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(
          overflow,
          `Horizontal overflow on ${tab} at ${vp.name}`,
        ).toBeLessThanOrEqual(1);
      }
    }
  });
});

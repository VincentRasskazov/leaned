import { expect, test } from '@playwright/test';
import fs from 'node:fs';

async function openPreviewControls(page: import('@playwright/test').Page) {
  const expandBtn = page.getByTestId('switcher-expand-btn');
  if (await expandBtn.isVisible()) {
    await expandBtn.click();
  }
  await expect(page.getByTestId('floating-view-switcher')).toBeVisible();
}

test.describe('Lean Education HTB Academy Flagship Verification', () => {
  test('1. Storefront B2C/B2B pricing, Section 18 cap, VET accuracy, modals, and live enrolment syncing to RTO Admin', async ({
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

    // VET & Compliance checks: ICTSS00149 (5-unit Intermediate Roles), ICTSAS526 + 9 electives, no Price Match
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
    await expect(page.locator('footer')).not.toContainText(
      'Price Match Guarantee',
    );

    // Check Section 18 tooltip wording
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

    // Verify B2C upfront strictly < $1,500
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

    // Enquiry modal
    await page.getByTestId('open-enquiry-btn').click();
    await page.fill('#enq-name', "Rachel O'Brien");
    await page.fill('#enq-email', 'rachel.obrien@domain.com.au');
    await page.getByTestId('enquiry-submit-btn').click();
    await expect(page.getByTestId('enquiry-confirmation')).toBeVisible();
    await page.getByRole('button', { name: 'Done' }).click();

    // Checkout -> RTO Admin sync
    await page.getByTestId('enrol-now-btn').click();
    await page.fill('#checkout-name', 'Daniel Kowalski');
    await page.fill('#checkout-email', 'daniel.kowalski@sydneytech.com.au');
    await page.fill('#checkout-usi', '4K8M2P9Q7R');
    await page.getByTestId('checkout-submit-btn').click();
    await expect(page.getByTestId('checkout-confirmation')).toBeVisible();
    await page.getByTestId('view-enrolled-in-rto-btn').click();

    await expect(page.getByTestId('rto-roster-table')).toContainText(
      'Daniel Kowalski',
    );
    await expect(page.getByTestId('kpi-active-students')).toContainText('7');
    expect(errors).toEqual([]);
  });

  test('2. Login modal 1-click roles + Multi-Module HTB Academy reader, SVG diagrams & hands-on flags', async ({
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
    await expect(page.getByTestId('student-lesson-reader')).toBeVisible();

    // Section 0.1 renders Network Topology SVG diagram + Flag challenge
    // Progression gate: Mark Complete & Next MUST be disabled until challenge is solved
    await expect(
      page.getByTestId('svg-diagram-network-topology'),
    ).toBeVisible();
    await expect(page.getByTestId('student-assessment-nav-btn')).toBeDisabled();
    await expect(page.getByTestId('lesson-complete-next-btn')).toBeDisabled();
    await expect(page.getByTestId('lesson-gate-hint')).toBeVisible();

    await page.getByTestId('flag-input-chal-0-1').fill('wlc-syd-hq-01');
    await page.getByTestId('flag-submit-chal-0-1').click();
    await expect(page.getByTestId('challenge-solved-badge')).toBeVisible();
    await expect(page.getByTestId('lesson-complete-next-btn')).toBeEnabled();

    // Advance via Mark Complete & Next -> Section 0.2
    await page.getByTestId('lesson-complete-next-btn').click();
    await expect(page.getByTestId('challenge-chal-0-2')).toBeVisible();

    // Jump to Module 1 Section 1.2 (Interactive Field Classifier widget)
    await page.getByTestId('nav-sec-1-2').click();
    await expect(page.getByTestId('widget-field-classifier')).toBeVisible();

    // Jump to Module 2 Section 2.4 (SIEM Pipeline SVG + 3-line Log Parser widget)
    await page.getByTestId('module-toggle-2').click();
    await page.getByTestId('nav-sec-2-4').click();
    await expect(page.getByTestId('svg-diagram-siem-pipeline')).toBeVisible();
    await expect(page.getByTestId('widget-log-parser')).toBeVisible();
    await page.getByTestId('log-parser-sample-waf').click();
    await expect(page.getByTestId('widget-log-parser')).toContainText(
      '203.0.113.104',
    );
    await page.getByTestId('log-parser-sample-dc').click();
    await expect(page.getByTestId('widget-log-parser')).toContainText(
      'dc-syd-01',
    );

    // Jump to Module 3 Section 3.3 (Interactive Query Lab)
    await page.getByTestId('module-toggle-3').click();
    await page.getByTestId('nav-sec-3-3').click();
    await expect(page.getByTestId('widget-query-lab')).toBeVisible();

    // Jump to Module 4 Section 4.2 (Attack Sequence SVG) & Module 6 Section 6.1 (5x5 Risk Matrix SVG)
    await page.getByTestId('module-toggle-4').click();
    await page.getByTestId('nav-sec-4-2').click();
    await expect(page.getByTestId('svg-diagram-attack-sequence')).toBeVisible();

    await page.getByTestId('module-toggle-6').click();
    await page.getByTestId('nav-sec-6-1').click();
    await expect(page.getByTestId('svg-diagram-risk-matrix')).toBeVisible();
    await expect(page.getByTestId('widget-risk-calculator')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('3. Full AT1–AT4 workflow, SIEM key:value queries, CSV/MD exports, Trainer sign-off & RTO Mapping Matrix', async ({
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
    await page.getByTestId('demo-jump-assessment-btn').click();
    await page.getByTestId('switcher-hide-btn').click();

    // AT2 SIEM Workbench: test key:value filters across Wi-Fi, API, WAF, Router
    await expect(page.getByTestId('at2-panel')).toBeVisible();
    await page.getByTestId('siem-search-input').fill('source:wlc');
    await expect(page.getByTestId('siem-row-EVT-138')).toBeVisible();

    // Open Raw Payload Drawer on EVT-138 (Evil Twin rogue AP)
    await page.getByTestId('siem-row-EVT-138').click();
    await expect(page.getByTestId('raw-payload-drawer')).toContainText(
      'DE:AD:BE:EF:44:10',
    );
    await page.getByRole('button', { name: 'Done' }).click();

    // Open Reference Drawer -> Change Register & verify CHG-4812
    await page.getByTestId('open-ref-changes-btn').click();
    await expect(page.getByTestId('change-register-panel')).toContainText(
      'CHG-4812',
    );
    await page.getByTestId('close-ref-drawer-btn').click();

    // Export Scoped Dataset CSV (PC 1.4)
    const [csvDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('export-dataset-csv-btn').click(),
    ]);
    expect(csvDownload.suggestedFilename()).toBe(
      'portside-ictcys407-scoped-dataset.csv',
    );

    // Pre-fill full demo portfolio & export AT3 Markdown report
    await openPreviewControls(page);
    await page.getByTestId('demo-prefill-lab-btn').click();
    await page.getByTestId('switcher-hide-btn').click();

    await page.getByTestId('tab-at3').click();
    const [mdDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('export-report-md-btn').click(),
    ]);
    expect(mdDownload.suggestedFilename()).toBe(
      'ictcys407-threat-intelligence-report.md',
    );

    // Submit AT1–AT4 Portfolio on AT4 tab
    await page.getByTestId('tab-at4').click();
    await expect(page.getByTestId('walkthrough-preview-card')).toBeVisible();
    await page.getByTestId('submit-assessment-btn').click();
    await expect(page.getByTestId('submission-success-toast')).toBeVisible();
    await page.getByTestId('jump-to-trainer-btn').click();

    // Trainer Desk: verify Lachlan Reid's submission evaluates as Satisfactory across all 5 campaigns
    await page.getByTestId('queue-item-stu-lachlan').click();
    await expect(page.getByTestId('assist-recommendation-badge')).toContainText(
      'Satisfactory',
    );
    await expect(page.getByTestId('trainer-at2-pane')).toContainText('5 / 5');

    // Toggle Element 1, Element 2, Element 3, AND Overall Competency
    await expect(page.getByTestId('human-assessor-signoff-btn')).toBeDisabled();
    await page.getByTestId('judge-element1-sat').click();
    await page.getByTestId('judge-element2-sat').click();
    await page.getByTestId('judge-element3-sat').click();
    await page.getByTestId('judge-overall-sat').click();
    await expect(page.getByTestId('human-assessor-signoff-btn')).toBeEnabled();
    await page.getByTestId('human-assessor-signoff-btn').click();

    await expect(page.getByTestId('signoff-confirmation-banner')).toBeVisible();
    await page.getByTestId('go-to-rto-admin-btn').click();

    // RTO Admin: verify ICTCYS407 Mapping Matrix modal (no broken 6.4 reference)
    await page.getByTestId('open-mapping-matrix-btn').click();
    await expect(page.getByTestId('mapping-matrix-modal')).toContainText(
      'PC 1.1',
    );
    await expect(page.getByTestId('mapping-matrix-modal')).toContainText(
      'KE 4–6',
    );
    await expect(page.getByTestId('mapping-matrix-modal')).not.toContainText(
      '6.4',
    );
    await page.getByTestId('close-mapping-matrix-btn').click();

    // Verify Audit Bundle download contains AT1–AT4 + Mapping Snapshot + Human Sign-Off
    const [auditDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('download-audit-stu-lachlan').click(),
    ]);
    const auditJson = JSON.parse(
      fs.readFileSync((await auditDownload.path())!, 'utf-8'),
    );
    expect(auditJson.student.name).toBe('Lachlan Reid');
    expect(auditJson.unitMappingSnapshot.length).toBeGreaterThanOrEqual(15);
    expect(
      auditJson.assessmentEvidence.humanAssessorRecord.signedOffBy,
    ).toBe('David Kowalski');

    // Issue Certificate & run SMS/STARS Sync
    await page.getByTestId('issue-cert-stu-lachlan').click();
    await expect(page.getByTestId('cert-preview-modal')).toContainText(
      '[Partner RTO Name] (RTO #XXXXX)',
    );
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.getByTestId('roster-row-stu-lachlan')).toContainText(
      'Issued',
    );

    await page.getByTestId('sync-stars-btn').click();
    await expect(page.getByTestId('stars-sync-complete')).toBeVisible({
      timeout: 5000,
    });
    await page.getByRole('button', { name: 'Done' }).click();

    expect(errors).toEqual([]);
  });

  test('4. Weak live submission catches missed Wi-Fi/DDoS/Token threats & misflagged CAB scan as Not Yet Satisfactory', async ({
    page,
  }) => {
    await page.goto('./');
    await openPreviewControls(page);
    await page.getByTestId('reset-demo-btn').click();
    await page.getByTestId('demo-jump-assessment-btn').click();
    await page.getByTestId('switcher-hide-btn').click();

    // Enter brief AT1 answers on 4 questions
    await page.getByTestId('tab-at1').click();
    await page.getByTestId('input-at1_q1').fill('Mask passwords before SIEM.');
    await page.getByTestId('input-at1_q2').fill('Ask IT manager for logs.');
    await page.getByTestId('input-at1_q3').fill('Routers and firewalls log IPs.');
    await page.getByTestId('input-at1_q4').fill('SIEM correlates alerts.');

    // AT2: Flag SQLi + SSH + misflag CHG-4812 Nessus scan (EVT-112), AND mis-tag active SQLi EVT-109 as Benign (FP)
    await page.getByTestId('tab-at2').click();
    await page.getByTestId('flag-threat-EVT-106').click();
    await page.getByTestId('flag-threat-EVT-117').click();
    await page.getByTestId('flag-threat-EVT-112').click();
    await page.getByTestId('siem-row-EVT-109').click();
    await page
      .getByTestId('raw-payload-drawer')
      .getByRole('button', { name: 'False Positive (Benign)' })
      .click();
    await page.getByRole('button', { name: 'Done' }).click();

    // AT3: Brief weak report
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

    // AT4: Completeness warning is visible, book live call (dynamic upcoming weekday), tick authenticity + submit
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
    await expect(page.getByTestId('assist-recommendation-badge')).toContainText(
      'Not Yet Satisfactory',
    );
    // Verify Trainer Desk accurately labels active threat EVT-109 tagged 'benign' as Missed Threat (Marked FP)
    await expect(page.getByTestId('trainer-at2-event-EVT-109')).toContainText(
      'Missed Threat (Marked FP)',
    );
    await expect(page.getByTestId('criterion-card-element2')).toContainText(
      'CHG-4812',
    );
    await expect(page.getByTestId('criterion-card-element2')).toContainText(
      'Wi-Fi',
    );
  });

  test('5. Responsive & non-overlap audit at desktop (1440x900) and mobile (390x844)', async ({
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

      // Confirm collapsed Preview Controls pill never covers Enrol button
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

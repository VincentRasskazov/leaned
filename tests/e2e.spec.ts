import { expect, test } from '@playwright/test';
import fs from 'node:fs';

test.describe('Lean Education End-to-End Verification', () => {
  test('1. Storefront pricing, Clause 18 cap, enquiry modal, and live demo checkout to RTO Admin', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('./');
    await expect(page.getByTestId('preview-footer-notice')).toBeVisible();

    // Check robots noindex meta tag
    const robotsContent = await page
      .locator('meta[name="robots"]')
      .getAttribute('content');
    expect(robotsContent).toBe('noindex, nofollow');

    // Verify B2C upfront is strictly under $1,500
    const upfrontText = await page
      .getByTestId('b2c-upfront-amount')
      .textContent();
    expect(upfrontText).toContain('$995 upfront');
    const upfrontMatch = (upfrontText ?? '').match(/\$(\d+)/);
    const upfrontValue = Number(upfrontMatch?.[1] ?? 0);
    expect(upfrontValue).toBe(995);
    expect(upfrontValue).toBeLessThan(1500);

    // Toggle to Team (B2B) and test seat calculator volume discount
    await page.getByTestId('toggle-b2b').click();
    await expect(page.getByTestId('b2b-pricing-panel')).toBeVisible();
    await expect(page.getByTestId('b2b-seats-value')).toHaveText('6');
    const total6 = await page.getByTestId('b2b-total-price').textContent();
    expect(total6).toContain('$11,286');

    await page.getByTestId('b2b-seats-inc').click();
    await expect(page.getByTestId('b2b-seats-value')).toHaveText('7');

    // Switch back to Individual (B2C)
    await page.getByTestId('toggle-b2c').click();

    // Test Request Course Guide / Enquire modal
    await page.getByTestId('open-enquiry-btn').click();
    await expect(page.getByTestId('enquiry-modal')).toBeVisible();
    await page.fill('#enq-name', "Rachel O'Brien");
    await page.fill('#enq-email', 'rachel.obrien@example.com.au');
    await page.getByTestId('enquiry-submit-btn').click();
    await expect(page.getByTestId('enquiry-confirmation')).toBeVisible();
    await page.getByRole('button', { name: 'Done' }).click();

    // Complete Demo Checkout and verify student lands in RTO Admin roster
    await page.getByTestId('enrol-now-btn').click();
    await expect(page.getByTestId('checkout-modal')).toBeVisible();
    await page.fill('#checkout-name', 'Daniel Kowalski');
    await page.fill('#checkout-email', 'daniel.kowalski@sydneytech.com.au');
    await page.fill('#checkout-usi', '4K8M2P9Q7R');
    await page.getByTestId('checkout-submit-btn').click();

    await expect(page.getByTestId('checkout-confirmation')).toBeVisible();
    await page.getByTestId('view-enrolled-in-rto-btn').click();

    await expect(page.getByTestId('rto-roster-table')).toContainText(
      'Daniel Kowalski',
    );
    await expect(page.getByTestId('rto-roster-table')).toContainText(
      '4K8M2P9Q7R',
    );
    await expect(page.getByTestId('kpi-active-students')).toContainText('7');

    expect(errors).toEqual([]);
  });

  test('2. Portal Login Modal and floating view switcher collapse/expand work cleanly', async ({
    page,
  }) => {
    await page.goto('./');

    // Test floating view switcher collapse / expand
    await page.getByTestId('switcher-hide-btn').click();
    await expect(page.getByTestId('switcher-expand-btn')).toBeVisible();
    await page.getByTestId('switcher-expand-btn').click();
    await expect(page.getByTestId('floating-view-switcher')).toBeVisible();

    // Student role
    await page.getByTestId('portal-login-btn').click();
    await expect(page.getByTestId('login-modal')).toBeVisible();
    await page.getByTestId('demo-login-student').click();
    await expect(page.getByTestId('login-modal')).not.toBeVisible();
    await expect(page.getByTestId('student-learning-module')).toBeVisible();

    // Trainer role
    await page.getByTestId('portal-login-btn').click();
    await page.getByTestId('demo-login-trainer').click();
    await expect(page.getByTestId('trainer-evidence-pane')).toBeVisible();

    // Partner RTO role
    await page.getByTestId('portal-login-btn').click();
    await page.getByTestId('demo-login-rto').click();
    await expect(page.getByTestId('rto-roster-table')).toBeVisible();
  });

  test('3. Full Student -> Trainer -> RTO Admin cross-role lifecycle with reactive Marking Assistant', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('./');
    await page.getByTestId('reset-demo-btn').click();

    // Navigate to Student View via Storefront Open lab link
    await page.getByTestId('unit-preview-lab-btn').click();
    await expect(page.getByTestId('student-learning-module')).toBeVisible();

    // Verify Step 2 is strictly locked before learning completion
    await expect(page.getByTestId('step-2-lock-status')).toContainText(
      'Locked',
    );
    await expect(page.getByTestId('student-step-2-btn')).toBeDisabled();

    // Answer both knowledge check questions correctly to unlock Step 2
    await page.getByTestId('quiz-q1-opt-1').click();
    await page.getByTestId('quiz-q2-opt-1').click();

    await expect(page.getByTestId('student-step-2-btn')).toBeEnabled();
    await page.getByTestId('proceed-to-lab-btn').click();
    await expect(page.getByTestId('student-siem-lab')).toBeVisible();

    // Filter SIEM logs & inspect payloads
    await page.getByTestId('siem-severity-filter').selectOption('Critical');
    await expect(page.getByTestId('siem-row-LOG-003')).toBeVisible();
    await expect(page.getByTestId('siem-row-LOG-008')).toBeVisible();
    await page.getByTestId('siem-row-LOG-003').click();
    await expect(page.getByTestId('raw-payload-inspector')).toContainText(
      'UNION SELECT',
    );
    await page.getByTestId('flag-threat-LOG-003').click();
    await page.getByTestId('siem-row-LOG-008').click();
    await page.getByTestId('flag-threat-LOG-008').click();

    // Reset filter and find Threat #3 (LOG-011) + False Positive (LOG-006)
    await page.getByTestId('siem-severity-filter').selectOption('All');
    await page.getByTestId('siem-search-input').fill('svc_client_secret');
    await expect(page.getByTestId('siem-row-LOG-011')).toBeVisible();
    await page.getByTestId('siem-row-LOG-011').click();
    await page.getByTestId('flag-threat-LOG-011').click();

    await page.getByTestId('siem-search-input').fill('10.0.0.250');
    await page.getByTestId('flag-benign-LOG-006').click();
    await page.getByTestId('siem-search-input').fill('');

    await expect(page.getByTestId('flagged-threat-count')).toContainText('3');

    // Submit button must remain disabled until report, walkthrough, and authenticity checkbox are completed
    await expect(page.getByTestId('submit-assessment-btn')).toBeDisabled();

    await page.getByTestId('load-sample-report-btn').click();
    await page.getByTestId('attach-simulated-walkthrough-btn').click();
    await expect(page.getByTestId('walkthrough-preview-card')).toBeVisible();
    await page.getByTestId('authenticity-checkbox').check();

    await expect(page.getByTestId('submit-assessment-btn')).toBeEnabled();
    await page.getByTestId('submit-assessment-btn').click();

    await expect(page.getByTestId('submission-success-toast')).toBeVisible();
    await page.getByTestId('jump-to-trainer-btn').click();

    // Trainer View: verify Callum O'Brien's incomplete submission triggers deterministic NYS detection
    await page.getByTestId('queue-item-stu-callum').click();
    await expect(page.getByTestId('assist-recommendation-badge')).toContainText(
      'Not Yet Satisfactory',
    );
    await expect(page.getByTestId('criterion-card-element2')).toContainText(
      'Misclassified benign/false-positive log',
    );
    await expect(page.getByTestId('criterion-card-element3')).toContainText(
      'Threat 3',
    );

    // Switch back to Lachlan Reid's brand-new live submission
    await page.getByTestId('queue-item-stu-lachlan').click();
    await expect(page.getByTestId('queue-item-stu-lachlan')).toContainText(
      'New',
    );
    await expect(page.getByTestId('assist-recommendation-badge')).toContainText(
      'Satisfactory',
    );

    // Human Assessor Sign-Off button must be disabled until all 3 checkpoints are manually toggled
    await expect(page.getByTestId('human-assessor-signoff-btn')).toBeDisabled();
    await page.getByTestId('judge-element1-sat').click();
    await page.getByTestId('judge-element2-sat').click();
    await page.getByTestId('judge-element3-sat').click();
    await expect(page.getByTestId('human-assessor-signoff-btn')).toBeEnabled();
    await page.getByTestId('human-assessor-signoff-btn').click();

    await expect(page.getByTestId('signoff-confirmation-banner')).toBeVisible();
    await page.getByTestId('go-to-rto-admin-btn').click();

    // RTO Admin View: Lachlan Reid is now Ready for Certificate
    const lachlanRow = page.getByTestId('roster-row-stu-lachlan');
    await expect(lachlanRow).toContainText('Human verified');
    await expect(lachlanRow).toContainText('David Kowalski (TAE40122)');
    await expect(page.getByTestId('kpi-ready-certs')).toContainText('3');

    // Download Audit Bundle and verify downloaded JSON contents
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('download-audit-stu-lachlan').click(),
    ]);
    const downloadPath = await download.path();
    expect(downloadPath).toBeTruthy();
    const bundleContent = JSON.parse(fs.readFileSync(downloadPath!, 'utf-8'));
    expect(bundleContent.student.name).toBe('Lachlan Reid');
    expect(bundleContent.assessmentEvidence.humanAssessorRecord.signedOffBy).toBe(
      'David Kowalski',
    );

    // Issue Certificate for Lachlan Reid
    await page.getByTestId('issue-cert-stu-lachlan').click();
    await expect(page.getByTestId('cert-preview-modal')).toBeVisible();
    await expect(page.getByTestId('cert-preview-modal')).toContainText(
      '[Partner RTO Name] (RTO #XXXXX)',
    );
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(lachlanRow).toContainText('Issued');

    // Export ASQA Validation Sample
    const [validationDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('export-validation-btn').click(),
    ]);
    expect(validationDownload.suggestedFilename()).toBe(
      'asqa-outcome-1-5-validation-sample.json',
    );

    // Run SMS / STARS Sync Drawer
    await page.getByTestId('sync-stars-btn').click();
    await expect(page.getByTestId('stars-sync-drawer')).toBeVisible();
    await expect(page.getByTestId('stars-sync-complete')).toBeVisible({
      timeout: 5000,
    });
    await page.getByRole('button', { name: 'Done' }).click();

    // Verify Reset Demo Data restores clean state
    await page.getByTestId('reset-demo-btn').click();
    await expect(page.getByTestId('reset-toast')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('4. Responsive layout check at desktop (1440x900) and mobile (390x844) with zero horizontal overflow', async ({
    page,
  }) => {
    const viewports = [
      { name: 'desktop', width: 1440, height: 900 },
      { name: 'mobile', width: 390, height: 844 },
    ];
    const tabs = ['storefront', 'student', 'trainer', 'rto-admin'] as const;

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('./');

      for (const tab of tabs) {
        await page.getByTestId(`nav-tab-${tab}`).click();
        await page.waitForTimeout(100);
        const overflow = await page.evaluate(() => {
          return (
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth
          );
        });
        expect(
          overflow,
          `Horizontal overflow detected on ${tab} at ${vp.name}`,
        ).toBeLessThanOrEqual(1);
      }
    }
  });

  test('5. Live weak student submission triggers real deterministic Not Yet Satisfactory gaps', async ({
    page,
  }) => {
    await page.goto('./');
    await page.getByTestId('reset-demo-btn').click();
    await page.getByTestId('nav-tab-student').click();

    // Use Skip to lab (demo) shortcut
    await page.getByTestId('quick-complete-learning-btn').click();
    await expect(page.getByTestId('student-siem-lab')).toBeVisible();

    // Intentionally flag 2 threats + 1 benign false positive, and enter weak report missing Threat 3 & remediations
    await page.getByTestId('flag-threat-LOG-003').click();
    await page.getByTestId('flag-threat-LOG-008').click();
    await page.getByTestId('flag-threat-LOG-006').click();

    await page
      .getByTestId('triage-report-textarea')
      .fill(
        'Looked at some alerts and saw a few suspicious events from 192.168.1.104 and 203.0.113.88. Looks risky so maybe block them.',
      );
    await page.getByTestId('attach-simulated-walkthrough-btn').click();
    await page.getByTestId('authenticity-checkbox').check();
    await page.getByTestId('submit-assessment-btn').click();

    await page.getByTestId('jump-to-trainer-btn').click();
    await expect(page.getByTestId('assist-recommendation-badge')).toContainText(
      'Not Yet Satisfactory',
    );
    await expect(page.getByTestId('criterion-card-element2')).toContainText(
      'LOG-011',
    );
    await expect(page.getByTestId('criterion-card-element2')).toContainText(
      'Misclassified benign/false-positive log',
    );
    await expect(page.getByTestId('criterion-card-element3')).toContainText(
      'Threat 3',
    );
  });
});

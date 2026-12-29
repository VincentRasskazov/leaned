import { expect, test } from '@playwright/test';
import fs from 'node:fs';

async function openDemoSwitcher(page: import('@playwright/test').Page) {
  const expandBtn = page.getByTestId('switcher-expand-btn');
  if (await expandBtn.isVisible()) {
    await expandBtn.click();
  }
  await expect(page.getByTestId('floating-view-switcher')).toBeVisible();
}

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

    // Floating switcher must default collapsed so it never blocks page elements
    await expect(page.getByTestId('switcher-expand-btn')).toBeVisible();

    const robotsContent = await page
      .locator('meta[name="robots"]')
      .getAttribute('content');
    expect(robotsContent).toBe('noindex, nofollow');

    // Verify B2C upfront is strictly under $1,500
    const upfrontText = await page
      .getByTestId('b2c-upfront-amount')
      .textContent();
    expect(upfrontText).toContain('$995');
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

  test('2. Portal Login Modal and collapsible Demo Controls switch views cleanly', async ({
    page,
  }) => {
    await page.goto('./');

    // Expand and collapse demo switcher
    await openDemoSwitcher(page);
    await page.getByTestId('switcher-hide-btn').click();
    await expect(page.getByTestId('switcher-expand-btn')).toBeVisible();

    // Student role via Login modal
    await page.getByTestId('portal-login-btn').click();
    await expect(page.getByTestId('login-modal')).toBeVisible();
    await page.getByTestId('demo-login-student').click();
    await expect(page.getByTestId('login-modal')).not.toBeVisible();
    await expect(page.getByTestId('student-lesson-view')).toBeVisible();

    // Trainer role
    await page.getByTestId('portal-login-btn').click();
    await page.getByTestId('demo-login-trainer').click();
    await expect(page.getByTestId('trainer-evidence-pane')).toBeVisible();

    // Partner RTO role
    await page.getByTestId('portal-login-btn').click();
    await page.getByTestId('demo-login-rto').click();
    await expect(page.getByTestId('rto-roster-table')).toBeVisible();
  });

  test('3. Full 5-lesson progression -> AT1/AT2/AT3 submission -> Trainer sign-off -> RTO Admin issuance', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('./');
    await openDemoSwitcher(page);
    await page.getByTestId('reset-demo-btn').click();
    await page.getByTestId('switcher-hide-btn').click();

    // Navigate to Student View via Storefront Open unit link
    await page.getByTestId('unit-preview-lab-btn').click();
    await expect(page.getByTestId('student-lesson-view')).toBeVisible();

    // Assessment must be locked before all 5 lesson checks are passed
    await expect(page.getByTestId('student-assessment-nav-btn')).toBeDisabled();

    // Complete all 5 lessons (including Lesson 1.3 interactive mini-query sandbox)
    await page.getByTestId('check-1-1-opt-1').click();

    await page.getByTestId('nav-lesson-1-2').click();
    await page.getByTestId('check-1-2-opt-1').click();

    await page.getByTestId('nav-lesson-1-3').click();
    await expect(page.getByTestId('lesson-mini-query')).toBeVisible();
    await page.getByRole('button', { name: 'bytes > 1 MB' }).click();
    await expect(page.getByTestId('lesson-mini-query')).toContainText('18.4 MB');
    await page.getByTestId('check-1-3-opt-1').click();

    await page.getByTestId('nav-lesson-1-4').click();
    await page.getByTestId('check-1-4-opt-1').click();

    await page.getByTestId('nav-lesson-1-5').click();
    await page.getByTestId('check-1-5-opt-1').click();

    // Assessment is now unlocked!
    await expect(page.getByTestId('student-assessment-nav-btn')).toBeEnabled();
    await page.getByTestId('proceed-to-assessment-btn').click();
    await expect(page.getByTestId('at1-panel')).toBeVisible();

    // AT1: Fill written knowledge answers
    await page.getByTestId('fill-sample-at1-btn').click();
    await page.getByTestId('at1-next-btn').click();
    await expect(page.getByTestId('at2-panel')).toBeVisible();

    // AT2: Check Change Tickets & Asset Register (verifies CHG-4192 for 10.0.0.250)
    await page.getByTestId('at2-subtab-register').click();
    await expect(page.getByTestId('change-register-panel')).toContainText(
      'CHG-4192',
    );
    await page.getByTestId('at2-subtab-siem').click();

    // Filter unlabelled raw SIEM events & inspect payloads
    await page.getByTestId('siem-source-filter').selectOption('nginx-waf');
    await page.getByTestId('siem-row-EVT-006').click();
    await expect(page.getByTestId('raw-payload-inspector')).toContainText(
      'UNION SELECT',
    );
    await page.getByTestId('flag-threat-EVT-006').click();

    await page.getByTestId('siem-source-filter').selectOption('sshd-bastion');
    await page.getByTestId('siem-row-EVT-014').click();
    await page.getByTestId('flag-threat-EVT-014').click();

    await page.getByTestId('siem-source-filter').selectOption('api-gw');
    await page.getByTestId('siem-row-EVT-021').click();
    await expect(page.getByTestId('raw-payload-inspector')).toContainText(
      'svc_client_secret_prod_v2',
    );
    await page.getByTestId('flag-threat-EVT-021').click();

    // Mark CHG-4192 scanner EVT-010 as benign
    await page.getByTestId('siem-source-filter').selectOption('edge-fw');
    await page.getByTestId('flag-benign-EVT-010').click();
    await page.getByTestId('siem-source-filter').selectOption('All');

    await page.getByTestId('at2-next-btn').click();
    await expect(page.getByTestId('at3-panel')).toBeVisible();

    // AT3: Fill structured 4-field report, attach walkthrough, tick authenticity, submit
    await expect(page.getByTestId('submit-assessment-btn')).toBeDisabled();
    await page.getByTestId('load-sample-report-btn').click();
    await page.getByTestId('attach-simulated-walkthrough-btn').click();
    await expect(page.getByTestId('walkthrough-preview-card')).toBeVisible();
    await page.getByTestId('authenticity-checkbox').check();

    await expect(page.getByTestId('submit-assessment-btn')).toBeEnabled();
    await page.getByTestId('submit-assessment-btn').click();

    await expect(page.getByTestId('submission-success-toast')).toBeVisible();
    await page.getByTestId('jump-to-trainer-btn').click();

    // Trainer View: verify Callum O'Brien's incomplete submission triggers deterministic NYS gaps
    await page.getByTestId('queue-item-stu-callum').click();
    await expect(page.getByTestId('assist-recommendation-badge')).toContainText(
      'Not Yet Satisfactory',
    );
    await expect(page.getByTestId('criterion-card-element2')).toContainText(
      'CHG-4192',
    );

    // Switch back to Lachlan Reid's live submission and verify all 3 evidence tabs
    await page.getByTestId('queue-item-stu-lachlan').click();
    await expect(page.getByTestId('assist-recommendation-badge')).toContainText(
      'Satisfactory',
    );
    await page.getByTestId('trainer-tab-at1').click();
    await expect(page.getByTestId('trainer-at1-pane')).toContainText('APP 11');
    await page.getByTestId('trainer-tab-at3').click();
    await expect(page.getByTestId('trainer-at3-pane')).toContainText(
      'Harbourline Freight',
    );

    // Manual Human Assessor Sign-Off
    await expect(page.getByTestId('human-assessor-signoff-btn')).toBeDisabled();
    await page.getByTestId('judge-element1-sat').click();
    await page.getByTestId('judge-element2-sat').click();
    await page.getByTestId('judge-element3-sat').click();
    await page.getByTestId('human-assessor-signoff-btn').click();
    await expect(page.getByTestId('signoff-confirmation-banner')).toBeVisible();

    // Jump to Partner RTO Admin
    await page.getByTestId('go-to-rto-admin-btn').click();
    const lachlanRow = page.getByTestId('roster-row-stu-lachlan');
    await expect(lachlanRow).toContainText('Human verified');
    await expect(lachlanRow).toContainText('David Kowalski (TAE40122)');

    // Download Audit Bundle JSON and verify AT1 + AT2 + AT3 + sign-off are included
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('download-audit-stu-lachlan').click(),
    ]);
    const downloadPath = await download.path();
    const bundleContent = JSON.parse(fs.readFileSync(downloadPath!, 'utf-8'));
    expect(bundleContent.student.name).toBe('Lachlan Reid');
    expect(bundleContent.assessmentEvidence.at1WrittenKnowledge.at1_q1).toContain(
      'APP 11',
    );
    expect(bundleContent.assessmentEvidence.humanAssessorRecord.signedOffBy).toBe(
      'David Kowalski',
    );

    // Issue Certificate
    await page.getByTestId('issue-cert-stu-lachlan').click();
    await expect(page.getByTestId('cert-preview-modal')).toContainText(
      '[Partner RTO Name] (RTO #XXXXX)',
    );
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(lachlanRow).toContainText('Issued');

    // Export Validation Sample + SMS/STARS Sync
    const [valDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('export-validation-btn').click(),
    ]);
    expect(valDownload.suggestedFilename()).toBe(
      'asqa-outcome-1-5-validation-sample.json',
    );

    await page.getByTestId('sync-stars-btn').click();
    await expect(page.getByTestId('stars-sync-complete')).toBeVisible({
      timeout: 5000,
    });
    await page.getByRole('button', { name: 'Done' }).click();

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
        await openDemoSwitcher(page);
        await page.getByTestId(`nav-tab-${tab}`).click();
        await page.getByTestId('switcher-hide-btn').click();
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

  test('5. Live weak submission with live-call booking triggers honest Not Yet Satisfactory gaps', async ({
    page,
  }) => {
    await page.goto('./');
    await openDemoSwitcher(page);
    await page.getByTestId('reset-demo-btn').click();
    await page.getByTestId('demo-jump-assessment-btn').click();
    await page.getByTestId('switcher-hide-btn').click();

    // Weak AT1 answers
    await page.getByTestId('input-at1_q1').fill('Mask passwords in logs.');
    await page.getByTestId('input-at1_q2').fill('Use NTP for server clocks.');
    await page.getByTestId('input-at1_q3').fill('Block internal port scans.');
    await page.getByTestId('input-at1_q4').fill('Tell the manager quickly.');
    await page.getByTestId('at1-next-btn').click();

    // Flag 2 true threats + misflag CHG-4192 scanner EVT-010, omit EVT-021
    await page.getByTestId('flag-threat-EVT-006').click();
    await page.getByTestId('flag-threat-EVT-014').click();
    await page.getByTestId('flag-threat-EVT-010').click();
    await page.getByTestId('at2-next-btn').click();

    // Weak AT3 report + book 10-minute live call instead of video walkthrough
    await page
      .getByTestId('at3-executiveSummary')
      .fill(
        'Looked at some alerts and saw suspicious traffic from 192.168.1.104 and 203.0.113.88.',
      );
    await page
      .getByTestId('at3-threatFindings')
      .fill('Found SQL injection and SSH attempts plus a scan from 10.0.0.250.');
    await page
      .getByTestId('at3-containmentRemediation')
      .fill('Block all three IPs on the firewall.');
    await page.getByTestId('at3-stakeholderDistribution').fill('IT team.');

    await page.getByTestId('verify-mode-call').click();
    await page.getByTestId('live-call-slots').locator('button').first().click();
    await page.getByTestId('authenticity-checkbox').check();
    await page.getByTestId('submit-assessment-btn').click();

    await page.getByTestId('jump-to-trainer-btn').click();
    await expect(page.getByTestId('assist-recommendation-badge')).toContainText(
      'Not Yet Satisfactory',
    );
    await expect(page.getByTestId('criterion-card-element2')).toContainText(
      'CHG-4192',
    );
    await expect(page.getByTestId('criterion-card-element2')).toContainText(
      'Leaked Service Token',
    );
    await page.getByTestId('trainer-tab-at3').click();
    await expect(page.getByTestId('trainer-at3-pane')).toContainText(
      '10-minute live assessor verification call booked',
    );
  });
});

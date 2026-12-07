import { test } from 'node:test';
import assert from 'node:assert/strict';

import { didGmpCrossThreshold } from '../src/services/notificationService.js';
import { formatEmailGmpAlert, formatEmailAllotmentReleasedAlert, formatEmailWelcome } from '../src/services/emailService.js';

test('GMP alert fires only when crossing ₹2,500', () => {
  assert.equal(didGmpCrossThreshold(null, 2600), true);
  assert.equal(didGmpCrossThreshold(2400, 2600), true);
  assert.equal(didGmpCrossThreshold(2500, 2600), false);
  assert.equal(didGmpCrossThreshold(2600, 2700), false);
  assert.equal(didGmpCrossThreshold(2600, 2400), false);
  assert.equal(didGmpCrossThreshold(2400, 2500), true);
});

test('GMP alert email includes premium and potential gain', () => {
  const mail = formatEmailGmpAlert({
    ipoName: 'Test High GMP Ltd',
    gmp: 2650,
    previousGmp: 2410,
    issuePrice: 500,
    lotSize: 30,
    source: 'IPOGuru Live',
  });

  assert.match(mail.subject, /GMP ₹2,650/);
  assert.match(mail.subject, /₹2,500/);
  assert.match(mail.text, /Potential Gain per Lot: ₹79,500/);
  assert.match(mail.html, /2,500/);
});

test('allotment release email is addressed to all users', () => {
  const mail = formatEmailAllotmentReleasedAlert(
    'Test IPO Ltd',
    'Bigshare Services',
    '2026-12-07T00:00:00.000Z',
    'https://ipo.bigshareonline.com/IPO_Status.html',
  );

  assert.match(mail.subject, /ALLOTMENT RELEASED/);
  assert.match(mail.text, /Bigshare Services/);
  assert.match(mail.html, /Check Allotment Status/);
});

test('welcome email contains onboarding details', () => {
  const mail = formatEmailWelcome('Raksh');

  assert.match(mail.subject, /Welcome to GMPX, Raksh/);
  assert.match(mail.text, /PAN/);
  assert.match(mail.text, /allotment/i);
  assert.match(mail.html, /Welcome, Raksh/);
});

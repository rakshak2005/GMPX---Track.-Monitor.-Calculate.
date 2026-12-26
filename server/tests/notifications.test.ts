import { test } from 'node:test';
import assert from 'node:assert/strict';

import { didGmpCrossThreshold } from '../src/services/notificationService.js';
import { formatEmailGmpAlert, formatEmailAllotmentAlert, formatEmailAllotmentReleasedAlert, formatEmailWelcome } from '../src/services/emailService.js';

test('GMP alert fires only when crossing ₹2,500', () => {
  assert.equal(didGmpCrossThreshold(null, 2600), true);
  assert.equal(didGmpCrossThreshold(2400, 2600), true);
  assert.equal(didGmpCrossThreshold(2500, 2600), false);
  assert.equal(didGmpCrossThreshold(2600, 2700), false);
  assert.equal(didGmpCrossThreshold(2600, 2400), false);
  assert.equal(didGmpCrossThreshold(2400, 2500), true);
});

test('growth alert email includes estimated growth and potential gain', () => {
  const mail = formatEmailGmpAlert({
    ipoName: 'Test High Growth Ltd',
    gmp: 2650,
    previousGmp: 2410,
    issuePrice: 500,
    lotSize: 30,
    source: 'IPOGuru Live',
  });

  assert.match(mail.subject, /Est\. Growth 530%/);
  assert.match(mail.text, /Est\. Growth %: 530%/);
  assert.match(mail.text, /Potential Gain per Lot: ₹79,500/);
  assert.match(mail.html, /530%/);
});

test('allotment release email is addressed to all users', () => {
  const mail = formatEmailAllotmentReleasedAlert(
    'Test IPO Ltd',
    'Bigshare Services',
    '2026-12-07T00:00:00.000Z',
    'https://ipo.bigshareonline.com/IPO_Status.html',
  );

  assert.match(mail.subject, /Allotment result declared/);
  assert.match(mail.text, /Bigshare Services/);
  assert.match(mail.text, /ALLOTTED/);
  assert.match(mail.text, /NOT ALLOTTED/);
  assert.doesNotMatch(mail.html, /<!DOCTYPE html>/i);
});

test('allotment received email is plain text and states ALLOTTED', () => {
  const mail = formatEmailAllotmentAlert('Test IPO Ltd', 'ALLOTTED', 30, 'Link Intime');
  assert.match(mail.subject, /Allotment received: Test IPO Ltd/);
  assert.match(mail.text, /ALLOTTED/);
  assert.match(mail.text, /allotment received/i);
  assert.match(mail.text, /Shares allotted: 30/);
  assert.doesNotMatch(mail.html, /<!DOCTYPE html>/i);
  assert.doesNotMatch(mail.subject, /🎉/);
});

test('allotment not received email is plain text and states NOT ALLOTTED', () => {
  const mail = formatEmailAllotmentAlert('Test IPO Ltd', 'NOT_ALLOTTED', 0, 'Link Intime');
  assert.match(mail.subject, /Allotment not received: Test IPO Ltd/);
  assert.match(mail.text, /NOT ALLOTTED/);
  assert.match(mail.text, /allotment not received/i);
  assert.match(mail.text, /Shares allotted: 0/);
  assert.doesNotMatch(mail.html, /<!DOCTYPE html>/i);
});

test('welcome email contains onboarding details', () => {
  const mail = formatEmailWelcome('Raksh');

  assert.match(mail.subject, /Welcome to IPOX, Raksh/);
  assert.match(mail.text, /PAN/);
  assert.match(mail.text, /allotment/i);
  assert.match(mail.html, /Hi Raksh/);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { maskCardNumber } from './format';
import {
  detectReceiptType,
  parsePaymentCallback,
  paymentCallbackData,
  REJECT_REASONS,
  type RejectReasonCode,
} from './payments';

const id = 'cmxnl7b4z00008sq3r0gi7usu';

test('detects receipt images by their magic bytes', () => {
  assert.equal(detectReceiptType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0])), 'image/jpeg');
  assert.equal(
    detectReceiptType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])),
    'image/png',
  );
  const webp = new TextEncoder().encode('RIFF\0\0\0\0WEBPVP8 ');
  assert.equal(detectReceiptType(webp), 'image/webp');
  assert.equal(detectReceiptType(new TextEncoder().encode('<svg onload=alert(1)>')), null);
  assert.equal(detectReceiptType(new TextEncoder().encode('%PDF-1.7')), null);
  assert.equal(detectReceiptType(new Uint8Array()), null);
});

test('callback data round-trips and stays within 64 bytes', () => {
  assert.deepEqual(parsePaymentCallback(paymentCallbackData.approve(id)), {
    action: 'approve',
    paymentId: id,
  });
  assert.deepEqual(parsePaymentCallback(paymentCallbackData.askReason(id)), {
    action: 'askReason',
    paymentId: id,
  });
  assert.deepEqual(parsePaymentCallback(paymentCallbackData.back(id)), {
    action: 'back',
    paymentId: id,
  });
  for (const reason of Object.keys(REJECT_REASONS) as RejectReasonCode[]) {
    const data = paymentCallbackData.reject(id, reason);
    assert.ok(new TextEncoder().encode(data).length <= 64, data);
    assert.deepEqual(parsePaymentCallback(data), { action: 'reject', paymentId: id, reason });
  }
});

test('malformed callback data is refused', () => {
  for (const data of [
    'pay:ok',
    `pay:ok:${id}:extra`,
    `pay:rj:${id}`,
    `pay:rj:${id}:toString`,
    `pay:rj:${id}:__proto__`,
    `pay:zz:${id}`,
    `xx:ok:${id}`,
    'pay:ok:../../etc',
  ]) {
    assert.equal(parsePaymentCallback(data), null, data);
  }
});

test('card numbers are masked to the first and last four digits', () => {
  assert.equal(maskCardNumber('8600 1234 5678 9012'), '8600 •••• •••• 9012');
  assert.equal(maskCardNumber('9860123456789012'), '9860 •••• •••• 9012');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { adminPaymentCaption, escapeHtml, reasonKeyboard, reviewKeyboard } from './messages';

const payment = {
  id: 'cmxnl7b4z00008sq3r0gi7usu',
  months: 3,
  amount: 75_000,
  status: 'PENDING' as const,
  submittedAt: new Date('2026-12-15T09:05:00Z'),
  reviewedAt: null,
  rejectReason: null,
};
const user = {
  firstName: '<b>Ali</b>',
  lastName: null,
  username: 'ali_&',
  telegramId: 900000000001n,
  proUntil: null,
};

test('user-supplied names are escaped in HTML captions', () => {
  const caption = adminPaymentCaption(payment, user);
  assert.ok(caption.includes('&lt;b&gt;Ali&lt;/b&gt;'));
  assert.ok(caption.includes('@ali_&amp;'));
  assert.ok(!caption.includes('<b>Ali</b>'));
  assert.equal(escapeHtml('a<b>&c'), 'a&lt;b&gt;&amp;c');
});

test('caption shows the plan, amount and Tashkent time', () => {
  const caption = adminPaymentCaption(payment, user);
  assert.match(caption, /PRO 3 oy/);
  assert.match(caption, /75\s000 soʻm/);
  assert.match(caption, /14:05/);
});

test('reviewed caption carries the decision', () => {
  const approved = adminPaymentCaption(
    { ...payment, status: 'APPROVED', reviewedAt: new Date('2026-12-15T09:10:00Z') },
    { ...user, proUntil: new Date('2027-03-15T09:10:00Z') },
    'Admin',
  );
  assert.match(approved, /✅ <b>Tasdiqlandi<\/b> — Admin, .*14:10/);
  assert.match(approved, /PRO 2027-yil 15-martgacha faol/);
  const rejected = adminPaymentCaption(
    { ...payment, status: 'REJECTED', rejectReason: 'Chek <bad>' },
    user,
  );
  assert.match(rejected, /Rad etildi/);
  assert.match(rejected, /Sabab: Chek &lt;bad&gt;/);
});

test('keyboards point at the payment', () => {
  const review = reviewKeyboard(payment.id).inline_keyboard.flat();
  assert.deepEqual(
    review.map((button) => ('callback_data' in button ? button.callback_data : null)),
    [`pay:ok:${payment.id}`, `pay:no:${payment.id}`],
  );
  const reasons = reasonKeyboard(payment.id).inline_keyboard.flat();
  const back = reasons.at(-1);
  assert.ok(back && 'callback_data' in back && back.callback_data === `pay:back:${payment.id}`);
  assert.equal(reasons.length, 5);
});

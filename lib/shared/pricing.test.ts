import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PRO_PLANS } from './constants';
import { monthByMonthUzs, monthlyPriceUzs, perDayUzs, savedUzs } from './pricing';

const [month, quarter, year] = PRO_PLANS;

test('the anchor is the one-month price times the months', () => {
  assert.equal(monthByMonthUzs(year), month.priceUzs * 12);
  assert.equal(monthByMonthUzs(month), month.priceUzs);
});

test('savings come from the real plan prices', () => {
  assert.equal(savedUzs(month), 0);
  assert.equal(savedUzs(quarter), month.priceUzs * 3 - quarter.priceUzs);
  assert.equal(savedUzs(year), month.priceUzs * 12 - year.priceUzs);
  assert.equal(monthlyPriceUzs(year), Math.round(year.priceUzs / 12));
});

test('each plan has its own price per day', () => {
  // 180 000 for 360 PRO days and 35 000 for 30 days.
  assert.equal(perDayUzs(year), 500);
  assert.equal(perDayUzs(month), 1170);
  assert.ok(perDayUzs(month) > perDayUzs(quarter));
  assert.ok(perDayUzs(quarter) > perDayUzs(year));
});

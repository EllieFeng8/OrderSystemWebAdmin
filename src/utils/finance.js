export const demoFinanceDate = '2026-12-10';

const taipeiDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' });

export function financeDate(timestamp = Date.now()) {
  return taipeiDate.format(timestamp);
}

export function transactionDate(transaction) {
  if (transaction.date) return transaction.date;
  // Older entries stored the creation timestamp in the transaction ID.
  const timestamp = Number(transaction.id.match(/-(\d{13})$/)?.[1]);
  return Number.isFinite(timestamp) ? financeDate(timestamp) : demoFinanceDate;
}

export function getReportDates(range, today, customDates) {
  if (range === 'custom') return customDates;
  if (range === 'month') return { start: `${today.slice(0, 7)}-01`, end: today };
  if (range === 'week') {
    const monday = new Date(`${today}T00:00:00Z`);
    monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
    return { start: monday.toISOString().slice(0, 10), end: today };
  }
  return { start: today, end: today };
}

export function getFinanceTotals(transactions) {
  let gross = 0;
  let expense = 0;
  let refund = 0;
  let refundCount = 0;
  for (const transaction of transactions) {
    if (transaction.type === '訂單收入') gross += transaction.amount;
    else if (transaction.type === '退款') {
      refund += Math.abs(transaction.amount);
      refundCount += 1;
    } else expense += Math.abs(transaction.amount);
  }
  const income = gross - refund;
  return { gross, income, expense, refund, refundCount, net: income - expense };
}

export const paymentMethods = [
  { key: 'line', label: 'LINE Pay', match: /line/i, color: 'bg-primary-solid' },
  { key: 'cash', label: '現金收款', match: /現金/, color: 'bg-primary' },
  { key: 'card', label: '信用卡', match: /信用卡/, color: 'bg-secondary' },
  { key: 'jko', label: '街口支付', match: /街口/, color: 'bg-accent' },
];

export function getPaymentTotals(transactions) {
  const other = { key: 'other', label: '其他付款', color: 'bg-info' };
  const totals = [...paymentMethods, other].map((method) => ({ ...method, gross: 0, expected: 0 }));
  for (const transaction of transactions) {
    if (transaction.type !== '訂單收入' && transaction.type !== '退款') continue;
    const method = totals.find((item) => item.match?.test(transaction.method)) ?? totals.at(-1);
    if (transaction.type === '訂單收入') {
      method.gross += transaction.amount;
      method.expected += transaction.amount;
    } else method.expected -= Math.abs(transaction.amount);
  }
  return totals.filter((item) => item.key !== 'other' || item.gross || item.expected);
}

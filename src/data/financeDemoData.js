import { financeDate } from '../utils/finance';

export function createFinanceDemoTransactions(today = financeDate()) {
  const date = new Date(`${today}T00:00:00Z`);
  const transactions = [];

  for (let offset = 0; offset < 35; offset += 1) {
    const day = date.toISOString().slice(0, 10);
    const dayOfMonth = date.getUTCDate();
    const weekend = [0, 6].includes(date.getUTCDay());
    const sales = 8200 + ((dayOfMonth * 379) % 4300) + (weekend ? 3600 : 0);
    const rows = [
      ['line', '13:20', '訂單收入', '午餐內用與外帶收款', 'LINE Pay', Math.round(sales * 0.36)],
      ['cash', '13:40', '訂單收入', '門市午餐現金收款', '現金', Math.round(sales * 0.30)],
      ['card', '14:10', '訂單收入', '門市信用卡收款', '信用卡', Math.round(sales * 0.22)],
      ['jko', '14:30', '訂單收入', '外帶訂單收款', '街口支付', Math.round(sales * 0.12)],
      ['supplies', '09:30', '日常支出', '餐盒、紙袋與清潔用品', '門市零用金', -(460 + (dayOfMonth % 6) * 95)],
    ];

    if (offset === 0 || dayOfMonth % 3 === 0) {
      rows.push(['food', '08:45', '採購付款', '蔬菜、鮭魚與米飯食材', '銀行轉帳', -(2300 + (dayOfMonth % 8) * 270)]);
    }
    if (offset === 0 || dayOfMonth % 4 === 0) {
      rows.push(['refund', '14:50', '退款', '外帶訂單取消退款', 'LINE Pay', -(220 + (dayOfMonth % 4) * 35)]);
    }

    transactions.push(...rows.map(([key, time, type, summary, method, amount]) => ({
      id: `demo-finance-${day}-${key}`,
      date: day,
      time,
      type,
      summary: `（示範）${summary}`,
      method,
      amount,
    })));
    date.setUTCDate(date.getUTCDate() - 1);
  }

  return transactions;
}

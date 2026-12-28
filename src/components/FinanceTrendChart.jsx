import { getFinanceTotals } from '../utils/finance';

export function FinanceTrendChart({ transactions, dates, label }) {
  const groupByMonth = Date.parse(dates.end) - Date.parse(dates.start) > 45 * 86400000;
  const groups = new Map();
  for (const transaction of transactions) {
    const key = groupByMonth ? transaction.date.slice(0, 7) : transaction.date;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(transaction);
  }
  const points = [...groups.keys()].sort().map((date) => ({
    date: date.replaceAll('-', '/'),
    ...getFinanceTotals(groups.get(date)),
  }));
  const high = Math.max(1, ...points.map(({ income, expense }) => Math.max(income, expense)));
  const low = Math.min(0, ...points.map(({ income }) => income));
  const plotHeight = 144;
  const y = (amount) => 12 + ((high - amount) * plotHeight) / (high - low);
  const zero = y(0);
  const width = Math.max(320, 76 + points.length * 84);
  const step = (width - 76) / Math.max(1, points.length);
  const ticks = low < 0 ? [high, 0, low] : [high, high / 2, 0];

  return (
    <article className="min-w-0 lg:col-span-7 bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col gap-space-4">
      <header className="flex flex-wrap items-start justify-between gap-space-2">
        <div>
          <h2 className="font-title text-title-lg text-on-surface">收入與支出</h2>
          <p className="text-label-sm text-text-muted">{label} · NT$ · {groupByMonth ? '按月' : '按日'}</p>
        </div>
        <div className="flex flex-wrap items-center gap-space-3 text-label-sm text-text-secondary">
          <span><span className="inline-block w-2.5 h-2.5 mr-1 rounded-sm bg-primary" aria-hidden="true" />實收收入</span>
          <span><span className="inline-block w-2.5 h-2.5 mr-1 rounded-sm bg-accent" aria-hidden="true" />已登記支出</span>
        </div>
      </header>
      {points.length === 0 ? (
        <p className="py-space-8 text-center text-body-md text-text-muted">這段日期沒有收支紀錄。</p>
      ) : (
        <>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="收支圖表">
            <svg
              viewBox={`0 0 ${width} 184`}
              className="block h-48"
              style={{ width: '100%', minWidth: width }}
              role="img"
              aria-label={`${label}的實收收入與已登記支出長條圖，數字可在下方查閱`}
            >
              {ticks.map((amount) => (
                <g key={amount}>
                  <line x1="66" x2={width - 10} y1={y(amount)} y2={y(amount)} stroke="var(--color-border)" />
                  <text x="62" y={y(amount) + 4} textAnchor="end" fontSize="11" fill="var(--color-text-muted)">
                    {amount.toLocaleString('zh-TW', { notation: 'compact', maximumFractionDigits: 2 })}
                  </text>
                </g>
              ))}
              {points.map(({ date, income, expense }, index) => {
                const center = 66 + (index + 0.5) * step;
                return (
                  <g key={date}>
                    <title>{`${date}｜實收收入 NT$ ${income.toLocaleString()}｜支出 NT$ ${expense.toLocaleString()}`}</title>
                    <rect x={center - 20} y={Math.min(zero, y(income))} width="18" height={Math.abs(zero - y(income))} rx="2" fill="var(--color-primary)" />
                    <rect x={center + 2} y={y(expense)} width="18" height={zero - y(expense)} rx="2" fill="var(--color-accent)" />
                    <text x={center} y="177" textAnchor="middle" fontSize="11" fill="var(--color-text-secondary)">{date}</text>
                  </g>
                );
              })}
            </svg>
          </div>
          <details className="text-label-md text-text-secondary">
            <summary className="cursor-pointer text-primary-solid">查看圖表數字</summary>
            <table className="w-full mt-space-2 text-right tabular-nums">
              <thead>
                <tr>
                  <th scope="col" className="text-left">日期</th>
                  <th scope="col">實收收入</th>
                  <th scope="col">已登記支出</th>
                </tr>
              </thead>
              <tbody>
                {points.map(({ date, income, expense }) => (
                  <tr key={date} className="border-t border-border">
                    <th scope="row" className="py-1 text-left font-normal">{date}</th>
                    <td>{income.toLocaleString()}</td>
                    <td>{expense.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </article>
  );
}

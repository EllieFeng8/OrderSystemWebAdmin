import { PageLayout } from '../layouts/PageLayout';
import { TableLayout } from '../layouts/TableLayout';
import { ContentPanel } from '../layouts/ContentPanel';
import { MetricsGrid } from '../layouts/MetricsGrid';
import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  Plus,
  RotateCcw,
  Scale,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

import { FinanceTrendChart } from '../components/FinanceTrendChart';
import { DailyClosingPanel } from '../components/DailyClosingPanel';
import { getFinanceTotals, getPaymentTotals, getReportDates, transactionDate } from '../utils/finance';

const reportOptions = [
  { key: 'today', label: '每日報表' },
  { key: 'week', label: '每週報表' },
  { key: 'month', label: '每月報表' },
  { key: 'custom', label: '自訂區間' },
];

const dateInputClass = 'w-full min-w-0 h-10 px-space-3 rounded-sm border border-control-border bg-surface text-body-md focus-visible:ring-2 focus-visible:ring-focus';

export function FinancePage() {
  const { transactions, financeToday, addExpense, showToast } = useStore();
  const [range, setRange] = useState('today');
  const [activeTab, setActiveTab] = useState('overview');
  const [customDates, setCustomDates] = useState(() => ({ start: financeToday, end: financeToday }));
  const [txTypeFilter, setTxTypeFilter] = useState('all');

  // Expense modal state
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [expCategory, setExpCategory] = useState('採購付款（食材原物料）');
  const [expAmount, setExpAmount] = useState('');
  const [expNote, setExpNote] = useState('');

  const datedTransactions = useMemo(
    () => transactions.map((transaction) => ({ ...transaction, date: transactionDate(transaction) })),
    [transactions],
  );
  const { start, end } = getReportDates(range, financeToday, customDates);
  const rangeError = !start || !end ? '請選擇開始與結束日期。' : start > end ? '結束日期須在開始日期當天或之後。' : '';
  const reportLabel = start === end ? start.replaceAll('-', '/') : [start, end].map((date) => date.replaceAll('-', '/')).join(' 至 ');
  const reportTransactions = useMemo(() => datedTransactions
    .filter(({ date }) => !rangeError && date >= start && date <= end)
    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time)),
  [datedTransactions, rangeError, start, end]);
  const todayTransactions = useMemo(
    () => datedTransactions.filter(({ date }) => date === financeToday),
    [datedTransactions, financeToday],
  );
  const summary = getFinanceTotals(reportTransactions);
  const paymentBreakdown = getPaymentTotals(reportTransactions);
  const filteredTransactions = reportTransactions.filter((transaction) =>
    txTypeFilter === 'all' || transaction.type === txTypeFilter,
  );

  const handleExportCsv = () => {
    const header = ['日期', '時間', '類型', '摘要說明', '付款方式', '金額(NT$)'];
    const rows = filteredTransactions.map((transaction) => [
      transaction.date,
      transaction.time,
      transaction.type,
      transaction.summary,
      transaction.method,
      transaction.amount,
    ]);
    const csvContent = '\uFEFF' + [header, ...rows].map((row) => row.map((cell) => {
      if (typeof cell === 'number') return cell;
      const value = /^[=+@\-\t\r\n]/.test(cell) ? "'" + cell : cell;
      return '"' + value.replaceAll('"', '""') + '"';
    }).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `poke-day-finance-${start}-${end}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`已匯出 ${reportLabel} 的收支明細`);
  };

  const handleExpenseSubmit = (e) => {
    e.preventDefault();
    const num = Number(expAmount);
    if (!Number.isFinite(num) || num <= 0) return;
    addExpense(expCategory, num, expNote);
    setExpAmount('');
    setExpNote('');
    setExpenseOpen(false);
  };

  return (
    <PageLayout
      title="財務管理"
      description="掌握日常營運實收、支出登記、付款方式分布與每日日結對帳"
      notice="原型範例資料：本模組為日常營運現金收支管理（非完整會計系統），數值為模擬數據。"
      status={financeToday.replaceAll('-', '/')}
      wideHeader
      actions={
        <div className="flex flex-wrap items-center gap-space-3">
          {activeTab === 'overview' && <button
            type="button"
            disabled={Boolean(rangeError) || filteredTransactions.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-space-2 h-10 px-space-4 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-lg hover:bg-surface-hover transition-colors duration-state-change whitespace-nowrap disabled:bg-disabled-bg disabled:text-disabled-text disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>匯出報表</span>
          </button>}

          <button
            type="button"
            onClick={() => setExpenseOpen(true)}
            className="inline-flex items-center justify-center gap-space-2 h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active transition-colors duration-state-change whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>登記支出</span>
          </button>
        </div>
      }
    >

      <div role="group" aria-label="財務管理分頁" className="flex flex-wrap gap-space-2 border-b border-border">
        {[
          { key: 'overview', label: '收支總覽與明細' },
          { key: 'closing', label: '今日日結對帳' },
        ].map(({ key, label }) => (
          <button key={key} type="button" aria-pressed={activeTab === key} onClick={() => setActiveTab(key)}
            className={`px-space-4 py-space-3 border-b-2 text-label-lg focus-visible:ring-2 focus-visible:ring-focus ${
              activeTab === key ? 'border-primary-solid text-primary-solid' : 'border-transparent text-text-secondary'
            }`}>
            {label}
          </button>
        ))}
      </div>
      {activeTab === 'overview' && (
        <ContentPanel spacious>
          <section aria-label="報表期間" className="flex flex-col gap-space-3 bg-surface border border-border rounded-lg p-space-4 shadow-sm">
            <div role="group" aria-label="選擇報表" className="grid grid-cols-2 sm:flex sm:flex-wrap gap-space-1">
              {reportOptions.map(({ key, label }) => (
                <button key={key} type="button" onClick={() => setRange(key)} aria-pressed={range === key}
                  className={`h-10 px-space-3 rounded-sm text-label-md focus-visible:ring-2 focus-visible:ring-focus ${
                    range === key ? 'bg-primary-light text-primary-solid' : 'text-text-secondary hover:bg-surface-hover'
                  }`}>
                  {label}
                </button>
              ))}
            </div>
            {range === 'custom' && (
              <div className="grid gap-space-3 sm:grid-cols-2 sm:max-w-md">
                {[{ key: 'start', label: '開始日期' }, { key: 'end', label: '結束日期' }].map(({ key, label }) => (
                  <label key={key} className="flex min-w-0 flex-col gap-1 text-label-md">
                    {label}
                    <input type="date" required className={dateInputClass} value={customDates[key]}
                      aria-invalid={Boolean(rangeError)} aria-describedby={rangeError ? 'finance-date-error' : undefined}
                      onChange={(event) => setCustomDates({ ...customDates, [key]: event.target.value })} />
                  </label>
                ))}
              </div>
            )}
            {rangeError
              ? <p role="alert" id="finance-date-error" className="text-label-md text-danger">{rangeError}</p>
              : <p className="text-label-md text-text-secondary tabular-nums">{reportLabel}</p>}
          </section>
          {!rangeError && (
            <>
              <MetricsGrid aria-label="財務核心指標">
                <article className="bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col justify-between gap-space-2 h-full">
                  <header className="flex items-center justify-between gap-space-2">
                    <h2 className="font-label text-label-md text-text-secondary">實收收入</h2>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-primary-light text-primary-solid shrink-0">
                      <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </header>
                  <p className="font-kpi text-kpi-value text-on-surface tabular-nums">
                    NT$ {summary.income.toLocaleString()}
                  </p>
                  <p className="font-label text-label-sm text-text-muted">已扣除退款 · 含內用與外帶</p>
                </article>

                <article className="bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col justify-between gap-space-2 h-full">
                  <header className="flex items-center justify-between gap-space-2">
                    <h2 className="font-label text-label-md text-text-secondary">已登記支出</h2>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-warning-bg text-warning shrink-0">
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </header>
                  <p className="font-kpi text-kpi-value text-on-surface tabular-nums">
                    NT$ {summary.expense.toLocaleString()}
                  </p>
                  <p className="font-label text-label-sm text-text-muted">採購付款與日常營運雜支</p>
                </article>

                <article className="bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col justify-between gap-space-2 h-full">
                  <header className="flex items-center justify-between gap-space-2">
                    <h2 className="font-label text-label-md text-text-secondary">預估收支差額</h2>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-primary-light text-primary-solid shrink-0">
                      <Scale className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </header>
                  <p className="font-kpi text-kpi-value text-on-surface tabular-nums">
                    {summary.net >= 0 ? `+NT$ ${summary.net.toLocaleString()}` : `-NT$ ${Math.abs(summary.net).toLocaleString()}`}
                  </p>
                  <p className="font-label text-label-sm text-text-muted">訂單收款 − 退款 − 已登記支出</p>
                </article>

                <article className="bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col justify-between gap-space-2 h-full">
                  <header className="flex items-center justify-between gap-space-2">
                    <h2 className="font-label text-label-md text-text-secondary">退款金額</h2>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-danger-bg text-danger shrink-0">
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </header>
                  <p className="font-kpi text-kpi-value text-on-surface tabular-nums">
                    NT$ {summary.refund.toLocaleString()}
                  </p>
                  <p className="font-label text-label-sm text-text-muted">{summary.refundCount} 筆退款</p>
                </article>
              </MetricsGrid>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-6 items-stretch">
                <FinanceTrendChart transactions={reportTransactions} dates={{ start, end }} label={reportLabel} />
                {/* Payment Method Breakdown (5 cols) */}
                <article className="lg:col-span-5 bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col gap-space-4">
                  <header>
                    <h2 className="font-title text-title-lg text-on-surface">付款方式分布</h2>
                    <p className="font-label text-label-sm text-text-muted tabular-nums">
                      退款前的訂單收款（NT$ {summary.gross.toLocaleString()}）
                    </p>
                  </header>

                  <ul className="flex flex-col gap-space-4">
                    {summary.gross === 0 && <li className="text-body-md text-text-muted">這段日期沒有訂單收款。</li>}
                    {paymentBreakdown.filter(({ gross }) => gross > 0).map((pm) => {
                      const pct = pm.gross / summary.gross * 100;
                      return (
                        <li key={pm.label} className="flex flex-col gap-space-1.5">
                          <div className="flex items-center justify-between gap-space-2">
                            <span className="font-body text-body-md text-on-surface">{pm.label}</span>
                            <span className="font-label text-label-md text-on-surface tabular-nums whitespace-nowrap">
                              NT$ {pm.gross.toLocaleString()}（{pct.toFixed(1)}%）
                            </span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-background overflow-hidden">
                            <div
                              className={`h-full rounded-full ${pm.color}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              </div>

              {/* Transactions Table */}
              <div className="flex flex-col gap-space-3">
                <div className="flex flex-wrap items-center justify-between gap-space-2">
                  <h2 className="font-title text-title-lg text-on-surface">收支明細</h2>
                  <select
                    aria-label="篩選收支類型"
                    value={txTypeFilter}
                    onChange={(e) => setTxTypeFilter(e.target.value)}
                    className="h-9 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                  >
                    <option value="all">全部類型</option>
                    <option value="訂單收入">訂單收入</option>
                    <option value="採購付款">採購付款</option>
                    <option value="日常支出">日常支出</option>
                    <option value="退款">退款</option>
                  </select>
                </div>

                <TableLayout>
                  <table className="w-full border-collapse text-left min-w-[760px]">
                    <thead>
                      <tr className="border-b border-border bg-background/60">
                        <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-32">
                          日期與時間
                        </th>
                        <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-28">
                          類型
                        </th>
                        <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                          摘要說明
                        </th>
                        <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-32">
                          付款方式
                        </th>
                        <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right w-36">
                          金額
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredTransactions.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-space-8 text-center font-body text-body-md text-text-muted">
                            這段日期{txTypeFilter === 'all' ? '' : '、此類型'}沒有收支明細
                          </td>
                        </tr>
                      ) : (
                        filteredTransactions.map((tx) => {
                          const badgeStyle =
                            tx.type === '訂單收入'
                              ? 'bg-success-bg text-success'
                              : tx.type === '採購付款'
                              ? 'bg-warning-bg text-warning'
                              : tx.type === '退款'
                              ? 'bg-danger-bg text-danger'
                              : 'bg-disabled-bg text-text-secondary';
                          const formattedAmount =
                            tx.amount >= 0
                              ? `+NT$ ${tx.amount.toLocaleString()}`
                              : `-NT$ ${Math.abs(tx.amount).toLocaleString()}`;
                          return (
                            <tr key={tx.id} className="hover:bg-surface-hover transition-colors duration-state-change">
                              <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary tabular-nums whitespace-nowrap">
                                {tx.date.replaceAll('-', '/')} {tx.time}
                              </td>
                              <td className="py-space-3 px-space-4 whitespace-nowrap">
                                <span className={`inline-flex items-center px-space-2 py-space-1 rounded-full font-label text-label-sm ${badgeStyle}`}>
                                  {tx.type}
                                </span>
                              </td>
                              <td className="py-space-3 px-space-4 font-body text-body-md text-on-surface">
                                {tx.summary}
                              </td>
                              <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary whitespace-nowrap">
                                {tx.method}
                              </td>
                              <td
                                className={`py-space-3 px-space-4 font-body text-body-md text-right tabular-nums whitespace-nowrap ${
                                  tx.type === '退款' ? 'text-danger' : 'text-on-surface'
                                }`}
                              >
                                {formattedAmount}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </TableLayout>
              </div>
            </>
          )}
        </ContentPanel>
      )}

      {activeTab === 'closing' && <DailyClosingPanel key={financeToday} transactions={todayTransactions} />}

      {/* Add Expense Modal */}
      {expenseOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="expense-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-space-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExpenseOpen(false);
          }}
        >
          <div className="bg-surface border border-border rounded-lg p-space-6 max-w-md w-full shadow-lg flex flex-col gap-space-4">
            <header className="flex items-center justify-between gap-space-3 pb-space-3 border-b border-border">
              <h2 id="expense-modal-title" className="font-title text-title-lg text-on-surface">
                登記支出
              </h2>
              <button
                type="button"
                onClick={() => setExpenseOpen(false)}
                aria-label="關閉視窗"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-text-muted hover:bg-surface-hover"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <form className="flex flex-col gap-space-4" onSubmit={handleExpenseSubmit}>
              <div className="flex flex-col gap-space-1.5">
                <label htmlFor="exp-cat" className="font-label text-label-md text-on-surface">
                  支出類型 <span className="text-danger">*</span>
                </label>
                <select
                  id="exp-cat"
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                  className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                >
                  <option value="採購付款（食材原物料）">採購付款（食材原物料）</option>
                  <option value="日常營運雜支（包材／耗材）">日常營運雜支（包材／耗材）</option>
                  <option value="水電瓦斯與店租">水電瓦斯與店租</option>
                  <option value="設備維修保養">設備維修保養</option>
                </select>
              </div>

              <div className="flex flex-col gap-space-1.5">
                <label htmlFor="exp-amt" className="font-label text-label-md text-on-surface">
                  支出金額（NT$） <span className="text-danger">*</span>
                </label>
                <input
                  id="exp-amt"
                  type="number"
                  min="1"
                  required
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="例如：1500"
                  className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
                />
              </div>

              <div className="flex flex-col gap-space-1.5">
                <label htmlFor="exp-note" className="font-label text-label-md text-on-surface">
                  摘要說明
                </label>
                <input
                  id="exp-note"
                  type="text"
                  value={expNote}
                  onChange={(e) => setExpNote(e.target.value)}
                  placeholder="例如：補充外帶湯碗 2 箱"
                  className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                />
              </div>

              <p className="font-label text-label-sm text-text-muted">
                註：採購入庫與採購付款分開記錄，避免重複計入現金支出。
              </p>

              <footer className="flex items-center justify-end gap-space-3 pt-space-2">
                <button
                  type="button"
                  onClick={() => setExpenseOpen(false)}
                  className="h-10 px-space-4 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-lg hover:bg-surface-hover"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active"
                >
                  儲存支出
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </PageLayout>
  );
}

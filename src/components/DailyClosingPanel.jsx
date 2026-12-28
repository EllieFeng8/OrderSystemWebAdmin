import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ContentPanel } from '../layouts/ContentPanel';
import { TableLayout } from '../layouts/TableLayout';
import { getPaymentTotals } from '../utils/finance';

const headingClass = 'py-space-3 px-space-4 text-label-md text-text-secondary';
const cellClass = 'py-space-3 px-space-4 text-body-md tabular-nums whitespace-nowrap';
const money = (amount) => `NT$ ${amount.toLocaleString('zh-TW')}`;

export function DailyClosingPanel({ transactions }) {
  const { financeToday, dailyClosings, completeDailyClosing } = useStore();
  const closing = dailyClosings[financeToday];
  const methods = getPaymentTotals(transactions);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({});
  const [error, setError] = useState('');
  const canEdit = !closing || editing;

  const storedAmount = ({ key, expected }) => closing?.actuals?.[key] ?? expected;
  const inputValue = (method) => draft[method.key] ?? String(storedAmount(method));

  function handleSave(event) {
    event.preventDefault();
    const actuals = Object.fromEntries(methods.map((method) => [method.key, Number(inputValue(method))]));
    if (Object.values(actuals).some((amount) => !Number.isFinite(amount))) return;
    const result = completeDailyClosing(financeToday, actuals);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    setEditing(false);
    setDraft({});
  }

  return (
    <ContentPanel>
      <form onSubmit={handleSave} className="flex flex-col gap-space-4">
        <div className="flex flex-wrap items-center justify-between gap-space-2">
          <div>
            <h2 className="text-title-lg text-on-surface">{financeToday.replaceAll('-', '/')} 日結對帳</h2>
            <p className="text-label-sm text-text-muted">系統應收已扣除同一付款方式的退款。差異為實收金額減去系統應收。</p>
          </div>
          {closing && (
            <span role="status" className="inline-flex items-center gap-space-2 rounded-full px-space-3 py-1 bg-success-bg text-success text-label-md">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />已完成日結
            </span>
          )}
        </div>
        <TableLayout>
          <table className="w-full min-w-[520px] border-collapse text-left">
            <thead className="bg-background/60 border-b border-border">
              <tr>
                <th scope="col" className={headingClass}>收款方式</th>
                <th scope="col" className={`${headingClass} text-right`}>系統應收</th>
                <th scope="col" className={`${headingClass} text-right`}>實收金額（NT$）</th>
                <th scope="col" className={`${headingClass} text-right`}>差異</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {methods.map((method) => {
                const value = inputValue(method);
                const actual = canEdit ? Number(value) : storedAmount(method);
                const difference = Math.round((actual - method.expected) * 100) / 100;
                return (
                  <tr key={method.key}>
                    <th scope="row" className={`${cellClass} font-medium`}>{method.label}</th>
                    <td className={`${cellClass} text-right`}>{money(method.expected)}</td>
                    <td className={`${cellClass} text-right`}>
                      {canEdit ? (
                        <input
                          type="number"
                          step="0.01"
                          required
                          aria-label={`${method.label}實收金額`}
                          value={value}
                          onChange={(event) => setDraft({ ...draft, [method.key]: event.target.value })}
                          className="w-32 h-10 px-space-2 rounded-sm border border-control-border text-right focus-visible:ring-2 focus-visible:ring-focus"
                        />
                      ) : money(actual)}
                    </td>
                    <td className={`${cellClass} text-right ${difference === 0 ? 'text-success' : 'text-danger'}`}>
                      {canEdit && value === '' ? '—' : money(difference)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableLayout>
        {error && <p role="alert" className="text-body-md text-danger">{error}</p>}
        <div className="flex flex-wrap justify-end gap-space-3">
          {editing && (
            <button type="button" onClick={() => { setEditing(false); setDraft({}); setError(''); }}
              className="h-10 px-space-4 rounded-md bg-surface border border-control-border text-label-lg hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-focus">
              取消
            </button>
          )}
          {canEdit ? (
            <button type="submit" className="h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid text-label-lg hover:bg-primary-active focus-visible:ring-2 focus-visible:ring-focus">
              {editing ? '儲存修改' : '完成今日日結'}
            </button>
          ) : (
            <button type="button" onClick={() => setEditing(true)}
              className="h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid text-label-lg hover:bg-primary-active focus-visible:ring-2 focus-visible:ring-focus">
              編輯日結
            </button>
          )}
        </div>
      </form>
    </ContentPanel>
  );
}

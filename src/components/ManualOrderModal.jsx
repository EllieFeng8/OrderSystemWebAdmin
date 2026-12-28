import { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ManualOrderModal() {
  const {
    manualOrderModalOpen,
    setManualOrderModalOpen,
    menuItems,
    createManualOrder,
    setCurrentPage,
  } = useStore();

  const [orderType, setOrderType] = useState('內用');
  const [target, setTarget] = useState('A4 桌');
  const [note, setNote] = useState('');
  const [paidNow, setPaidNow] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('現金');
  const [quantities, setQuantities] = useState({});

  if (!manualOrderModalOpen) return null;

  const availableItems = menuItems.filter((m) => m.status === '供應中');
  const selectedLines = availableItems
    .filter((m) => (quantities[m.id] || 0) > 0)
    .map((m) => ({
      menuItemId: m.id,
      name: m.name,
      qty: quantities[m.id],
      unitPrice: m.price,
    }));
  const total = selectedLines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0);

  const changeQty = (id, delta) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedLines.length === 0) return;
    createManualOrder({
      type: orderType,
      target: target.trim() || (orderType === '內用' ? 'A4 桌' : '現場外帶'),
      items: selectedLines,
      note,
      paidNow,
      paymentMethod: paidNow ? paymentMethod : undefined,
      skipPending: false,
    });
    setManualOrderModalOpen(false);
    setNote('');
    setQuantities({});
    setCurrentPage('orders');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="manual-order-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-space-4"
    >
      <div className="bg-surface border border-border rounded-lg p-space-6 max-w-lg w-full shadow-lg flex flex-col gap-space-4 max-h-[90vh] overflow-y-auto">
        <header className="flex items-center justify-between gap-space-3 pb-space-3 border-b border-border">
          <h2 id="manual-order-title" className="font-title text-title-lg text-on-surface">
            新增手動訂單
          </h2>
          <button
            type="button"
            onClick={() => setManualOrderModalOpen(false)}
            aria-label="關閉新增手動訂單視窗"
            className="inline-flex items-center justify-center w-8 h-8 rounded-md text-text-muted hover:bg-surface-hover hover:text-on-surface"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <form className="flex flex-col gap-space-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-4">
            <div className="flex flex-col gap-space-1.5">
              <label className="font-label text-label-md text-on-surface">用餐方式</label>
              <div className="inline-flex bg-background border border-border rounded-md p-1">
                {['內用', '外帶'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setOrderType(t);
                      setTarget(t === '內用' ? 'A4 桌' : '現場顧客');
                    }}
                    className={`flex-1 py-1.5 rounded-sm font-label text-label-md transition-colors ${
                      orderType === t
                        ? 'bg-surface text-on-surface shadow-sm'
                        : 'text-text-secondary hover:text-on-surface'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="mo-target" className="font-label text-label-md text-on-surface">
                {orderType === '內用' ? '桌號' : '顧客稱呼'}
              </label>
              <input
                id="mo-target"
                type="text"
                required
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder={orderType === '內用' ? '例如：A4 桌' : '例如：王先生'}
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
              />
            </div>
          </div>

          <div className="flex flex-col gap-space-2">
            <span className="font-label text-label-md text-on-surface">選擇餐點</span>
            <div className="divide-y divide-border border border-border rounded-md max-h-52 overflow-y-auto">
              {availableItems.map((item) => {
                const qty = quantities[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-space-3 px-space-3 py-space-2"
                  >
                    <div className="min-w-0">
                      <p className="font-body text-body-md text-on-surface truncate">{item.name}</p>
                      <p className="font-label text-label-sm text-text-muted tabular-nums">
                        NT$ {item.price}{item.priceFrom ? ' 起' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-space-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => changeQty(item.id, -1)}
                        aria-label={`減少 ${item.name}`}
                        className="w-7 h-7 rounded-sm border border-border flex items-center justify-center hover:bg-surface-hover"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center font-label text-label-md tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => changeQty(item.id, 1)}
                        aria-label={`增加 ${item.name}`}
                        className="w-7 h-7 rounded-sm border border-border flex items-center justify-center hover:bg-surface-hover"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-4">
            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="mo-pay" className="font-label text-label-md text-on-surface">
                付款狀態
              </label>
              <select
                id="mo-pay"
                value={paidNow ? paymentMethod : 'unpaid'}
                onChange={(e) => {
                  if (e.target.value === 'unpaid') {
                    setPaidNow(false);
                  } else {
                    setPaidNow(true);
                    setPaymentMethod(e.target.value);
                  }
                }}
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
              >
                <option value="unpaid">餐後結帳（未付款）</option>
                <option value="現金">已收現（現金）</option>
                <option value="LINE Pay">已付款（LINE Pay）</option>
                <option value="信用卡感應">已付款（信用卡）</option>
              </select>
            </div>
            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="mo-note" className="font-label text-label-md text-on-surface">
                餐點備註
              </label>
              <input
                id="mo-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="例如：不要加玉米粒、醬料另放"
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
              />
            </div>
          </div>

          <footer className="flex items-center justify-between gap-space-3 pt-space-3 border-t border-border">
            <span className="font-title text-title-md text-on-surface tabular-nums">
              合計：NT$ {total.toLocaleString()}
            </span>
            <div className="flex items-center gap-space-2">
              <button
                type="button"
                onClick={() => setManualOrderModalOpen(false)}
                className="h-10 px-space-4 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-lg hover:bg-surface-hover"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={selectedLines.length === 0}
                className="h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active disabled:bg-disabled-bg disabled:text-disabled-text"
              >
                建立訂單
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}

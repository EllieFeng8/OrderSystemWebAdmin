import { ORDERS_ENABLED } from '../constants/features';
import { useState } from 'react';
import { PauseCircle, Plus, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DishThumbnail } from './DishThumbnail';

export function ClientPreviewModal() {
  const {
    clientPreviewOpen,
    setClientPreviewOpen,
    settings,
    isPaused,
    menuItems,
    createManualOrder,
    setCurrentPage,
  } = useStore();

  const [cart, setCart] = useState({});
  const [diningType, setDiningType] = useState('內用');

  if (!clientPreviewOpen) return null;

  const visibleItems = menuItems.filter((m) => m.status !== '已下架');
  const recommendedItems = visibleItems.filter((m) => m.recommended);

  const cartEntries = Object.entries(cart)
    .map(([id, qty]) => {
      const item = visibleItems.find((m) => m.id === id);
      return item && qty > 0 ? { item, qty } : null;
    })
    .filter(Boolean);

  const totalAmount = cartEntries.reduce((sum, entry) => sum + entry.item.price * entry.qty, 0);

  const addItem = (id) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const handleSubmitTestOrder = () => {
    if (isPaused || cartEntries.length === 0) return;
    createManualOrder({
      type: diningType,
      target: diningType === '內用' ? 'A4 桌（客戶掃碼）' : '線上顧客',
      items: cartEntries.map((c) => ({
        menuItemId: c.item.id,
        name: c.item.name,
        qty: c.qty,
        unitPrice: c.item.price,
      })),
      paidNow: diningType === '外帶',
      paymentMethod: diningType === '外帶' ? 'LINE Pay' : undefined,
      skipPending: !settings.requireManualAccept,
    });
    setCart({});
    setClientPreviewOpen(false);
    if (ORDERS_ENABLED) setCurrentPage('orders');
  };

  const isAmber = settings.clientTheme === 'amber';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-space-4"
    >
      <div className="bg-surface border border-border rounded-lg max-w-md w-full shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-space-5 py-space-4 border-b border-border flex items-center justify-between shrink-0">
          <div>
            <h2 id="client-preview-title" className="font-title text-title-lg text-on-surface">
              客戶端手機點餐預覽
            </h2>
            <p className="font-label text-label-sm text-text-muted">
              即時反映菜單狀態、暫停接單與客戶端外觀設定
            </p>
          </div>
          <button
            type="button"
            onClick={() => setClientPreviewOpen(false)}
            aria-label="關閉預覽視窗"
            className="inline-flex items-center justify-center w-8 h-8 rounded-md text-text-muted hover:bg-surface-hover hover:text-on-surface"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Simulated Mobile Screen */}
        <div className="flex-1 overflow-y-auto p-space-4 bg-background flex flex-col gap-space-3">
          {/* Phone Header */}
          <div
            className={`p-space-4 rounded-md flex items-center justify-between ${
              isAmber ? 'bg-accent text-on-surface' : 'bg-primary-solid text-on-primary-solid'
            }`}
          >
            <div>
              <p className="font-title text-title-md">{settings.name}</p>
              <p className="font-label text-label-sm opacity-90">
                低消 NT$ {settings.minSpend}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-surface/20 p-1 rounded-md">
              <button
                type="button"
                onClick={() => setDiningType('內用')}
                className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${
                  diningType === '內用' ? 'bg-surface text-on-surface' : 'text-current'
                }`}
              >
                內用
              </button>
              <button
                type="button"
                onClick={() => setDiningType('外帶')}
                className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${
                  diningType === '外帶' ? 'bg-surface text-on-surface' : 'text-current'
                }`}
              >
                外帶
              </button>
            </div>
          </div>

          {isPaused && (
            <div className="p-space-3 rounded-md bg-warning-bg text-warning border border-warning/30 flex items-center gap-space-2">
              <PauseCircle className="w-4 h-4 shrink-0" />
              <span className="font-label text-label-sm">
                目前暫停接單中，暫時無法送出新訂單。
              </span>
            </div>
          )}

          {/* Store Notice */}
          <p className="font-label text-label-sm text-text-secondary bg-surface p-space-3 rounded-md border border-border">
            {settings.notice}
          </p>

          {/* Recommended Section */}
          {settings.showRecommended && recommendedItems.length > 0 && (
            <div className="flex flex-col gap-space-2">
              <p className="font-label text-label-md text-on-surface">店長推薦</p>
              <div className="flex flex-col gap-space-2">
                {recommendedItems.slice(0, 2).map((item) => (
                  <div
                    key={`rec-${item.id}`}
                    className="bg-surface p-space-3 rounded-md border border-border flex items-center justify-between gap-space-3"
                  >
                    <div className="flex items-center gap-space-3 min-w-0">
                      {settings.showThumbnails && (
                        <DishThumbnail
                          src={item.image}
                          alt={item.name}
                          sizeClass="w-11 h-11"
                          dimmed={item.status === '已售完'}
                        />
                      )}
                      <div className="min-w-0">
                        <p className="font-body text-body-md text-on-surface truncate">
                          {item.name}
                        </p>
                        <p className="font-label text-label-sm text-primary-solid tabular-nums">
                          NT$ {item.price}{item.priceFrom ? ' 起' : ''}
                        </p>
                      </div>
                    </div>
                    {item.status === '已售完' ? (
                      <span className="font-label text-label-sm text-text-muted px-2 py-1 bg-disabled-bg rounded-sm shrink-0">
                        已售完
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isPaused}
                        onClick={() => addItem(item.id)}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-primary-light text-primary-solid hover:bg-primary-solid hover:text-on-primary-solid disabled:opacity-50 shrink-0"
                        aria-label={`加入 ${item.name}`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Full Visible Menu */}
          <div className="flex flex-col gap-space-2">
            <p className="font-label text-label-md text-on-surface">全部餐點</p>
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className="bg-surface p-space-3 rounded-md border border-border flex items-center justify-between gap-space-3"
              >
                <div className="flex items-center gap-space-3 min-w-0">
                  {settings.showThumbnails && (
                    <DishThumbnail
                      src={item.image}
                      alt={item.name}
                      sizeClass="w-11 h-11"
                      dimmed={item.status === '已售完'}
                    />
                  )}
                  <div className="min-w-0">
                    <p className="font-body text-body-md text-on-surface truncate">{item.name}</p>
                    <p className="font-label text-label-sm text-text-muted truncate">{item.tag}</p>
                    <p className="font-label text-label-sm text-primary-solid tabular-nums">
                      NT$ {item.price}{item.priceFrom ? ' 起' : ''}
                    </p>
                  </div>
                </div>
                {item.status === '已售完' ? (
                  <span className="font-label text-label-sm text-text-muted px-2 py-1 bg-disabled-bg rounded-sm shrink-0">
                    已售完
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={isPaused}
                    onClick={() => addItem(item.id)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-primary-light text-primary-solid hover:bg-primary-solid hover:text-on-primary-solid disabled:opacity-50 shrink-0"
                    aria-label={`加入 ${item.name}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-space-4 border-t border-border bg-surface shrink-0">
          <button
            type="button"
            disabled={isPaused || cartEntries.length === 0}
            onClick={handleSubmitTestOrder}
            className={`w-full h-10 rounded-md font-label text-label-md flex items-center justify-center gap-space-2 transition-colors ${
              isPaused || cartEntries.length === 0
                ? 'bg-disabled-bg text-disabled-text cursor-not-allowed'
                : isAmber
                ? 'bg-accent text-on-surface hover:opacity-90'
                : 'bg-primary-solid text-on-primary-solid hover:bg-primary-active'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums">
              {isPaused
                ? '目前暫停接單'
                : `送出模擬點餐（NT$ ${totalAmount.toLocaleString()}）`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

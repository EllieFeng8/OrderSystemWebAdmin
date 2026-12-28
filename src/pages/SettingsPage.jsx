import { RESERVATIONS_ENABLED } from '../constants/features';
import { PageLayout } from '../layouts/PageLayout';
import { SettingsPanel } from '../layouts/ContentPanel';
import { useEffect, useState } from 'react';
import { DishThumbnail } from '../components/DishThumbnail';
import { useStore } from '../context/StoreContext';

export function SettingsPage() {
  const { settings, menuItems, updateSettings, showToast } = useStore();
  const previewItem = menuItems.find((item) => item.status !== '已下架');
  const previewPrice = previewItem
    ? `NT$ ${previewItem.price.toLocaleString()}${previewItem.priceFrom ? ' 起' : ''}`
    : '尚未選購';
  const [activeTab, setActiveTab] = useState('basic');
  const [draft, setDraft] = useState(settings);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = () => {
    updateSettings(draft);
    showToast('已儲存店鋪設定變更');
  };

  const tabs = [
    { key: 'basic', label: '基本資訊' },
    { key: 'hours', label: '營業設定' },
    { key: 'ordering', label: '點餐規則' },
    ...(RESERVATIONS_ENABLED ? [{ key: 'booking', label: '訂位設定' }] : []),
    { key: 'payment', label: '付款設定' },
    { key: 'appearance', label: '客戶端外觀' },
  ];

  return (
    <PageLayout
      title="店鋪設定"
      description={RESERVATIONS_ENABLED
        ? '管理店鋪基本資訊、營業時間、點餐與訂位規則、收款方式及客戶端外觀'
        : '管理店鋪基本資訊、營業時間、點餐規則、收款方式及客戶端外觀'}
      notice="原型範例資料：店鋪設定變更僅於前端模擬，尚未串接正式後端 API。"
      status="Asia/Taipei · 2026/12/10"
      actions={
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center justify-center gap-space-2 h-10 px-space-5 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap self-start md:self-auto"
        >
          儲存設定
        </button>
      }
    >

      {/* Grouped Settings Tabs */}
      <div
        role="tablist"
        aria-label="店鋪設定分類"
        className="flex flex-wrap items-center gap-space-2 border-b border-border"
      >
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-space-4 py-space-3 border-b-2 font-label transition-colors duration-state-change whitespace-nowrap ${
              activeTab === tab.key
                ? 'border-primary-solid text-on-surface text-label-lg'
                : 'border-transparent text-text-secondary hover:text-on-surface text-label-md'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Panel 1: 基本資訊 */}
      {activeTab === 'basic' && (
        <SettingsPanel role="tabpanel" spacious>
          <h2 className="font-title text-title-lg text-on-surface pb-space-3 border-b border-border">
            基本資訊
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-4">
            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="st-name" className="font-label text-label-md text-on-surface">
                店鋪名稱 <span className="text-danger">*</span>
              </label>
              <input
                id="st-name"
                type="text"
                value={draft.name}
                onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
              />
            </div>
            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="st-phone" className="font-label text-label-md text-on-surface">
                聯絡電話 <span className="text-danger">*</span>
              </label>
              <input
                id="st-phone"
                type="tel"
                value={draft.phone}
                onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
              />
            </div>
          </div>
          <div className="flex flex-col gap-space-1.5">
            <label htmlFor="st-addr" className="font-label text-label-md text-on-surface">
              門市地址 <span className="text-danger">*</span>
            </label>
            <input
              id="st-addr"
              type="text"
              value={draft.address}
              onChange={(e) => setDraft((p) => ({ ...p, address: e.target.value }))}
              className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
            />
          </div>
          <div className="flex flex-col gap-space-1.5">
            <label htmlFor="st-notice" className="font-label text-label-md text-on-surface">
              店鋪公告（顯示於客戶端首頁）
            </label>
            <textarea
              id="st-notice"
              rows={3}
              value={draft.notice}
              onChange={(e) => setDraft((p) => ({ ...p, notice: e.target.value }))}
              className="p-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
            />
          </div>
        </SettingsPanel>
      )}

      {/* Panel 2: 營業設定 */}
      {activeTab === 'hours' && (
        <SettingsPanel role="tabpanel" spacious>
          <h2 className="font-title text-title-lg text-on-surface pb-space-3 border-b border-border">
            營業設定
          </h2>
          <label className="flex items-start justify-between gap-space-4 p-space-4 rounded-md bg-warning-bg/60 border border-warning/30 cursor-pointer">
            <div className="flex flex-col gap-space-1">
              <span className="font-label text-label-lg text-on-surface">開啟線上接單</span>
              <span className="font-label text-label-sm text-text-secondary">
                關閉後將立即停止客戶端送出新訂單，已成立的進行中訂單不受影響。
              </span>
            </div>
            <input
              type="checkbox"
              aria-label="開啟線上接單"
              checked={draft.onlineOrderingEnabled}
              onChange={(e) =>
                setDraft((p) => ({ ...p, onlineOrderingEnabled: e.target.checked }))
              }
              className="w-5 h-5 rounded border-control-border text-primary-solid focus:ring-focus mt-1"
            />
          </label>
          <div className="flex flex-col gap-space-3">
            <h3 className="font-title text-title-md text-on-surface">每週營業時間</h3>
            <div className="divide-y divide-border border border-border rounded-md">
              <div className="flex items-center justify-between p-space-3 gap-space-4">
                <span className="font-body text-body-md text-on-surface">
                  週二至週日（正常營業）
                </span>
                <span className="font-body text-body-md text-text-secondary tabular-nums whitespace-nowrap">
                  11:30 – 14:30 · 17:30 – 21:00
                </span>
              </div>
              <div className="flex items-center justify-between p-space-3 bg-background/60 gap-space-4">
                <span className="font-body text-body-md text-text-muted">每週一</span>
                <span className="font-label text-label-sm text-text-muted">固定公休</span>
              </div>
            </div>
          </div>
        </SettingsPanel>
      )}

      {/* Panel 3: 點餐規則 */}
      {activeTab === 'ordering' && (
        <SettingsPanel role="tabpanel">
          <h2 className="font-title text-title-lg text-on-surface pb-space-3 border-b border-border">
            點餐規則
          </h2>
          <div className="divide-y divide-border">
            <label className="py-space-4 flex items-start justify-between gap-space-4 cursor-pointer">
              <div className="flex flex-col gap-space-1">
                <span className="font-label text-label-lg text-on-surface">開放內用點餐</span>
                <span className="font-label text-label-sm text-text-secondary">
                  允許顧客透過桌邊 QR Code 自行下單並歸屬同次用餐。
                </span>
              </div>
              <input
                type="checkbox"
                aria-label="開放內用點餐"
                checked={draft.allowDineIn}
                onChange={(e) => setDraft((p) => ({ ...p, allowDineIn: e.target.checked }))}
                className="w-5 h-5 rounded border-control-border text-primary-solid focus:ring-focus mt-1"
              />
            </label>

            <label className="py-space-4 flex items-start justify-between gap-space-4 cursor-pointer">
              <div className="flex flex-col gap-space-1">
                <span className="font-label text-label-lg text-on-surface">開放外帶自取</span>
                <span className="font-label text-label-sm text-text-secondary">
                  顧客可於客戶端選擇外帶自取並預約預計取餐時間。
                </span>
              </div>
              <input
                type="checkbox"
                aria-label="開放外帶自取"
                checked={draft.allowTakeout}
                onChange={(e) => setDraft((p) => ({ ...p, allowTakeout: e.target.checked }))}
                className="w-5 h-5 rounded border-control-border text-primary-solid focus:ring-focus mt-1"
              />
            </label>

            <label className="py-space-4 flex items-start justify-between gap-space-4 cursor-pointer">
              <div className="flex flex-col gap-space-1">
                <span className="font-label text-label-lg text-on-surface">
                  新訂單需人工確認接單
                </span>
                <span className="font-label text-label-sm text-text-secondary">
                  開啟後新訂單會先進入「待接單」欄位，需由店家確認後才送往廚房。
                </span>
              </div>
              <input
                type="checkbox"
                aria-label="新訂單需人工確認接單"
                checked={draft.requireManualAccept}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, requireManualAccept: e.target.checked }))
                }
                className="w-5 h-5 rounded border-control-border text-primary-solid focus:ring-focus mt-1"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-4 pt-space-2">
            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="ord-min" className="font-label text-label-md text-on-surface">
                內用每人最低消費（NT$）
              </label>
              <input
                id="ord-min"
                type="number"
                min="0"
                value={draft.minSpend}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, minSpend: Math.max(0, Number(e.target.value) || 0) }))
                }
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
              />
            </div>
            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="ord-fee" className="font-label text-label-md text-on-surface">
                內用服務費比例（%）
              </label>
              <input
                id="ord-fee"
                type="number"
                min="0"
                max="20"
                value={draft.serviceFeePercent}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    serviceFeePercent: Math.min(20, Math.max(0, Number(e.target.value) || 0)),
                  }))
                }
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
              />
            </div>
          </div>
        </SettingsPanel>
      )}

      {/* Panel 4: 訂位設定 */}
      {RESERVATIONS_ENABLED && activeTab === 'booking' && (
        <SettingsPanel role="tabpanel">
          <h2 className="font-title text-title-lg text-on-surface pb-space-3 border-b border-border">
            訂位設定
          </h2>
          <label className="flex items-start justify-between gap-space-4 pb-space-4 border-b border-border cursor-pointer">
            <div className="flex flex-col gap-space-1">
              <span className="font-label text-label-lg text-on-surface">開放線上訂位</span>
              <span className="font-label text-label-sm text-text-secondary">
                關閉後僅能由後台手動新增電話訂位，已確認訂位不受影響。
              </span>
            </div>
            <input
              type="checkbox"
              aria-label="開放線上訂位"
              checked={draft.onlineBookingEnabled}
              onChange={(e) =>
                setDraft((p) => ({ ...p, onlineBookingEnabled: e.target.checked }))
              }
              className="w-5 h-5 rounded border-control-border text-primary-solid focus:ring-focus mt-1"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-4">
            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="bk-days" className="font-label text-label-md text-on-surface">
                開放預約天數（天）
              </label>
              <input
                id="bk-days"
                type="number"
                min="1"
                value={draft.bookingAdvanceDays}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    bookingAdvanceDays: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
              />
            </div>
            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="bk-interval" className="font-label text-label-md text-on-surface">
                時段間隔（分鐘）
              </label>
              <input
                id="bk-interval"
                type="number"
                min="15"
                step="15"
                value={draft.bookingIntervalMins}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    bookingIntervalMins: Math.max(15, Number(e.target.value) || 15),
                  }))
                }
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
              />
            </div>
            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="bk-hold" className="font-label text-label-md text-on-surface">
                訂位保留時間（分鐘）
              </label>
              <input
                id="bk-hold"
                type="number"
                min="5"
                value={draft.bookingHoldMins}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    bookingHoldMins: Math.max(5, Number(e.target.value) || 5),
                  }))
                }
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
              />
            </div>
          </div>
        </SettingsPanel>
      )}

      {/* Panel 5: 付款設定 */}
      {activeTab === 'payment' && (
        <SettingsPanel role="tabpanel">
          <h2 className="font-title text-title-lg text-on-surface pb-space-3 border-b border-border">
            付款設定
          </h2>
          <div className="divide-y divide-border">
            <label className="py-space-4 flex items-start justify-between gap-space-4 cursor-pointer">
              <div className="flex flex-col gap-space-1">
                <span className="font-label text-label-lg text-on-surface">
                  現金收款（現場櫃檯結帳）
                </span>
                <span className="font-label text-label-sm text-text-secondary">
                  顧客送出訂單後至櫃檯以現金完成付款。
                </span>
              </div>
              <input
                type="checkbox"
                aria-label="啟用現金收款"
                checked={draft.acceptCash}
                onChange={(e) => setDraft((p) => ({ ...p, acceptCash: e.target.checked }))}
                className="w-5 h-5 rounded border-control-border text-primary-solid focus:ring-focus mt-1"
              />
            </label>

            <label className="py-space-4 flex items-start justify-between gap-space-4 cursor-pointer">
              <div className="flex flex-col gap-space-1">
                <span className="font-label text-label-lg text-on-surface">
                  LINE Pay 線上支付
                </span>
                <span className="font-label text-label-sm text-text-secondary">
                  支援顧客於點餐時直接完成 LINE Pay 付款。
                </span>
              </div>
              <input
                type="checkbox"
                aria-label="啟用 LINE Pay"
                checked={draft.acceptLinePay}
                onChange={(e) => setDraft((p) => ({ ...p, acceptLinePay: e.target.checked }))}
                className="w-5 h-5 rounded border-control-border text-primary-solid focus:ring-focus mt-1"
              />
            </label>

            <label className="py-space-4 flex items-start justify-between gap-space-4 cursor-pointer">
              <div className="flex flex-col gap-space-1">
                <span className="font-label text-label-lg text-on-surface">
                  信用卡現場刷卡／感應
                </span>
                <span className="font-label text-label-sm text-text-secondary">
                  於櫃檯刷卡機完成信用卡或 Apple Pay 感應結帳。
                </span>
              </div>
              <input
                type="checkbox"
                aria-label="啟用信用卡收款"
                checked={draft.acceptCard}
                onChange={(e) => setDraft((p) => ({ ...p, acceptCard: e.target.checked }))}
                className="w-5 h-5 rounded border-control-border text-primary-solid focus:ring-focus mt-1"
              />
            </label>
          </div>
        </SettingsPanel>
      )}

      {/* Panel 6: 客戶端外觀 */}
      {activeTab === 'appearance' && (
        <section
          role="tabpanel"
          className="grid grid-cols-1 lg:grid-cols-12 gap-space-6 items-start"
        >
          <div className="lg:col-span-7 bg-surface border border-border rounded-lg p-space-6 shadow-sm flex flex-col gap-space-5">
            <div className="pb-space-3 border-b border-border">
              <h2 className="font-title text-title-lg text-on-surface">客戶端外觀設定</h2>
              <p className="font-label text-label-sm text-text-muted">
                此處設定僅套用於客戶端手機點餐頁面，不會影響本點菜系統網頁後台之品牌色彩。
              </p>
            </div>

            <div className="flex flex-col gap-space-2">
              <label
                htmlFor="client-theme-color"
                className="font-label text-label-md text-on-surface"
              >
                客戶端品牌主色
              </label>
              <select
                id="client-theme-color"
                value={draft.clientTheme}
                onChange={(e) => {
                  const nextTheme = e.target.value;
                  setDraft((p) => ({ ...p, clientTheme: nextTheme }));
                  updateSettings({ clientTheme: nextTheme });
                }}
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus max-w-xs"
              >
                <option value="green">森林綠（預設品牌色）</option>
                <option value="amber">暖麥金（溫暖餐酒風格）</option>
              </select>
            </div>

            <div className="divide-y divide-border">
              <label className="py-space-4 flex items-start justify-between gap-space-4 cursor-pointer">
                <div className="flex flex-col gap-space-1">
                  <span className="font-label text-label-lg text-on-surface">顯示菜單商品縮圖</span>
                  <span className="font-label text-label-sm text-text-secondary">
                    關閉後客戶端將以純文字緊湊清單呈現，適合品項較多時使用。
                  </span>
                </div>
                <input
                  type="checkbox"
                  aria-label="顯示菜單商品縮圖"
                  checked={draft.showThumbnails}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setDraft((p) => ({ ...p, showThumbnails: checked }));
                    updateSettings({ showThumbnails: checked });
                  }}
                  className="w-5 h-5 rounded border-control-border text-primary-solid focus:ring-focus mt-1"
                />
              </label>

              <label className="py-space-4 flex items-start justify-between gap-space-4 cursor-pointer">
                <div className="flex flex-col gap-space-1">
                  <span className="font-label text-label-lg text-on-surface">
                    顯示「店長推薦」精選區塊
                  </span>
                  <span className="font-label text-label-sm text-text-secondary">
                    於客戶端菜單最上方優先顯示已標記為推薦的餐點。
                  </span>
                </div>
                <input
                  type="checkbox"
                  aria-label="顯示店長推薦精選區塊"
                  checked={draft.showRecommended}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setDraft((p) => ({ ...p, showRecommended: checked }));
                    updateSettings({ showRecommended: checked });
                  }}
                  className="w-5 h-5 rounded border-control-border text-primary-solid focus:ring-focus mt-1"
                />
              </label>
            </div>
          </div>

          {/* Mobile Client Preview Frame */}
          <div className="lg:col-span-5 bg-surface border border-border rounded-lg p-space-6 shadow-sm flex flex-col items-center gap-space-4">
            <span className="font-label text-label-md text-text-secondary">
              手機版客戶端即時預覽
            </span>
            <div className="w-full max-w-[300px] border border-border rounded-lg bg-background overflow-hidden shadow-sm">
              <div
                className={`p-space-4 flex items-center justify-between transition-colors duration-state-change ${
                  draft.clientTheme === 'amber'
                    ? 'bg-accent text-on-surface'
                    : 'bg-sidebar text-on-sidebar border-b border-border'
                }`}
              >
                <span className="font-title text-title-md">
                  {draft.name.split('·')[0].trim()}
                </span>
                <span
                  className={`font-label text-label-sm px-space-2 py-0.5 rounded-full ${
                    draft.clientTheme === 'amber'
                      ? 'bg-surface/80 text-on-surface'
                      : 'bg-sidebar-active text-primary-solid'
                  }`}
                >
                  內用點餐
                </span>
              </div>
              <div className="p-space-4 flex flex-col gap-space-3">
                <p className="font-label text-label-sm text-text-secondary bg-surface p-space-2 rounded-sm border border-border">
                  {draft.notice}
                </p>
                {draft.showRecommended && (
                  <span className="font-label text-label-sm text-warning font-medium">
                    ★ 店長推薦精選
                  </span>
                )}
                {previewItem ? <div className="bg-surface p-space-3 rounded-md border border-border flex items-center gap-space-3">
                  {draft.showThumbnails && (
                    <DishThumbnail
                      src={previewItem.image}
                      alt={previewItem.name}
                      sizeClass="w-12 h-12"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-body-md text-on-surface truncate">
                      {previewItem.name}
                    </p>
                    <p className="font-label text-label-sm text-primary-solid tabular-nums">
                      {previewPrice}
                    </p>
                  </div>
                </div> : <p className="font-body text-body-md text-text-secondary">目前沒有上架商品</p>}
                <button
                  type="button"
                  className={`w-full h-9 rounded-md font-label text-label-md transition-colors duration-state-change ${
                    draft.clientTheme === 'amber'
                      ? 'bg-accent text-on-surface'
                      : 'bg-primary-solid text-on-primary-solid'
                  }`}
                >
                  查看購物車（{previewPrice}）
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </PageLayout>
  );
}

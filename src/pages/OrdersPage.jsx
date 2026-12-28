import { PageLayout } from '../layouts/PageLayout';
import { TableLayout } from '../layouts/TableLayout';
import { ContentPanel } from '../layouts/ContentPanel';
import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Info, Plus, Volume2, VolumeX, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function OrdersPage() {
  const {
    orders,
    soundOn,
    toggleSound,
    acceptOrder,
    markOrderReady,
    completeOrder,
    cancelOrRefundOrder,
    setManualOrderModalOpen,
    ordersInitialTypeFilter,
    setOrdersInitialTypeFilter,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState('live');
  const [typeFilter, setTypeFilter] = useState(ordersInitialTypeFilter || 'all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [mobileCol, setMobileCol] = useState('all');

  useEffect(() => {
    if (ordersInitialTypeFilter !== 'all') {
      setTypeFilter(ordersInitialTypeFilter);
      setOrdersInitialTypeFilter('all');
    }
  }, [ordersInitialTypeFilter, setOrdersInitialTypeFilter]);

  // Cancel / Refund Modal
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('食材臨時售完');

  // Checkout Modal
  const [checkoutOrder, setCheckoutOrder] = useState(null);
  const [checkoutMethod, setCheckoutMethod] = useState('LINE Pay');

  const liveOrders = useMemo(
    () =>
      orders.filter((o) => {
        if (o.status !== 'pending' && o.status !== 'making' && o.status !== 'ready') return false;
        const matchType = typeFilter === 'all' || o.type === typeFilter;
        const matchPay = paymentFilter === 'all' || o.paymentStatus === paymentFilter;
        return matchType && matchPay;
      }),
    [orders, typeFilter, paymentFilter]
  );

  const pendingCol = liveOrders.filter((o) => o.status === 'pending');
  const makingCol = liveOrders.filter((o) => o.status === 'making');
  const readyCol = liveOrders.filter((o) => o.status === 'ready');

  const historyOrders = useMemo(
    () => orders.filter((o) => o.status === 'completed' || o.status === 'cancelled'),
    [orders]
  );

  const totalLiveCount = orders.filter(
    (o) => o.status === 'pending' || o.status === 'making' || o.status === 'ready'
  ).length;

  return (
    <PageLayout
      title="訂單管理"
      description="管理即時進單、廚房製作進度、待結帳訂單與歷史訂單紀錄"
      notice="原型範例資料：訂單與付款狀態為模擬數據，尚未串接正式後端與金流 API。"
      status="即時連線正常 · 18:28"
      actions={
        <div className="flex flex-wrap items-center gap-space-3">
          <button
            type="button"
            onClick={toggleSound}
            className="inline-flex items-center justify-center gap-space-2 h-10 px-space-3 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-md hover:bg-surface-hover transition-colors duration-state-change whitespace-nowrap"
          >
            {soundOn ? (
              <>
                <Volume2 className="w-4 h-4 text-primary-solid" aria-hidden="true" />
                <span>新訂單音效：開啟</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-text-muted" aria-hidden="true" />
                <span>新訂單音效：靜音</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setManualOrderModalOpen(true)}
            className="inline-flex items-center justify-center gap-space-2 h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>新增手動訂單</span>
          </button>
        </div>
      }
    >

      {/* Main Tabs */}
      <div role="tablist" aria-label="訂單類型切換" className="flex items-center gap-space-2 border-b border-border">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'live'}
          onClick={() => setActiveTab('live')}
          className={`px-space-4 py-space-3 border-b-2 transition-colors duration-state-change whitespace-nowrap ${
            activeTab === 'live'
              ? 'border-primary-solid text-on-surface font-label text-label-lg'
              : 'border-transparent text-text-secondary hover:text-on-surface font-label text-label-md'
          }`}
        >
          即時訂單（{totalLiveCount}）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'history'}
          onClick={() => setActiveTab('history')}
          className={`px-space-4 py-space-3 border-b-2 transition-colors duration-state-change whitespace-nowrap ${
            activeTab === 'history'
              ? 'border-primary-solid text-on-surface font-label text-label-lg'
              : 'border-transparent text-text-secondary hover:text-on-surface font-label text-label-md'
          }`}
        >
          歷史訂單
        </button>
      </div>

      {/* Panel 1: 即時訂單 */}
      {activeTab === 'live' && (
        <ContentPanel role="tabpanel">
          {/* FilterBar */}
          <div className="bg-surface border border-border rounded-lg p-space-4 flex flex-wrap items-center justify-between gap-space-3">
            <div className="flex flex-wrap items-center gap-space-3">
              <div
                role="group"
                aria-label="用餐方式篩選"
                className="inline-flex items-center bg-background border border-border rounded-md p-space-1"
              >
                {[
                  { key: 'all', label: '全部' },
                  { key: '內用', label: '內用' },
                  { key: '外帶', label: '外帶' },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTypeFilter(t.key)}
                    className={`px-space-3 py-1 rounded-sm font-label text-label-md whitespace-nowrap ${
                      typeFilter === t.key
                        ? 'bg-surface text-on-surface shadow-sm'
                        : 'text-text-secondary hover:text-on-surface'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <select
                aria-label="篩選付款狀態"
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
              >
                <option value="all">全部付款狀態</option>
                <option value="未付款">僅看未付款（待結帳）</option>
                <option value="已付款">僅看已付款</option>
              </select>
            </div>

            {/* Mobile Status Filter */}
            <div className="flex lg:hidden flex-wrap items-center gap-space-2 w-full pt-space-2 border-t border-border">
              {[
                { key: 'all', label: '全部狀態' },
                { key: 'pending', label: `待接單 (${pendingCol.length})` },
                { key: 'making', label: `製作中 (${makingCol.length})` },
                { key: 'ready', label: `待送餐／取餐 (${readyCol.length})` },
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMobileCol(m.key)}
                  className={`px-space-3 py-1.5 rounded-full font-label text-label-sm whitespace-nowrap ${
                    mobileCol === m.key
                      ? 'bg-primary-light text-primary-solid'
                      : 'bg-background text-text-secondary'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3-Column Kanban Board */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-6 items-start">
            {/* Column 1: 待接單 */}
            <div
              className={`flex flex-col gap-space-3 bg-surface/60 border border-border rounded-lg p-space-4 ${
                mobileCol !== 'all' && mobileCol !== 'pending' ? 'hidden lg:flex' : ''
              }`}
            >
              <header className="flex items-center justify-between pb-space-2 border-b border-border">
                <div className="flex items-center gap-space-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-warning inline-block" aria-hidden="true" />
                  <h2 className="font-title text-title-md text-on-surface">待接單</h2>
                </div>
                <span className="inline-flex items-center px-space-2 py-0.5 rounded-full bg-warning-bg text-warning font-label text-label-sm tabular-nums">
                  {pendingCol.length} 筆
                </span>
              </header>

              {pendingCol.length === 0 ? (
                <p className="py-space-6 text-center font-label text-label-sm text-text-muted">
                  目前無待接單訂單
                </p>
              ) : (
                pendingCol.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    actions={
                      <div className="flex items-center gap-space-2">
                        <button
                          type="button"
                          onClick={() => setCancelTarget({ order, isRefund: false })}
                          className="h-8 px-space-3 rounded-md bg-surface text-danger border border-danger/40 hover:bg-danger-bg font-label text-label-sm whitespace-nowrap"
                        >
                          拒單
                        </button>
                        <button
                          type="button"
                          onClick={() => acceptOrder(order.id)}
                          className="h-8 px-space-3 rounded-md bg-primary-solid text-on-primary-solid hover:bg-primary-active font-label text-label-sm whitespace-nowrap"
                        >
                          確認接單
                        </button>
                      </div>
                    }
                  />
                ))
              )}
            </div>

            {/* Column 2: 製作中 */}
            <div
              className={`flex flex-col gap-space-3 bg-surface/60 border border-border rounded-lg p-space-4 ${
                mobileCol !== 'all' && mobileCol !== 'making' ? 'hidden lg:flex' : ''
              }`}
            >
              <header className="flex items-center justify-between pb-space-2 border-b border-border">
                <div className="flex items-center gap-space-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-info inline-block" aria-hidden="true" />
                  <h2 className="font-title text-title-md text-on-surface">製作中</h2>
                </div>
                <span className="inline-flex items-center px-space-2 py-0.5 rounded-full bg-info-bg text-info font-label text-label-sm tabular-nums">
                  {makingCol.length} 筆
                </span>
              </header>

              {makingCol.length === 0 ? (
                <p className="py-space-6 text-center font-label text-label-sm text-text-muted">
                  目前無製作中訂單
                </p>
              ) : (
                makingCol.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    actions={
                      <div className="flex items-center gap-space-2">
                        <button
                          type="button"
                          onClick={() => showToast(`已列印 ${order.id} 廚房出餐單`)}
                          className="h-8 px-space-3 rounded-md bg-surface text-on-surface border border-border hover:bg-surface-hover font-label text-label-sm whitespace-nowrap"
                        >
                          列印
                        </button>
                        <button
                          type="button"
                          onClick={() => markOrderReady(order.id)}
                          className="h-8 px-space-3 rounded-md bg-primary-solid text-on-primary-solid hover:bg-primary-active font-label text-label-sm whitespace-nowrap"
                        >
                          出餐完成
                        </button>
                      </div>
                    }
                  />
                ))
              )}
            </div>

            {/* Column 3: 待送餐／取餐 */}
            <div
              className={`flex flex-col gap-space-3 bg-surface/60 border border-border rounded-lg p-space-4 ${
                mobileCol !== 'all' && mobileCol !== 'ready' ? 'hidden lg:flex' : ''
              }`}
            >
              <header className="flex items-center justify-between pb-space-2 border-b border-border">
                <div className="flex items-center gap-space-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-success inline-block" aria-hidden="true" />
                  <h2 className="font-title text-title-md text-on-surface">待送餐／取餐</h2>
                </div>
                <span className="inline-flex items-center px-space-2 py-0.5 rounded-full bg-success-bg text-success font-label text-label-sm tabular-nums">
                  {readyCol.length} 筆
                </span>
              </header>

              {readyCol.length === 0 ? (
                <p className="py-space-6 text-center font-label text-label-sm text-text-muted">
                  目前無待送餐／取餐訂單
                </p>
              ) : (
                readyCol.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    actions={
                      order.paymentStatus === '已付款' ? (
                        <button
                          type="button"
                          onClick={() => completeOrder(order.id)}
                          className="h-8 px-space-3 rounded-md bg-primary-solid text-on-primary-solid hover:bg-primary-active font-label text-label-sm whitespace-nowrap"
                        >
                          完成取餐
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setCheckoutOrder(order);
                            setCheckoutMethod('LINE Pay');
                          }}
                          className="h-8 px-space-3 rounded-md bg-primary-light text-primary-solid hover:bg-secondary/40 font-label text-label-sm whitespace-nowrap"
                        >
                          前往結帳
                        </button>
                      )
                    }
                  />
                ))
              )}
            </div>
          </div>
        </ContentPanel>
      )}

      {/* Panel 2: 歷史訂單 */}
      {activeTab === 'history' && (
        <ContentPanel role="tabpanel">
          <TableLayout>
            <table className="w-full border-collapse text-left min-w-[800px]">
              <thead>
                <tr className="border-b border-border bg-background/60">
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    訂單編號
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    完成時間
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    用餐方式
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    付款方式
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-28">
                    訂單狀態
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right">
                    實收金額
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right w-36">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {historyOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-surface-hover">
                    <td className="py-space-3 px-space-4 font-body text-body-md text-on-surface tabular-nums">
                      {order.id}
                    </td>
                    <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary tabular-nums">
                      {order.completedAt || `2026/12/10 ${order.orderTime}`}
                    </td>
                    <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary">
                      {order.type === '外帶'
                        ? order.target === '外帶自取'
                          ? '外帶自取'
                          : `外帶 · ${order.target}`
                        : `內用 · ${order.target}`}
                    </td>
                    <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary">
                      {order.paymentMethod || '—'}
                    </td>
                    <td className="py-space-3 px-space-4">
                      {order.status === 'cancelled' ? (
                        <span className="inline-flex items-center px-space-2 py-space-1 rounded-full bg-disabled-bg text-text-secondary font-label text-label-sm whitespace-nowrap">
                          已取消
                        </span>
                      ) : order.refunded ? (
                        <span className="inline-flex items-center px-space-2 py-space-1 rounded-full bg-danger-bg text-danger font-label text-label-sm whitespace-nowrap">
                          已退款
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-space-2 py-space-1 rounded-full bg-success-bg text-success font-label text-label-sm whitespace-nowrap">
                          已完成
                        </span>
                      )}
                    </td>
                    <td className="py-space-3 px-space-4 font-body text-body-md text-on-surface text-right tabular-nums whitespace-nowrap">
                      NT$ {order.total.toLocaleString()}
                    </td>
                    <td className="py-space-3 px-space-4 text-right whitespace-nowrap">
                      {order.status === 'completed' && !order.refunded ? (
                        <button
                          type="button"
                          onClick={() => setCancelTarget({ order, isRefund: true })}
                          className="h-8 px-space-3 rounded-md border border-danger/40 bg-surface text-danger hover:bg-danger-bg font-label text-label-sm"
                        >
                          辦理退款
                        </button>
                      ) : (
                        <span className="font-label text-label-sm text-text-muted">已結案</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableLayout>
        </ContentPanel>
      )}

      {/* Cancel / Refund Confirmation Dialog */}
      {cancelTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-space-4"
        >
          <div className="bg-surface border border-border rounded-lg p-space-6 max-w-md w-full shadow-lg flex flex-col gap-space-4">
            <div className="flex items-start justify-between gap-space-3">
              <div className="flex items-center gap-space-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-danger-bg text-danger shrink-0">
                  <AlertCircle className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 id="cancel-dialog-title" className="font-title text-title-lg text-on-surface">
                  {cancelTarget.isRefund
                    ? `確認辦理退款 ${cancelTarget.order.id}`
                    : `確認拒單／取消 ${cancelTarget.order.id}`}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                aria-label="關閉確認視窗"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-text-muted hover:bg-surface-hover hover:text-on-surface"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="font-body text-body-md text-text-secondary">
              影響金額：NT$ {cancelTarget.order.total.toLocaleString()}。請選擇原因並確認，操作後將立即同步至系統紀錄。
            </p>
            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="cancel-reason" className="font-label text-label-md text-on-surface">
                原因說明
              </label>
              <select
                id="cancel-reason"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
              >
                <option>食材臨時售完</option>
                <option>顧客要求取消／退款</option>
                <option>重複下單</option>
                <option>其他營運因素</option>
              </select>
            </div>
            <div className="flex items-center justify-end gap-space-3 pt-space-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="inline-flex items-center justify-center h-10 px-space-4 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-lg hover:bg-surface-hover"
              >
                返回
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelOrRefundOrder(cancelTarget.order.id, cancelReason, cancelTarget.isRefund);
                  setCancelTarget(null);
                }}
                className="inline-flex items-center justify-center h-10 px-space-4 rounded-md bg-danger text-on-danger font-label text-label-lg hover:opacity-90"
              >
                確認執行
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Dialog */}
      {checkoutOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-space-4"
        >
          <div className="bg-surface border border-border rounded-lg p-space-6 max-w-md w-full shadow-lg flex flex-col gap-space-4">
            <header className="flex items-center justify-between pb-space-3 border-b border-border">
              <h2 className="font-title text-title-lg text-on-surface">
                桌邊結帳：{checkoutOrder.target}（{checkoutOrder.id}）
              </h2>
              <button
                type="button"
                onClick={() => setCheckoutOrder(null)}
                className="w-8 h-8 rounded-md flex items-center justify-center text-text-muted hover:bg-surface-hover"
              >
                <X className="w-4 h-4" />
              </button>
            </header>
            <div className="flex flex-col gap-space-2 bg-background p-space-3 rounded-md border border-border">
              {checkoutOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between font-body text-body-md">
                  <span>
                    {item.name} × {item.qty}
                  </span>
                  <span className="tabular-nums">
                    NT$ {(item.unitPrice * item.qty).toLocaleString()}
                  </span>
                </div>
              ))}
              <div className="pt-space-2 border-t border-border flex justify-between font-title text-title-md">
                <span>應收金額</span>
                <span className="text-primary-solid tabular-nums">
                  NT$ {checkoutOrder.total.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="chk-method" className="font-label text-label-md text-on-surface">
                收款方式
              </label>
              <select
                id="chk-method"
                value={checkoutMethod}
                onChange={(e) => setCheckoutMethod(e.target.value)}
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
              >
                <option value="LINE Pay">LINE Pay</option>
                <option value="現金">現金收款</option>
                <option value="信用卡感應">信用卡感應</option>
                <option value="街口支付">街口支付</option>
              </select>
            </div>
            <footer className="flex justify-end gap-space-3">
              <button
                type="button"
                onClick={() => setCheckoutOrder(null)}
                className="h-10 px-space-4 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-lg hover:bg-surface-hover"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  completeOrder(checkoutOrder.id, checkoutMethod);
                  setCheckoutOrder(null);
                }}
                className="h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active"
              >
                確認收款完成
              </button>
            </footer>
          </div>
        </div>
      )}
    </PageLayout>
  );
}

function OrderCard({ order, actions }) {
  return (
    <article className="bg-surface border border-border rounded-lg p-space-4 shadow-sm flex flex-col gap-space-3">
      <header className="flex items-start justify-between gap-space-2">
        <div>
          <div className="flex items-center gap-space-2 flex-wrap">
            <h3 className="font-title text-title-md text-on-surface tabular-nums">{order.id}</h3>
            <span
              className={`px-space-2 py-0.5 rounded-sm font-label text-label-sm ${
                order.type === '外帶'
                  ? 'bg-primary-light text-primary-solid'
                  : 'bg-background text-on-surface'
              }`}
            >
              {order.type} · {order.target}
            </span>
          </div>
          <p className="font-label text-label-sm text-text-muted tabular-nums mt-0.5">
            {order.waitText}
          </p>
        </div>
        {order.paymentStatus === '已付款' ? (
          <span className="inline-flex items-center px-space-2 py-0.5 rounded-full bg-success-bg text-success font-label text-label-sm shrink-0 whitespace-nowrap">
            已付款
          </span>
        ) : (
          <span className="inline-flex items-center px-space-2 py-0.5 rounded-full bg-danger-bg text-danger font-label text-label-sm shrink-0 whitespace-nowrap">
            未付款
          </span>
        )}
      </header>

      <div className="flex flex-col gap-space-1.5 text-body-md">
        {order.items.map((item, idx) => (
          <p key={idx} className="font-body text-body-md text-on-surface">
            {item.name} × {item.qty}
          </p>
        ))}
        {order.note && (
          <p className="font-label text-label-sm text-warning bg-warning-bg px-space-2 py-space-1 rounded-sm">
            {order.note}
          </p>
        )}
      </div>

      <footer className="flex items-center justify-between pt-space-3 border-t border-border gap-space-2">
        <span className="font-title text-title-md text-on-surface tabular-nums whitespace-nowrap">
          NT$ {order.total.toLocaleString()}
        </span>
        {actions}
      </footer>
    </article>
  );
}

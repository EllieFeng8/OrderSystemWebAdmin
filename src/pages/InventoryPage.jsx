import { PageLayout } from '../layouts/PageLayout';
import { TableLayout } from '../layouts/TableLayout';
import { ContentPanel } from '../layouts/ContentPanel';
import { MetricsGrid } from '../layouts/MetricsGrid';
import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Clock,
  Plus,
  Search,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function InventoryPage() {
  const {
    inventory,
    purchaseOrders,
    suppliers,
    inventoryLogs,
    inventoryInitialStatusFilter,
    setInventoryInitialStatusFilter,
    adjustInventory,
    confirmPurchaseOrderArrival,
    createPurchaseOrder,
  } = useStore();

  const [activeTab, setActiveTab] = useState('stock');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Adjust Modal state
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustItemId, setAdjustItemId] = useState('');
  const [adjustType, setAdjustType] = useState('入庫');
  const [adjustQty, setAdjustQty] = useState('1');
  const [adjustNote, setAdjustNote] = useState('');

  // New PO Modal state
  const [poOpen, setPoOpen] = useState(false);
  const [poSupplier, setPoSupplier] = useState(suppliers[0]?.name || '鮮蔬農產行');
  const [poTargetItemId, setPoTargetItemId] = useState(inventory[0]?.id || '');
  const [poQty, setPoQty] = useState('10');
  const [poSummary, setPoSummary] = useState('');
  const [poTotal, setPoTotal] = useState('2400');
  const [poPaidNow, setPoPaidNow] = useState(false);

  useEffect(() => {
    if (inventoryInitialStatusFilter && inventoryInitialStatusFilter !== 'all') {
      setActiveTab('stock');
      setStatusFilter(inventoryInitialStatusFilter);
      setInventoryInitialStatusFilter('all');
    }
  }, [inventoryInitialStatusFilter, setInventoryInitialStatusFilter]);

  const lowStockItems = useMemo(
    () => inventory.filter((i) => i.status === '庫存不足'),
    [inventory]
  );
  const pendingPoCount = useMemo(
    () => purchaseOrders.filter((p) => p.arrivalStatus === '採購途中').length,
    [purchaseOrders]
  );
  const expiryItems = useMemo(
    () => inventory.filter((i) => i.status === '即期提醒'),
    [inventory]
  );

  const filteredInventory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inventory.filter((item) => {
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchQ && matchStatus;
    });
  }, [inventory, searchQuery, statusFilter]);

  const openAdjustModal = (item, type = '入庫') => {
    const target = item || inventory[0];
    if (!target) return;
    setAdjustItemId(target.id);
    setAdjustType(type);
    setAdjustQty(type === '盤點調整' ? String(target.stock) : '1');
    setAdjustNote('');
    setAdjustOpen(true);
  };

  const openNewPoModal = (supplierName) => {
    const chosenSupplier = supplierName || suppliers[0]?.name || '鮮蔬農產行';
    setPoSupplier(chosenSupplier);
    const firstItem = inventory[0];
    setPoTargetItemId(firstItem?.id || '');
    setPoQty('10');
    setPoSummary(firstItem ? `${firstItem.name} 10 ${firstItem.unit}` : '');
    setPoTotal('2800');
    setPoPaidNow(false);
    setPoOpen(true);
  };

  const handleAdjustSubmit = (e) => {
    e.preventDefault();
    const numQty = Number(adjustQty);
    if (!adjustItemId || !Number.isFinite(numQty) || numQty < 0) return;
    adjustInventory({
      itemId: adjustItemId,
      type: adjustType,
      qty: numQty,
      note: adjustNote.trim(),
    });
    setAdjustOpen(false);
  };

  const handlePoSubmit = (e) => {
    e.preventDefault();
    const numTotal = Number(poTotal);
    const numQty = Number(poQty);
    if (!poSummary.trim() || !Number.isFinite(numTotal) || numTotal <= 0) return;
    createPurchaseOrder({
      supplier: poSupplier,
      itemsSummary: poSummary.trim(),
      total: numTotal,
      paidNow: poPaidNow,
      targetItemId: poTargetItemId || undefined,
      addQty: Number.isFinite(numQty) && numQty > 0 ? numQty : undefined,
    });
    setPoOpen(false);
    setActiveTab('po');
  };

  const selectedAdjustItem = inventory.find((i) => i.id === adjustItemId);

  return (
    <PageLayout
      title="庫存採購"
      description="管理原物料安全庫存、入出庫異動、採購進貨與供應商聯絡資訊"
      notice="原型範例資料：原物料庫存與採購單為模擬數據，尚未啟用 BOM 自動扣料模組。"
      status="Asia/Taipei · 2026/12/10"
      actions={
        <div className="flex flex-wrap items-center gap-space-3">
          <button
            type="button"
            onClick={() => openAdjustModal(inventory[0], '入庫')}
            className="inline-flex items-center justify-center gap-space-2 h-10 px-space-4 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-lg hover:bg-surface-hover transition-colors duration-state-change whitespace-nowrap"
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            <span>庫存異動</span>
          </button>

          <button
            type="button"
            onClick={() => openNewPoModal()}
            className="inline-flex items-center justify-center gap-space-2 h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active transition-colors duration-state-change whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>新增採購單</span>
          </button>
        </div>
      }
    >

      {/* Summary KPI Cards */}
      <MetricsGrid aria-label="庫存摘要" columns={3}>
        <article className="bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col justify-between gap-space-2 h-full">
          <header className="flex items-center justify-between gap-space-2">
            <h2 className="font-label text-label-md text-text-secondary">庫存不足項目</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-danger-bg text-danger shrink-0">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-kpi text-kpi-value text-on-surface tabular-nums">
            {lowStockItems.length} 項
          </p>
          <p className="font-label text-label-sm text-danger">
            {lowStockItems.length > 0 ? '低於安全庫存水位，建議補貨' : '目前所有原物料皆充足'}
          </p>
        </article>

        <article className="bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col justify-between gap-space-2 h-full">
          <header className="flex items-center justify-between gap-space-2">
            <h2 className="font-label text-label-md text-text-secondary">待到貨採購單</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-info-bg text-info shrink-0">
              <Truck className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-kpi text-kpi-value text-on-surface tabular-nums">
            {pendingPoCount} 筆
          </p>
          <p className="font-label text-label-sm text-text-muted">
            {pendingPoCount > 0 ? '預計明日上午 09:00 前送達' : '目前無採購途中訂單'}
          </p>
        </article>

        <article className="bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col justify-between gap-space-2 h-full">
          <header className="flex items-center justify-between gap-space-2">
            <h2 className="font-label text-label-md text-text-secondary">即期品項提醒</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-warning-bg text-warning shrink-0">
              <Clock className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-kpi text-kpi-value text-on-surface tabular-nums">
            {expiryItems.length} 項
          </p>
          <p className="font-label text-label-sm text-warning">
            {expiryItems.length > 0
              ? `${expiryItems[0].name}${expiryItems[0].expiryNote || '將於近期到期'}`
              : '無即期品項'}
          </p>
        </article>
      </MetricsGrid>

      {/* Sub-navigation Tabs */}
      <div role="tablist" aria-label="庫存採購分頁" className="flex flex-wrap items-center gap-space-2 border-b border-border">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'stock'}
          onClick={() => setActiveTab('stock')}
          className={`px-space-4 py-space-3 border-b-2 font-label transition-colors duration-state-change whitespace-nowrap ${
            activeTab === 'stock'
              ? 'border-primary-solid text-on-surface text-label-lg'
              : 'border-transparent text-text-secondary hover:text-on-surface text-label-md'
          }`}
        >
          原物料庫存（{inventory.length}）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'po'}
          onClick={() => setActiveTab('po')}
          className={`px-space-4 py-space-3 border-b-2 font-label transition-colors duration-state-change whitespace-nowrap ${
            activeTab === 'po'
              ? 'border-primary-solid text-on-surface text-label-lg'
              : 'border-transparent text-text-secondary hover:text-on-surface text-label-md'
          }`}
        >
          採購單（{purchaseOrders.length}）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'suppliers'}
          onClick={() => setActiveTab('suppliers')}
          className={`px-space-4 py-space-3 border-b-2 font-label transition-colors duration-state-change whitespace-nowrap ${
            activeTab === 'suppliers'
              ? 'border-primary-solid text-on-surface text-label-lg'
              : 'border-transparent text-text-secondary hover:text-on-surface text-label-md'
          }`}
        >
          供應商（{suppliers.length}）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'logs'}
          onClick={() => setActiveTab('logs')}
          className={`px-space-4 py-space-3 border-b-2 font-label transition-colors duration-state-change whitespace-nowrap ${
            activeTab === 'logs'
              ? 'border-primary-solid text-on-surface text-label-lg'
              : 'border-transparent text-text-secondary hover:text-on-surface text-label-md'
          }`}
        >
          庫存異動紀錄
        </button>
      </div>

      {/* Panel 1: 原物料庫存 */}
      {activeTab === 'stock' && (
        <ContentPanel role="tabpanel">
          <div className="bg-surface border border-border rounded-lg p-space-4 flex flex-wrap items-center gap-space-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search
                className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="搜尋物料名稱"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜尋原物料名稱..."
                className="w-full h-10 pl-9 pr-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md placeholder:text-text-muted focus:border-focus focus:ring-focus"
              />
            </div>
            <select
              aria-label="篩選庫存狀態"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
            >
              <option value="all">全部狀態</option>
              <option value="庫存不足">庫存不足</option>
              <option value="即期提醒">即期提醒</option>
              <option value="正常">正常</option>
            </select>
          </div>

          <TableLayout>
            <table className="w-full border-collapse text-left min-w-[860px]">
              <thead>
                <tr className="border-b border-border bg-background/60">
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    物料名稱
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    分類
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right">
                    現存量
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right">
                    安全庫存
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    最後更新
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-28">
                    狀態
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right w-44">
                    快速操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-space-8 text-center font-body text-body-md text-text-muted">
                      沒有符合篩選條件的原物料項目
                    </td>
                  </tr>
                ) : (
                  filteredInventory.map((item) => {
                    const isLow = item.status === '庫存不足';
                    const isExpiring = item.status === '即期提醒';
                    return (
                      <tr key={item.id} className="hover:bg-surface-hover transition-colors duration-state-change">
                        <td className="py-space-3 px-space-4 font-body text-body-md text-on-surface">
                          {item.name}
                        </td>
                        <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary">
                          {item.category}
                        </td>
                        <td
                          className={`py-space-3 px-space-4 font-body text-body-md text-right tabular-nums whitespace-nowrap ${
                            isLow ? 'text-danger font-medium' : 'text-on-surface'
                          }`}
                        >
                          {item.stock.toLocaleString()} {item.unit}
                        </td>
                        <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary text-right tabular-nums whitespace-nowrap">
                          {item.safetyStock.toLocaleString()} {item.unit}
                        </td>
                        <td className="py-space-3 px-space-4 font-body text-body-md text-text-muted tabular-nums whitespace-nowrap">
                          {item.updatedAt}
                        </td>
                        <td className="py-space-3 px-space-4 whitespace-nowrap">
                          {isLow ? (
                            <span className="inline-flex items-center px-space-2 py-space-1 rounded-full bg-danger-bg text-danger font-label text-label-sm">
                              庫存不足
                            </span>
                          ) : isExpiring ? (
                            <span className="inline-flex items-center px-space-2 py-space-1 rounded-full bg-warning-bg text-warning font-label text-label-sm">
                              即期提醒
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-space-2 py-space-1 rounded-full bg-success-bg text-success font-label text-label-sm">
                              正常
                            </span>
                          )}
                        </td>
                        <td className="py-space-3 px-space-4 text-right whitespace-nowrap">
                          <div className="inline-flex gap-space-2">
                            {isLow ? (
                              <button
                                type="button"
                                onClick={() => openAdjustModal(item, '入庫')}
                                className="h-8 px-space-3 rounded-md bg-primary-solid text-on-primary-solid hover:bg-primary-active font-label text-label-sm whitespace-nowrap"
                              >
                                入庫
                              </button>
                            ) : isExpiring ? (
                              <button
                                type="button"
                                onClick={() => openAdjustModal(item, '報廢')}
                                className="h-8 px-space-3 rounded-md border border-danger/40 bg-surface text-danger hover:bg-danger-bg font-label text-label-sm whitespace-nowrap"
                              >
                                報廢
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => openAdjustModal(item, '出庫')}
                                className="h-8 px-space-3 rounded-md border border-border bg-surface hover:bg-surface-hover font-label text-label-sm whitespace-nowrap"
                              >
                                出庫
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openAdjustModal(item, '盤點調整')}
                              className="h-8 px-space-3 rounded-md border border-border bg-surface hover:bg-surface-hover font-label text-label-sm whitespace-nowrap"
                            >
                              盤點
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </TableLayout>
        </ContentPanel>
      )}

      {/* Panel 2: 採購單 */}
      {activeTab === 'po' && (
        <ContentPanel role="tabpanel">
          <TableLayout>
            <table className="w-full border-collapse text-left min-w-[840px]">
              <thead>
                <tr className="border-b border-border bg-background/60">
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    採購單號
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    供應商
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    品項與數量
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right">
                    採購總額
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-28">
                    到貨狀態
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-28">
                    付款狀態
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right w-36">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {purchaseOrders.map((po) => {
                  const arrived = po.arrivalStatus === '已入庫';
                  return (
                    <tr key={po.id} className="hover:bg-surface-hover transition-colors duration-state-change">
                      <td
                        className={`py-space-3 px-space-4 font-body text-body-md tabular-nums whitespace-nowrap ${
                          arrived ? 'text-text-secondary' : 'text-on-surface'
                        }`}
                      >
                        {po.id}
                      </td>
                      <td
                        className={`py-space-3 px-space-4 font-body text-body-md ${
                          arrived ? 'text-text-secondary' : 'text-on-surface'
                        }`}
                      >
                        {po.supplier}
                      </td>
                      <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary">
                        {po.itemsSummary}
                      </td>
                      <td
                        className={`py-space-3 px-space-4 font-body text-body-md text-right tabular-nums whitespace-nowrap ${
                          arrived ? 'text-text-secondary' : 'text-on-surface'
                        }`}
                      >
                        NT$ {po.total.toLocaleString()}
                      </td>
                      <td className="py-space-3 px-space-4 whitespace-nowrap">
                        {arrived ? (
                          <span className="inline-flex items-center px-space-2 py-space-1 rounded-full bg-success-bg text-success font-label text-label-sm">
                            已入庫
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-space-2 py-space-1 rounded-full bg-info-bg text-info font-label text-label-sm">
                            採購途中
                          </span>
                        )}
                      </td>
                      <td className="py-space-3 px-space-4 whitespace-nowrap">
                        {po.paymentStatus === '已付款' ? (
                          <span className="inline-flex items-center px-space-2 py-space-1 rounded-full bg-success-bg text-success font-label text-label-sm">
                            已付款
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-space-2 py-space-1 rounded-full bg-warning-bg text-warning font-label text-label-sm">
                            未付款
                          </span>
                        )}
                      </td>
                      <td className="py-space-3 px-space-4 text-right whitespace-nowrap">
                        {arrived ? (
                          <span className="font-label text-label-sm text-text-muted">已結案</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => confirmPurchaseOrderArrival(po.id)}
                            className="h-8 px-space-3 rounded-md bg-primary-solid text-on-primary-solid hover:bg-primary-active font-label text-label-sm whitespace-nowrap"
                          >
                            確認入庫
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableLayout>
        </ContentPanel>
      )}

      {/* Panel 3: 供應商 */}
      {activeTab === 'suppliers' && (
        <ContentPanel role="tabpanel">
          <TableLayout>
            <table className="w-full border-collapse text-left min-w-[700px]">
              <thead>
                <tr className="border-b border-border bg-background/60">
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    供應商名稱
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    聯絡人
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    電話
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    主要供應品項
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right w-36">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {suppliers.map((sup) => (
                  <tr key={sup.id} className="hover:bg-surface-hover transition-colors duration-state-change">
                    <td className="py-space-3 px-space-4 font-body text-body-md text-on-surface">
                      {sup.name}
                    </td>
                    <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary">
                      {sup.contact}
                    </td>
                    <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary tabular-nums whitespace-nowrap">
                      {sup.phone}
                    </td>
                    <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary">
                      {sup.supplyItems}
                    </td>
                    <td className="py-space-3 px-space-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openNewPoModal(sup.name)}
                        className="h-8 px-space-3 rounded-md border border-border bg-surface hover:bg-surface-hover font-label text-label-sm whitespace-nowrap"
                      >
                        建立採購
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableLayout>
        </ContentPanel>
      )}

      {/* Panel 4: 庫存異動紀錄 */}
      {activeTab === 'logs' && (
        <ContentPanel role="tabpanel">
          <TableLayout>
            <table className="w-full border-collapse text-left min-w-[720px]">
              <thead>
                <tr className="border-b border-border bg-background/60">
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    異動時間
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    物料名稱
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    異動類型
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right">
                    異動數量
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    備註
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {inventoryLogs.map((log) => {
                  const badgeClass =
                    log.type === '採購入庫' || log.type === '入庫'
                      ? 'bg-success-bg text-success'
                      : log.type === '報廢'
                      ? 'bg-danger-bg text-danger'
                      : log.type === '出庫'
                      ? 'bg-warning-bg text-warning'
                      : 'bg-info-bg text-info';
                  return (
                    <tr key={log.id} className="hover:bg-surface-hover transition-colors duration-state-change">
                      <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary tabular-nums whitespace-nowrap">
                        {log.time}
                      </td>
                      <td className="py-space-3 px-space-4 font-body text-body-md text-on-surface">
                        {log.itemName}
                      </td>
                      <td className="py-space-3 px-space-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-space-2 py-space-1 rounded-full font-label text-label-sm ${badgeClass}`}>
                          {log.type}
                        </span>
                      </td>
                      <td className="py-space-3 px-space-4 font-body text-body-md text-on-surface text-right tabular-nums whitespace-nowrap">
                        {log.deltaText}
                      </td>
                      <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary">
                        {log.note}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableLayout>
        </ContentPanel>
      )}

      {/* Inventory Adjustment Modal */}
      {adjustOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="adjust-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-space-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAdjustOpen(false);
          }}
        >
          <div className="bg-surface border border-border rounded-lg p-space-6 max-w-md w-full shadow-lg flex flex-col gap-space-4">
            <header className="flex items-center justify-between gap-space-3 pb-space-3 border-b border-border">
              <h2 id="adjust-modal-title" className="font-title text-title-lg text-on-surface">
                庫存異動
              </h2>
              <button
                type="button"
                onClick={() => setAdjustOpen(false)}
                aria-label="關閉視窗"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-text-muted hover:bg-surface-hover"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <form className="flex flex-col gap-space-4" onSubmit={handleAdjustSubmit}>
              <div className="flex flex-col gap-space-1.5">
                <label htmlFor="adj-item" className="font-label text-label-md text-on-surface">
                  原物料名稱
                </label>
                <select
                  id="adj-item"
                  value={adjustItemId}
                  onChange={(e) => setAdjustItemId(e.target.value)}
                  className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                >
                  {inventory.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name}（現存 {i.stock} {i.unit}）
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-space-4">
                <div className="flex flex-col gap-space-1.5">
                  <label htmlFor="adj-type" className="font-label text-label-md text-on-surface">
                    異動類型
                  </label>
                  <select
                    id="adj-type"
                    value={adjustType}
                    onChange={(e) => setAdjustType(e.target.value)}
                    className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                  >
                    <option value="入庫">入庫</option>
                    <option value="出庫">出庫</option>
                    <option value="盤點調整">盤點調整</option>
                    <option value="報廢">報廢</option>
                  </select>
                </div>

                <div className="flex flex-col gap-space-1.5">
                  <label htmlFor="adj-qty" className="font-label text-label-md text-on-surface">
                    {adjustType === '盤點調整' ? '盤點後數量' : '異動數量'}（
                    {selectedAdjustItem?.unit || '單位'}） <span className="text-danger">*</span>
                  </label>
                  <input
                    id="adj-qty"
                    type="number"
                    min={adjustType === '盤點調整' ? 0 : 1}
                    required
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(e.target.value)}
                    className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-space-1.5">
                <label htmlFor="adj-note" className="font-label text-label-md text-on-surface">
                  異動原因備註
                </label>
                <input
                  id="adj-note"
                  type="text"
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  placeholder="例如：每日備料領用、即期報廢"
                  className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                />
              </div>

              <footer className="flex items-center justify-end gap-space-3 pt-space-2">
                <button
                  type="button"
                  onClick={() => setAdjustOpen(false)}
                  className="h-10 px-space-4 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-lg hover:bg-surface-hover"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active"
                >
                  確認異動
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* New Purchase Order Modal */}
      {poOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="po-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-space-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPoOpen(false);
          }}
        >
          <div className="bg-surface border border-border rounded-lg p-space-6 max-w-md w-full shadow-lg flex flex-col gap-space-4">
            <header className="flex items-center justify-between gap-space-3 pb-space-3 border-b border-border">
              <h2 id="po-modal-title" className="font-title text-title-lg text-on-surface">
                新增採購單
              </h2>
              <button
                type="button"
                onClick={() => setPoOpen(false)}
                aria-label="關閉視窗"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-text-muted hover:bg-surface-hover"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <form className="flex flex-col gap-space-4" onSubmit={handlePoSubmit}>
              <div className="flex flex-col gap-space-1.5">
                <label htmlFor="po-supplier" className="font-label text-label-md text-on-surface">
                  供應商 <span className="text-danger">*</span>
                </label>
                <select
                  id="po-supplier"
                  value={poSupplier}
                  onChange={(e) => setPoSupplier(e.target.value)}
                  className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-space-4">
                <div className="flex flex-col gap-space-1.5">
                  <label htmlFor="po-target-item" className="font-label text-label-md text-on-surface">
                    入庫對應物料
                  </label>
                  <select
                    id="po-target-item"
                    value={poTargetItemId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setPoTargetItemId(nextId);
                      const found = inventory.find((i) => i.id === nextId);
                      if (found) {
                        setPoSummary(`${found.name} ${poQty || '10'} ${found.unit}`);
                      }
                    }}
                    className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                  >
                    {inventory.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-space-1.5">
                  <label htmlFor="po-qty" className="font-label text-label-md text-on-surface">
                    預計入庫量
                  </label>
                  <input
                    id="po-qty"
                    type="number"
                    min="1"
                    value={poQty}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPoQty(val);
                      const found = inventory.find((i) => i.id === poTargetItemId);
                      if (found && val) {
                        setPoSummary(`${found.name} ${val} ${found.unit}`);
                      }
                    }}
                    className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-space-1.5">
                <label htmlFor="po-summary" className="font-label text-label-md text-on-surface">
                  品項與數量摘要 <span className="text-danger">*</span>
                </label>
                <input
                  id="po-summary"
                  type="text"
                  required
                  value={poSummary}
                  onChange={(e) => setPoSummary(e.target.value)}
                  placeholder="例如：紫甘藍絲 2000 g、綜合生菜 3 kg"
                  className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                />
              </div>

              <div className="flex flex-col gap-space-1.5">
                <label htmlFor="po-total" className="font-label text-label-md text-on-surface">
                  採購總額（NT$） <span className="text-danger">*</span>
                </label>
                <input
                  id="po-total"
                  type="number"
                  min="1"
                  required
                  value={poTotal}
                  onChange={(e) => setPoTotal(e.target.value)}
                  className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
                />
              </div>

              <label className="inline-flex items-center gap-space-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={poPaidNow}
                  onChange={(e) => setPoPaidNow(e.target.checked)}
                  className="w-4 h-4 rounded border-control-border text-primary-solid focus:ring-focus"
                />
                <span className="font-label text-label-md text-on-surface">
                  已先行付款（同步寫入財務採購付款紀錄）
                </span>
              </label>

              <footer className="flex items-center justify-end gap-space-3 pt-space-2">
                <button
                  type="button"
                  onClick={() => setPoOpen(false)}
                  className="h-10 px-space-4 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-lg hover:bg-surface-hover"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active"
                >
                  建立採購單
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </PageLayout>
  );
}

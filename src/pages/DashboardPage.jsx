import { ORDERS_ENABLED, RESERVATIONS_ENABLED } from '../constants/features';
import { PageLayout } from '../layouts/PageLayout';
import { TableLayout } from '../layouts/TableLayout';
import { MetricsGrid } from '../layouts/MetricsGrid';
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  CalendarCheck,
  ChevronRight,
  Clock,
  Flame,
  PackageX,
  Plus,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

// 尚無銷量時，僅在總覽使用示範數字；名稱與價格沿用目前菜單。
const DEMO_TOP_SELLING_COUNTS = {
  'poke-chicken-leg': 48,
  'poke-custom-poke': 36,
  'poke-steak': 29,
  'poke-chicken-breast': 23,
  'poke-seafood': 18,
};

const CHART_SERIES = {
  today: {
    labels: ['11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
    values: [2480, 6580, 5520, 2190, 1710, 3140, 5810, 7240],
    max: 8000,
    yTicks: [0, 2000, 4000, 6000, 8000],
    peakIndices: [1, 7],
  },
  yesterday: {
    labels: ['11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
    values: [2100, 5840, 4920, 1980, 1450, 2760, 5120, 6420],
    max: 8000,
    yTicks: [0, 2000, 4000, 6000, 8000],
    peakIndices: [1, 7],
  },
  week: {
    labels: ['週一', '週二', '週三', '週四', '週五', '週六', '週日', '累計均'],
    values: [0, 22400, 24180, 25310, 28450, 24800, 21680, 24470],
    max: 32000,
    yTicks: [0, 8000, 16000, 24000, 32000],
    peakIndices: [4],
  },
};

export function DashboardPage() {
  const {
    orders,
    menuItems,
    reservations,
    pendingOrdersCount,
    lowStockCount,
    soldOutMenuCount,
    upcomingReservationsCount,
    readyTakeoutCount,
    acceptOrder,
    setCurrentPage,
    setManualOrderModalOpen,
    setReservationInitialFilter,
    setMenuInitialStatusFilter,
    setInventoryInitialStatusFilter,
    setOrdersInitialTypeFilter,
    showToast,
  } = useStore();

  const [range, setRange] = useState('today');
  const [recentlyAcceptedIds, setRecentlyAcceptedIds] = useState([]);

  const extraCompletedRevenue = useMemo(() => {
    const baselineIds = new Set(['#034', '#035']);
    return orders
      .filter((o) => o.status === 'completed' && !o.refunded && !baselineIds.has(o.id))
      .reduce((s, o) => s + o.total, 0);
  }, [orders]);

  const extraOrdersCount = Math.max(0, orders.filter((o) => o.status !== 'cancelled').length - 9);

  const kpiData = useMemo(() => {
    const todayRev = 28450 + extraCompletedRevenue;
    const todayOrders = 42 + extraOrdersCount;
    const todayAov = Math.round(todayRev / todayOrders);
    const checkedInCount = reservations.filter((r) => r.status === '已報到').length + 8;
    const waitingResCount = Math.max(
      0,
      reservations.filter((r) => r.status !== '已報到' && r.status !== '未到店' && r.status !== '已取消').length + 3
    );

    return {
      today: {
        revLabel: '今日實收營業額',
        revVal: `NT$ ${todayRev.toLocaleString()}`,
        revSub: '已扣除退款 · 較昨日 +12.4%',
        ordLabel: '有效訂單數',
        ordVal: `${todayOrders} 筆`,
        ordSub: `內用 ${28 + orders.filter((o) => o.type === '內用' && parseInt(o.id.replace('#', ''), 10) > 42).length} 筆 · 外帶 ${
          14 + orders.filter((o) => o.type === '外帶' && parseInt(o.id.replace('#', ''), 10) > 42).length
        } 筆`,
        aovLabel: '平均客單價',
        aovVal: `NT$ ${todayAov.toLocaleString()}`,
        aovSub: '實收營業額 ÷ 有效訂單數',
        resLabel: '今日訂位數',
        resVal: `${reservations.length + 11} 組`,
        resSub: `已報到 ${checkedInCount} 組 · 待到店 ${waitingResCount} 組`,
        chartSub: '單位：NT$ · 今日各時段實收金額（11:00–19:00）',
      },
      yesterday: {
        revLabel: '昨日實收營業額',
        revVal: 'NT$ 25,310',
        revSub: '已扣除退款 NT$ 420',
        ordLabel: '昨日有效訂單數',
        ordVal: '38 筆',
        ordSub: '內用 25 筆 · 外帶 13 筆',
        aovLabel: '昨日平均客單價',
        aovVal: 'NT$ 666',
        aovSub: '實收營業額 ÷ 有效訂單數',
        resLabel: '昨日訂位數',
        resVal: '14 組',
        resSub: '已報到 13 組 · 未到店 1 組',
        chartSub: '單位：NT$ · 昨日各時段實收金額（11:00–21:00）',
      },
      week: {
        revLabel: '本週實收營業額',
        revVal: 'NT$ 146,820',
        revSub: '2026/12/07–12/10 累計',
        ordLabel: '本週有效訂單數',
        ordVal: '215 筆',
        ordSub: '內用 142 筆 · 外帶 73 筆',
        aovLabel: '本週平均客單價',
        aovVal: 'NT$ 683',
        aovSub: '實收營業額 ÷ 有效訂單數',
        resLabel: '本週訂位數',
        resVal: '68 組',
        resSub: '已報到 54 組 · 待到店 14 組',
        chartSub: '單位：NT$ · 本週累計各時段營業額分布',
      },
    }[range];
  }, [range, extraCompletedRevenue, extraOrdersCount, orders, reservations]);

  const showDemoTopSelling = !menuItems.some((item) => item.soldCountToday > 0);

  const topSellingItems = useMemo(() => {
    const source = showDemoTopSelling
      ? menuItems.map((item) => ({
          ...item,
          soldCountToday: DEMO_TOP_SELLING_COUNTS[item.id] ?? 0,
        }))
      : menuItems.map((item) => ({ ...item, soldCountToday: item.soldCountToday ?? 0 }));
    return [...source].sort((a, b) => b.soldCountToday - a.soldCountToday);
  }, [menuItems, showDemoTopSelling]);

  const pendingTableOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.status === 'pending' || recentlyAcceptedIds.includes(o.id)
      ),
    [orders, recentlyAcceptedIds]
  );

  const handleAcceptFromDashboard = (orderId) => {
    setRecentlyAcceptedIds((prev) => (prev.includes(orderId) ? prev : [...prev, orderId]));
    acceptOrder(orderId);
  };

  const chart = CHART_SERIES[range];

  return (
    <PageLayout
      title="營運總覽"
      description="掌握今日營業現況、即時營運待辦與熱銷餐點表現"
      notice="原型範例資料：畫面數值為台灣單店餐飲營運模擬數據，尚未串接正式後端 API。"
      status="Asia/Taipei · 2026/12/10 18:28"
      actions={
        <div className="flex flex-wrap items-center gap-space-3">
          {/* Date Filter */}
          <div
            role="group"
            aria-label="統計日期區間"
            className="inline-flex items-center bg-surface border border-border rounded-md p-space-1"
          >
            {[
              { key: 'today', label: '今日' },
              { key: 'yesterday', label: '昨日' },
              { key: 'week', label: '本週' },
            ].map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => setRange(btn.key)}
                className={`px-space-3 py-1.5 rounded-sm font-label text-label-md transition-colors duration-state-change whitespace-nowrap ${
                  range === btn.key
                    ? 'bg-primary-light text-primary-solid'
                    : 'text-text-secondary hover:text-on-surface'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Primary Action */}
          {ORDERS_ENABLED && (
          <button
            type="button"
            onClick={() => setManualOrderModalOpen(true)}
            className="inline-flex items-center justify-center gap-space-2 h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>新增手動訂單</span>
          </button>
          )}
        </div>
      }
    >

      {/* 核心營運指標 */}
      <MetricsGrid columns={RESERVATIONS_ENABLED ? 4 : 3} aria-label="核心營運指標">
        <article className="bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col justify-between gap-space-2 h-full">
          <header className="flex items-center justify-between gap-space-2">
            <h2 className="font-label text-label-md text-text-secondary">{kpiData.revLabel}</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-primary-light text-primary-solid shrink-0">
              <Banknote className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-kpi text-kpi-value text-primary-solid tabular-nums">
            {kpiData.revVal}
          </p>
          <p className="font-label text-label-sm text-text-muted">{kpiData.revSub}</p>
        </article>

        <article className="bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col justify-between gap-space-2 h-full">
          <header className="flex items-center justify-between gap-space-2">
            <h2 className="font-label text-label-md text-text-secondary">{kpiData.ordLabel}</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-primary-light text-primary-solid shrink-0">
              <Receipt className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-kpi text-kpi-value text-on-surface tabular-nums">{kpiData.ordVal}</p>
          <p className="font-label text-label-sm text-text-muted">{kpiData.ordSub}</p>
        </article>

        <article className="bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col justify-between gap-space-2 h-full">
          <header className="flex items-center justify-between gap-space-2">
            <h2 className="font-label text-label-md text-text-secondary">{kpiData.aovLabel}</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-primary-light text-primary-solid shrink-0">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-kpi text-kpi-value text-on-surface tabular-nums">{kpiData.aovVal}</p>
          <p className="font-label text-label-sm text-text-muted">{kpiData.aovSub}</p>
        </article>

        {RESERVATIONS_ENABLED && (
        <article className="bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col justify-between gap-space-2 h-full">
          <header className="flex items-center justify-between gap-space-2">
            <h2 className="font-label text-label-md text-text-secondary">{kpiData.resLabel}</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-primary-light text-primary-solid shrink-0">
              <CalendarCheck className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-kpi text-kpi-value text-on-surface tabular-nums">{kpiData.resVal}</p>
          <p className="font-label text-label-sm text-text-muted">{kpiData.resSub}</p>
        </article>
        )}
      </MetricsGrid>

      {/* Row 2: 即時營運待辦 */}
      <section aria-label="即時待處理事項" className="flex flex-col gap-space-3">
        <div className="flex flex-wrap items-baseline justify-between gap-space-2">
          <h2 className="font-title text-title-lg text-on-surface">即時營運待辦</h2>
          <span className="font-label text-label-sm text-text-muted">
            即時狀態 · 不受上方統計日期篩選影響
          </span>
        </div>

        <div className={`grid grid-cols-1 sm:grid-cols-2 ${ORDERS_ENABLED ? (RESERVATIONS_ENABLED ? 'lg:grid-cols-5' : 'lg:grid-cols-4') : (RESERVATIONS_ENABLED ? 'lg:grid-cols-3' : '')} gap-space-3`}>
          {/* 待接單 */}
          {ORDERS_ENABLED && (
          <a
            href="#pending-orders-section"
            className="bg-surface border border-border rounded-lg p-space-4 hover:bg-surface-hover hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus transition-colors duration-state-change flex items-center justify-between gap-space-3"
          >
            <div className="flex items-center gap-space-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-warning-bg text-warning shrink-0">
                <Clock className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-label text-label-md text-text-secondary">待接單</h3>
                <p className="font-title text-title-lg text-warning tabular-nums">
                  {pendingOrdersCount} 筆
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
          </a>
          )}

          {/* 即將到店 */}
          {RESERVATIONS_ENABLED && (
<button
            type="button"
            onClick={() => {
              setReservationInitialFilter('即將到店');
              setCurrentPage('reservations');
              showToast(`篩選條件：今日即將到店訂位（${upcomingReservationsCount} 組）`);
            }}
            className="text-left bg-surface border border-border rounded-lg p-space-4 hover:bg-surface-hover hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus transition-colors duration-state-change flex items-center justify-between gap-space-3"
          >
            <div className="flex items-center gap-space-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-info-bg text-info shrink-0">
                <Users className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-label text-label-md text-text-secondary">即將到店</h3>
                <p className="font-title text-title-lg text-on-surface tabular-nums">
                  {upcomingReservationsCount} 組
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
          </button>
          )}

          {/* 待取餐 */}
          {ORDERS_ENABLED && (
          <button
            type="button"
            onClick={() => {
              setOrdersInitialTypeFilter('外帶');
              setCurrentPage('orders');
              showToast(`篩選條件：外帶待取餐訂單（${readyTakeoutCount} 筆）`);
            }}
            className="text-left bg-surface border border-border rounded-lg p-space-4 hover:bg-surface-hover hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus transition-colors duration-state-change flex items-center justify-between gap-space-3"
          >
            <div className="flex items-center gap-space-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-primary-light text-primary-solid shrink-0">
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-label text-label-md text-text-secondary">待取餐</h3>
                <p className="font-title text-title-lg text-on-surface tabular-nums">
                  {readyTakeoutCount} 筆
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
          </button>
          )}

          {/* 庫存不足 */}
          <button
            type="button"
            onClick={() => {
              setInventoryInitialStatusFilter('庫存不足');
              setCurrentPage('inventory');
              showToast(`篩選條件：低於安全庫存原物料（${lowStockCount} 項）`);
            }}
            className="text-left bg-surface border border-border rounded-lg p-space-4 hover:bg-surface-hover hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus transition-colors duration-state-change flex items-center justify-between gap-space-3"
          >
            <div className="flex items-center gap-space-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-danger-bg text-danger shrink-0">
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-label text-label-md text-text-secondary">庫存不足</h3>
                <p className="font-title text-title-lg text-on-surface tabular-nums">
                  {lowStockCount} 項
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
          </button>

          {/* 售完商品 */}
          <button
            type="button"
            onClick={() => {
              setMenuInitialStatusFilter('已售完');
              setCurrentPage('menu');
              showToast(`篩選條件：已售完商品（${soldOutMenuCount} 項）`);
            }}
            className="text-left bg-surface border border-border rounded-lg p-space-4 hover:bg-surface-hover hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus transition-colors duration-state-change flex items-center justify-between gap-space-3"
          >
            <div className="flex items-center gap-space-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-disabled-bg text-text-secondary shrink-0">
                <PackageX className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-label text-label-md text-text-secondary">售完商品</h3>
                <p className="font-title text-title-lg text-on-surface tabular-nums">
                  {soldOutMenuCount} 項
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Row 3: Charts */}
      <section
        aria-label="營運趨勢與排行"
        className="grid grid-cols-1 lg:grid-cols-12 gap-space-6 items-start"
      >
        {/* Revenue Trend Chart (7 cols) */}
        <article className="min-w-0 lg:col-span-7 lg:h-96 bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col gap-space-4">
          <header className="flex flex-wrap items-center justify-between gap-space-2">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">營業額趨勢</h2>
              <p className="font-label text-label-sm text-text-muted">{kpiData.chartSub}</p>
            </div>
            <div className="flex items-center gap-space-3">
              <span className="inline-flex items-center gap-space-1.5 font-label text-label-sm text-text-secondary">
                <span
                  className="w-2.5 h-2.5 rounded-sm bg-primary inline-block"
                  aria-hidden="true"
                />
                <span>實收營業額</span>
              </span>
            </div>
          </header>

          <div className="flex-1 flex flex-col justify-end pt-space-2">
            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 600 220"
                className="w-full min-w-[440px] h-52"
                role="img"
                aria-label="各時段實收營業額長條圖"
              >
                {chart.yTicks.map((tick, idx) => {
                  const y = 180 - idx * 42;
                  return (
                    <g key={tick}>
                      <line
                        x1="56"
                        y1={y}
                        x2="584"
                        y2={y}
                        stroke="#DEE5D6"
                        strokeWidth="1"
                        strokeDasharray={idx === 0 ? undefined : '3 3'}
                      />
                      <text x="48" y={y + 4} textAnchor="end" fill="#566157" fontSize="11">
                        {tick.toLocaleString()}
                      </text>
                    </g>
                  );
                })}

                {chart.values.map((val, idx) => {
                  const x = 76 + idx * 66;
                  const height = Math.round((val / chart.max) * 168);
                  const y = 180 - height;
                  const isPeak = chart.peakIndices.includes(idx);
                  return (
                    <g key={chart.labels[idx]}>
                      <rect
                        x={x}
                        y={y}
                        width="32"
                        height={Math.max(2, height)}
                        rx="4"
                        fill={isPeak ? '#3E6634' : '#5C8D4C'}
                      />
                      {isPeak && (
                        <text
                          x={x + 16}
                          y={y - 6}
                          textAnchor="middle"
                          fill="#29352B"
                          fontSize="11"
                          fontWeight="600"
                        >
                          {val.toLocaleString()}
                        </text>
                      )}
                      <text x={x + 16} y="200" textAnchor="middle" fill="#647065" fontSize="11">
                        {chart.labels[idx]}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </article>

        {/* 全品項銷售排行 */}
        <article className="min-w-0 min-h-0 lg:col-span-5 lg:h-96 bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col gap-space-4">
          <header className="shrink-0 flex flex-wrap items-center justify-between gap-space-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-space-2">
                <h2 className="font-title text-title-lg text-on-surface">熱銷商品排行</h2>
                <span className="rounded-full bg-primary-light px-space-2 py-space-1 font-label text-label-sm text-primary-solid tabular-nums">
                  共 {topSellingItems.length} 項
                </span>
              </div>
              <p className="font-label text-label-sm text-text-muted">
                {showDemoTopSelling ? '示範資料 · 依銷售份數排序' : '依今日銷售份數排序'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMenuInitialStatusFilter('all');
                setCurrentPage('menu');
              }}
              className="font-label text-label-md text-primary-solid hover:underline whitespace-nowrap"
            >
              查看菜單
            </button>
          </header>

          <div aria-hidden="true" className="shrink-0 grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-space-2 border-b border-border pb-space-2 font-label text-label-sm text-text-secondary">
            <span>名次</span>
            <span>商品名稱</span>
            <span className="text-right">銷量／銷售金額</span>
          </div>
          {topSellingItems.length === 0 ? (
            <p className="py-space-6 text-center font-body text-body-md text-text-muted">目前尚無商品，新增菜單商品後即可查看排行。</p>
          ) : (
          <ol
            aria-label="全部商品依今日銷量由高至低排列，可捲動查看"
            tabIndex={0}
            className="min-h-0 max-h-72 lg:max-h-none lg:flex-1 overflow-y-auto overscroll-contain pr-space-2 divide-y divide-border rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            {topSellingItems.map((item, index) => (
              <li key={item.id} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-space-2 py-space-3 first:pt-0 last:pb-0">
                  <span aria-label={`第 ${index + 1} 名`} className={`inline-flex h-8 w-8 items-center justify-center rounded-md font-label text-label-md tabular-nums ${index < 3 ? 'bg-primary-light text-primary-solid font-semibold' : 'text-text-secondary'}`}>
                    {index + 1}
                  </span>
                  <span className="min-w-0 break-words font-body text-body-md text-on-surface font-medium">
                    {item.name}
                  </span>
                  <div className="text-right tabular-nums whitespace-nowrap">
                    <p className="font-label text-label-md text-on-surface">{item.soldCountToday.toLocaleString('zh-TW')} 份</p>
                    <p className="font-label text-label-sm text-text-secondary">NT$ {(item.soldCountToday * item.price).toLocaleString('zh-TW')}</p>
                  </div>
              </li>
            ))}
          </ol>
          )}
          <p className="shrink-0 border-t border-border pt-space-3 font-label text-label-sm text-text-muted">包含尚未售出的商品 · 銷量相同時依菜單順序排列</p>
        </article>
      </section>

      {/* Row 4: 即時待接單摘要表 */}
      {ORDERS_ENABLED && (
      <section id="pending-orders-section" aria-label="即時待接單" className="flex flex-col gap-space-3">
        <div className="flex flex-wrap items-center justify-between gap-space-2">
          <div>
            <h2 className="font-title text-title-lg text-on-surface">即時待接單</h2>
            <p className="font-label text-label-sm text-text-muted">
              新訂單進單後請於 5 分鐘內確認接單，避免客戶久候
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOrdersInitialTypeFilter('all');
              setCurrentPage('orders');
            }}
            className="font-label text-label-md text-primary-solid hover:underline whitespace-nowrap"
          >
            前往訂單管理
          </button>
        </div>

        <TableLayout>
          <table className="w-full border-collapse text-left min-w-[720px]">
            <thead>
              <tr className="border-b border-border bg-background/60">
                <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                  訂單編號
                </th>
                <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                  用餐方式／桌號
                </th>
                <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                  餐點摘要
                </th>
                <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                  下單時間
                </th>
                <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-28">
                  狀態
                </th>
                <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right">
                  金額
                </th>
                <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right w-28">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pendingTableOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-space-8 text-center font-body text-body-md text-text-muted">
                    目前所有即時進單皆已確認接單
                  </td>
                </tr>
              ) : (
                pendingTableOrders.map((order) => {
                  const isAccepted = order.status !== 'pending';
                  const itemsSummary = order.items.map((i) => `${i.name} × ${i.qty}`).join('、');
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-surface-hover transition-colors duration-state-change"
                    >
                      <td className="py-space-3 px-space-4 font-body text-body-md text-on-surface tabular-nums">
                        {order.id}
                      </td>
                      <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary">
                        {order.type === '外帶' ? `外帶自取 · ${order.target}` : `內用 · ${order.target}`}
                      </td>
                      <td className="py-space-3 px-space-4 font-body text-body-md text-on-surface">
                        {itemsSummary}
                      </td>
                      <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary tabular-nums">
                        {order.orderTime}（{order.waitText.split('·')[1]?.trim() || '待處理'}）
                      </td>
                      <td className="py-space-3 px-space-4 w-28">
                        {isAccepted ? (
                          <span
                            role="status"
                            className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-info-bg text-info font-label text-label-sm font-medium whitespace-nowrap"
                          >
                            <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>製作中</span>
                          </span>
                        ) : (
                          <span
                            role="status"
                            className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-warning-bg text-warning font-label text-label-sm whitespace-nowrap"
                          >
                            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>待接單</span>
                          </span>
                        )}
                      </td>
                      <td className="py-space-3 px-space-4 font-body text-body-md text-on-surface text-right tabular-nums whitespace-nowrap">
                        NT$ {order.total.toLocaleString()}
                      </td>
                      <td className="py-space-3 px-space-4 text-right whitespace-nowrap">
                        {isAccepted ? (
                          <span className="font-label text-label-sm text-text-muted">已送至廚房</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleAcceptFromDashboard(order.id)}
                            className="inline-flex items-center justify-center h-8 px-space-3 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-sm hover:bg-primary-active transition-colors duration-state-change whitespace-nowrap"
                          >
                            確認接單
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </TableLayout>
      </section>
      )}
    </PageLayout>
  );
}

import { ORDERS_ENABLED, RESERVATIONS_ENABLED } from '../constants/features';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_INVENTORY,
  INITIAL_INVENTORY_LOGS,
  INITIAL_MENU_ITEMS,
  INITIAL_OPTION_GROUPS,
  INITIAL_ORDERS,
  INITIAL_PREORDERS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_RESERVATIONS,
  INITIAL_SETTINGS,
  INITIAL_SUPPLIERS,
  INITIAL_TRANSACTIONS,
  MENU_CONTENT_VERSION,
  MENU_RELATED_CONTENT_VERSION,
} from '../data/initialData';
import { migrateMenuRelatedData } from '../data/migrateMenuData';
import { createFinanceDemoTransactions } from '../data/financeDemoData';
import { upgradeCustomization, validateGroup } from '../data/menuCustomization';
import { demoFinanceDate, financeDate } from '../utils/finance';

const STORAGE_KEY = 'senhe_bistro_admin_v1';

const DEFAULT_PERSISTED = upgradeCustomization({
  menuContentVersion: MENU_CONTENT_VERSION,
  menuRelatedContentVersion: MENU_RELATED_CONTENT_VERSION,
  isPaused: false,
  soundOn: true,
  lastUpdated: '18:28',
  menuPublishedAt: '2026/12/10 18:20',
  hasUnpublishedDraft: false,
  dailyClosings: {},
  orders: INITIAL_ORDERS,
  menuItems: INITIAL_MENU_ITEMS,
  categories: INITIAL_CATEGORIES,
  optionGroups: INITIAL_OPTION_GROUPS,
  reservations: INITIAL_RESERVATIONS,
  preOrders: INITIAL_PREORDERS,
  inventory: INITIAL_INVENTORY,
  purchaseOrders: INITIAL_PURCHASE_ORDERS,
  suppliers: INITIAL_SUPPLIERS,
  inventoryLogs: INITIAL_INVENTORY_LOGS,
  transactions: INITIAL_TRANSACTIONS,
  settings: INITIAL_SETTINGS,
}, INITIAL_OPTION_GROUPS);

function getNowTimeLabel() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function withFinanceDemoData(state) {
  if (state.financeDemoSeeded) return state;
  return {
    ...state,
    financeDemoSeeded: true,
    transactions: [...state.transactions, ...createFinanceDemoTransactions()],
  };
}

function getNowDateTimeLabel() {
  return `2026/12/10 ${getNowTimeLabel()}`;
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Upgrade the original demo menu once; keep other store data and added products.
        if (parsed.menuContentVersion !== MENU_CONTENT_VERSION) {
          const legacyIds = new Set(['item-1', 'item-2', 'item-3', 'item-4', 'item-5', 'item-6']);
          parsed.menuItems = [
            ...INITIAL_MENU_ITEMS,
            ...(parsed.menuItems || []).filter((item) => !legacyIds.has(item.id) && !INITIAL_MENU_ITEMS.some((seed) => seed.id === item.id)),
          ];
          const extraCategories = (parsed.categories || []).filter((category) => !['cat-1', 'cat-2', 'cat-3', 'cat-4'].includes(category.id) && !INITIAL_CATEGORIES.some((seed) => seed.id === category.id));
          // Keep legacy categories only when a retained custom product still uses them.
          const retainedCategories = (parsed.categories || []).filter((category) => ['cat-1', 'cat-2', 'cat-3', 'cat-4'].includes(category.id) && parsed.menuItems.some((item) => item.categoryKey === category.key));
          parsed.categories = [...INITIAL_CATEGORIES, ...retainedCategories, ...extraCategories];
          parsed.menuContentVersion = MENU_CONTENT_VERSION;
        }
        const settings = { ...INITIAL_SETTINGS, ...parsed.settings };
        if (settings.notice === '每日手工現打青醬與當季溫沙拉限量供應，內用低消每人一份餐點或飲品。') {
          settings.notice = INITIAL_SETTINGS.notice;
        }
        if (typeof settings.name === 'string') {
          settings.name = settings.name.replace(/森禾小館|Poke\s+Day|鮮甜日嚐\s+Poke\s+&\s+Joy/g, '鮮甜日嚐');
        }
        const { dailyClosed, ...saved } = parsed;
        const dailyClosings = saved.dailyClosings ?? (dailyClosed ? { [demoFinanceDate]: {} } : {});
        return withFinanceDemoData(upgradeCustomization({ ...DEFAULT_PERSISTED, ...migrateMenuRelatedData(saved), customizationVersion: saved.customizationVersion, settings, dailyClosings }, INITIAL_OPTION_GROUPS));
      }
    } catch {
      // Ignore invalid JSON
    }
    return withFinanceDemoData(DEFAULT_PERSISTED);
  });

  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);
  const [clientPreviewOpen, setClientPreviewOpen] = useState(false);
  const [manualOrderModalOpen, setManualOrderModalOpen] = useState(false);
  const [financeToday, setFinanceToday] = useState(financeDate);
  const dailyClosed = Boolean(state.dailyClosings[financeToday]);

  useEffect(() => {
    const refreshDate = () => setFinanceToday(financeDate());
    const timer = setInterval(refreshDate, 1000);
    window.addEventListener('focus', refreshDate);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refreshDate);
    };
  }, []);

  const [reservationInitialFilter, setReservationInitialFilter] = useState('all');
  const [menuInitialStatusFilter, setMenuInitialStatusFilter] = useState('all');
  const [inventoryInitialStatusFilter, setInventoryInitialStatusFilter] = useState('all');
  const [ordersInitialTypeFilter, setOrdersInitialTypeFilter] = useState('all');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const showToast = (msg) => {
    setToastMessage(msg);
  };

  const loginWithCredentials = (account, password) => {
    if (!account.trim() || !password) {
      return { ok: false, error: '請輸入管理員帳號與密碼後再試。' };
    }
    if (password === 'demo') {
      setIsLoggedIn(true);
      setCurrentPage('dashboard');
      return { ok: true };
    }
    return { ok: false, error: '帳號或密碼錯誤，請重新確認後再試。' };
  };

  const logoutToLoginScreen = () => {
    setIsLoggedIn(false);
  };

  const pendingOrdersCount = useMemo(
    () => state.orders.filter((o) => o.status === 'pending').length,
    [state.orders]
  );

  const lowStockCount = useMemo(
    () => state.inventory.filter((i) => i.status === '庫存不足').length,
    [state.inventory]
  );

  const soldOutMenuCount = useMemo(
    () => state.menuItems.filter((m) => m.status === '已售完').length,
    [state.menuItems]
  );

  const upcomingReservationsCount = useMemo(
    () => state.reservations.filter((r) => r.status === '即將到店').length,
    [state.reservations]
  );

  const readyTakeoutCount = useMemo(
    () => state.orders.filter((o) => o.status === 'ready' && o.type === '外帶').length + (RESERVATIONS_ENABLED ? 3 : 0),
    [state.orders]
  );

  const notifications = useMemo(() => {
    const list = [];
    if (ORDERS_ENABLED && pendingOrdersCount > 0) {
      list.push({
        id: 'n-orders',
        title: `${pendingOrdersCount} 筆新訂單待接單`,
        detail: '請於 5 分鐘內確認接單，避免顧客久候',
        tone: 'warning',
        targetPage: 'orders',
      });
    }
    const overdueCount = state.reservations.filter((r) => r.status === '已逾時').length;
    if (RESERVATIONS_ENABLED && overdueCount > 0) {
      list.push({
        id: 'n-res',
        title: `${overdueCount} 組訂位已逾時未報到`,
        detail: '請確認顧客是否保留或釋出桌位',
        tone: 'danger',
        targetPage: 'reservations',
      });
    }
    if (lowStockCount > 0) {
      list.push({
        id: 'n-inv',
        title: `${lowStockCount} 項原物料低於安全庫存`,
        detail: `${state.inventory.filter((item) => item.status === '庫存不足').slice(0, 3).map((item) => item.name).join('、')}等建議盡快補貨`,
        tone: 'danger',
        targetPage: 'inventory',
      });
    }
    if (!dailyClosed) {
      list.push({
        id: 'n-fin',
        title: '今日尚未執行日結作業',
        detail: '營業結束後請至財務管理完成日結對帳',
        tone: 'info',
        targetPage: 'finance',
      });
    }
    return list;
  }, [pendingOrdersCount, state.reservations, state.inventory, lowStockCount, dailyClosed]);

  const togglePauseOrders = (pause) => {
    setState((prev) => ({
      ...prev,
      isPaused: pause,
      lastUpdated: getNowTimeLabel(),
      settings: { ...prev.settings, onlineOrderingEnabled: !pause },
    }));
    showToast(pause ? '已暫停客戶端線上接單' : '已恢復客戶端線上接單');
  };

  const toggleSound = () => {
    setState((prev) => {
      const next = !prev.soundOn;
      showToast(next ? '已開啟新訂單音效提醒' : '已將新訂單提醒設為靜音');
      return { ...prev, soundOn: next };
    });
  };

  const acceptOrder = (orderId) => {
    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, status: 'making', waitText: `${getNowTimeLabel()} 接單 · 製作中` }
          : o
      ),
    }));
    showToast(`已確認接單 ${orderId}，餐點已轉入製作中`);
  };

  const markOrderReady = (orderId) => {
    const order = state.orders.find((o) => o.id === orderId);
    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'ready',
              waitText:
                o.type === '外帶'
                  ? `${getNowTimeLabel()} 已備妥 · 待取餐`
                  : `${getNowTimeLabel()} 已送餐 · 用餐中`,
            }
          : o
      ),
    }));
    showToast(
      order?.type === '外帶'
        ? `訂單 ${orderId} 已標記為待取餐`
        : `訂單 ${orderId} 已標記為出餐完成`
    );
  };

  const completeOrder = (orderId, paymentMethod = 'LINE Pay') => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    const nowTime = getNowTimeLabel();
    const nowFull = getNowDateTimeLabel();

    setState((prev) => {
      const shouldAddTx = order.paymentStatus === '未付款';
      const nextTransactions = shouldAddTx
        ? [
            {
              id: `tx-${Date.now()}`,
              time: nowTime,
              type: '訂單收入',
              summary: `${order.type} ${order.target}結帳（${order.id}）`,
              method: paymentMethod,
              amount: order.total,
            },
            ...prev.transactions,
          ]
        : prev.transactions;

      return {
        ...prev,
        lastUpdated: nowTime,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'completed',
                paymentStatus: '已付款',
                paymentMethod: o.paymentMethod || paymentMethod,
                completedAt: nowFull,
              }
            : o
        ),
        transactions: nextTransactions,
      };
    });
    showToast(
      order.type === '外帶'
        ? `訂單 ${orderId} 已完成取餐`
        : `訂單 ${orderId} 已完成結帳（${paymentMethod}）`
    );
  };

  const cancelOrRefundOrder = (orderId, reason, isRefund) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    const nowTime = getNowTimeLabel();
    setState((prev) => {
      const nextTx = isRefund
        ? [
            {
              id: `tx-ref-${Date.now()}`,
              time: nowTime,
              type: '退款',
              summary: `訂單 ${orderId} 退款（${reason}）`,
              method: order.paymentMethod || 'LINE Pay',
              amount: -order.total,
            },
            ...prev.transactions,
          ]
        : prev.transactions;

      return {
        ...prev,
        lastUpdated: nowTime,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: isRefund ? 'completed' : 'cancelled',
                refunded: isRefund,
                completedAt: o.completedAt || getNowDateTimeLabel(),
              }
            : o
        ),
        transactions: nextTx,
      };
    });
    showToast(
      isRefund
        ? `已辦理訂單 ${orderId} 退款（${reason}）`
        : `已拒絕／取消訂單 ${orderId}（${reason}）`
    );
  };

  const createManualOrder = ({
    type,
    target,
    items,
    note,
    paymentMethod,
    paidNow,
    skipPending,
  }) => {
    const maxNum = state.orders.reduce((max, o) => {
      const num = parseInt(o.id.replace('#', ''), 10);
      return Number.isFinite(num) && num > max ? num : max;
    }, 42);
    const newId = `#${String(maxNum + 1).padStart(3, '0')}`;
    const total = items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
    const nowTime = getNowTimeLabel();

    const newOrder = {
      id: newId,
      type,
      target: target || (type === '內用' ? 'A2 桌' : '現場外帶'),
      items,
      note: note?.trim() ? `備註：${note.trim()}` : undefined,
      orderTime: nowTime,
      waitText: skipPending
        ? `${nowTime} 接單 · 製作中`
        : `${nowTime} 下單 · 剛剛進單`,
      paymentStatus: paidNow ? '已付款' : '未付款',
      paymentMethod: paidNow ? paymentMethod || '現金' : undefined,
      status: skipPending ? 'making' : 'pending',
      total,
    };

    setState((prev) => {
      const nextTx = paidNow
        ? [
            {
              id: `tx-${Date.now()}`,
              time: nowTime,
              type: '訂單收入',
              summary: `${type} ${newOrder.target}付款（${newId}）`,
              method: paymentMethod || '現金',
              amount: total,
            },
            ...prev.transactions,
          ]
        : prev.transactions;

      return {
        ...prev,
        lastUpdated: nowTime,
        orders: [newOrder, ...prev.orders],
        transactions: nextTx,
      };
    });

    showToast(`已建立訂單 ${newId}（NT$ ${total.toLocaleString()}）`);
    return newId;
  };

  const toggleMenuItemSoldOut = (itemId) => {
    const item = state.menuItems.find((m) => m.id === itemId);
    if (!item) return;
    const isAvailable = item.status === '供應中';
    const nextStatus = isAvailable ? '已售完' : '供應中';
    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      menuItems: prev.menuItems.map((m) =>
        m.id === itemId
          ? {
              ...m,
              status: nextStatus,
              remaining:
                m.limit !== null ? (isAvailable ? 0 : Math.max(m.remaining ?? 0, 10)) : null,
            }
          : m
      ),
    }));
    showToast(
      isAvailable
        ? `已將「${item.name}」設為售完（即時同步客戶端）`
        : `已將「${item.name}」恢復供應（即時同步客戶端）`
    );
  };

  const batchUpdateMenuStatus = (ids, status) => {
    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      hasUnpublishedDraft: true,
      menuItems: prev.menuItems.map((m) => (ids.includes(m.id) ? { ...m, status } : m)),
    }));
    showToast(`已對選取的 ${ids.length} 項商品執行批次${status === '供應中' ? '上架' : '下架'}`);
  };

  const commitMenuChange = (changes, message) => {
    const next = { ...state, ...changes, lastUpdated: getNowTimeLabel(), hasUnpublishedDraft: true };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
    catch { return { ok: false, error: '無法儲存，儲存空間可能已滿。請縮小商品照片或移除不需要的照片後再試。' }; }
    setState(next);
    showToast(message);
    return { ok: true };
  };

  const saveMenuItem = (payload) => commitMenuChange({
    menuItems: payload.id
      ? state.menuItems.map((m) => m.id === payload.id ? { ...m, ...payload } : m)
      : [{ ...payload, id: `item-${crypto.randomUUID()}`, soldCountToday: 0 }, ...state.menuItems],
  }, '已儲存商品草稿，尚未同步至客戶端');

  const duplicateMenuItem = (itemId) => {
    const source = state.menuItems.find((m) => m.id === itemId);
    if (!source) return;
    const copy = {
      ...source,
      id: `item-${Date.now()}`,
      name: `${source.name}（複本）`,
      status: '已下架',
      soldCountToday: 0,
    };
    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      hasUnpublishedDraft: true,
      menuItems: [...prev.menuItems, copy],
    }));
    showToast(`已複製商品草稿：${copy.name}`);
  };

  const updateCategoryVisibility = (catId, visible) => {
    setState((prev) => ({
      ...prev,
      hasUnpublishedDraft: true,
      categories: prev.categories.map((c) => (c.id === catId ? { ...c, visible } : c)),
    }));
  };

  const saveCategory = (catId, name) => {
    name = name.trim();
    if (!name) return { ok: false, error: '請填寫分類名稱。' };
    if (state.categories.some((c) => c.id !== catId && c.name === name)) return { ok: false, error: '已有同名分類，請使用其他名稱。' };
    const old = state.categories.find((c) => c.id === catId);
    const category = old ? { ...old, name } : { id: crypto.randomUUID(), key: crypto.randomUUID(), name, order: state.categories.length + 1, visible: true };
    return commitMenuChange({
      categories: old ? state.categories.map((c) => c.id === catId ? category : c) : [...state.categories, category],
      menuItems: old ? state.menuItems.map((m) => m.categoryKey === old.key ? { ...m, category: name } : m) : state.menuItems,
    }, `已儲存分類草稿：${name}`);
  };

  const deleteCategory = (catId, targetId) => {
    const source = state.categories.find((c) => c.id === catId);
    if (!source) return { ok: false, error: '找不到此分類，請重新確認。' };
    const hasItems = state.menuItems.some((m) => m.categoryKey === source.key);
    const target = state.categories.find((c) => c.id === targetId && c.id !== catId);
    if (hasItems && !target) return { ok: false, error: '請先新增其他分類，再選擇商品要移至的分類。' };
    return commitMenuChange({ categories: state.categories.filter((c) => c.id !== catId).map((c, index) => ({ ...c, order: index + 1 })),
      menuItems: state.menuItems.map((m) => m.categoryKey === source.key ? { ...m, category: target.name, categoryKey: target.key } : m),
    }, `已刪除分類草稿：${source.name}${hasItems ? `，商品已移至「${target.name}」` : ''}`);
  };

  const saveOptionGroup = (group) => {
    const error = validateGroup(group);
    if (error) return { ok: false, error };
    if (state.optionGroups.some((g) => g.id !== group.id && g.name.trim() === group.name.trim())) return { ok: false, error: '已有同名規格，請使用其他名稱。' };
    const clean = { ...group, name: group.name.trim(), options: group.options.map((o) => ({ ...o, name: o.name.trim() })) };
    return commitMenuChange({ optionGroups: state.optionGroups.some((g) => g.id === group.id) ? state.optionGroups.map((g) => g.id === group.id ? clean : g) : [...state.optionGroups, clean] }, `已儲存共用規格草稿：${clean.name}`);
  };

  const deleteOptionGroup = (id) => {
    // 已單獨調整的商品保留其設定；僅移除仍使用共用規格的連結。
    return commitMenuChange({ optionGroups: state.optionGroups.filter((g) => g.id !== id),
      menuItems: state.menuItems.map((item) => ({ ...item, customization: (item.customization || []).filter((entry) => entry.groupId !== id || entry.override) })),
    }, '已刪除共用規格草稿，商品的單獨設定已保留');
  };

  const publishMenu = () => {
    const nowFull = getNowDateTimeLabel();
    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      hasUnpublishedDraft: false,
      menuPublishedAt: nowFull,
    }));
    showToast('菜單變更已發布並同步至客戶端');
  };

  const markReservationCheckedIn = (id) => {
    const res = state.reservations.find((r) => r.id === id);
    if (!res) return;
    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      reservations: prev.reservations.map((r) =>
        r.id === id
          ? {
              ...r,
              status: '已報到',
              urgencyText: undefined,
              actionNote: `${getNowTimeLabel()} 已入座`,
            }
          : r
      ),
    }));
    showToast(`${res.customerName.split(' ')[0]} 已完成報到入座`);
  };

  const markReservationNoShow = (id) => {
    const res = state.reservations.find((r) => r.id === id);
    if (!res) return;
    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      reservations: prev.reservations.map((r) =>
        r.id === id
          ? {
              ...r,
              status: '未到店',
              urgencyText: undefined,
              actionNote: '已釋出桌位',
            }
          : r
      ),
    }));
    showToast(`已標記 ${res.customerName.split(' ')[0]} 為未到店，桌位已釋出`);
  };

  const cancelReservation = (id) => {
    const res = state.reservations.find((r) => r.id === id);
    if (!res) return;
    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      reservations: prev.reservations.map((r) =>
        r.id === id
          ? {
              ...r,
              status: '已取消',
              urgencyText: undefined,
              actionNote: '已取消訂位',
            }
          : r
      ),
    }));
    showToast(`已取消 ${res.customerName} 訂位（若有訂金將通知退還）`);
  };

  const saveReservation = (payload) => {
    setState((prev) => {
      if (payload.id) {
        return {
          ...prev,
          lastUpdated: getNowTimeLabel(),
          reservations: prev.reservations.map((r) =>
            r.id === payload.id
              ? {
                  ...r,
                  customerName: payload.customerName,
                  phone: payload.phone || r.phone,
                  time: payload.time,
                  guests: payload.guests,
                  table: `${payload.table} 桌`,
                  note: payload.note || r.note,
                }
              : r
          ),
        };
      }
      const newRes = {
        id: `res-${Date.now()}`,
        time: payload.time,
        date: '2026-12-10',
        customerName: payload.customerName,
        phone: payload.phone,
        guests: payload.guests,
        table: `${payload.table} 桌`,
        note: payload.note || '無特殊需求 · 無訂金',
        status: '已確認',
      };
      return {
        ...prev,
        lastUpdated: getNowTimeLabel(),
        reservations: [newRes, ...prev.reservations],
      };
    });
    showToast('已儲存訂位並安排桌位');
  };

  const advancePreOrderStatus = (id) => {
    const pre = state.preOrders.find((p) => p.id === id);
    if (!pre) return;
    const nextMap = {
      待確認: '製作中',
      製作中: '已備妥',
      已備妥: '已取餐',
      已取餐: '已取餐',
    };
    const nextStatus = nextMap[pre.status];
    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      preOrders: prev.preOrders.map((p) =>
        p.id === id ? { ...p, status: nextStatus, paymentStatus: '已付款' } : p
      ),
    }));
    if (pre.status === '待確認') {
      showToast(`已確認 ${pre.customerName} 預訂訂單`);
    } else if (pre.status === '製作中') {
      showToast(`已標記 ${pre.customerName} 預訂餐點備妥`);
    } else {
      showToast(`${pre.customerName} 預訂餐點已完成取餐`);
    }
  };

  const adjustInventory = ({ itemId, type, qty, note }) => {
    const item = state.inventory.find((i) => i.id === itemId);
    if (!item) return;
    const isDecrease = type === '出庫' || type === '報廢';
    const nextStock =
      type === '盤點調整'
        ? qty
        : isDecrease
        ? Math.max(0, item.stock - qty)
        : item.stock + qty;
    const delta = nextStock - item.stock;
    const deltaText = `${delta >= 0 ? '+' : ''}${delta} ${item.unit}`;
    const nextStatus =
      nextStock < item.safetyStock
        ? '庫存不足'
        : item.expiryNote && type !== '報廢'
        ? '即期提醒'
        : '正常';

    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      inventory: prev.inventory.map((i) =>
        i.id === itemId
          ? {
              ...i,
              stock: nextStock,
              status: nextStatus,
              updatedAt: `12/10 ${getNowTimeLabel()}`,
            }
          : i
      ),
      inventoryLogs: [
        {
          id: `log-${Date.now()}`,
          time: `12/10 ${getNowTimeLabel()}`,
          itemName: item.name,
          type,
          deltaText,
          note: note || `${type}作業`,
        },
        ...prev.inventoryLogs,
      ],
    }));
    showToast(`已記錄「${item.name}」${type}並更新現存量`);
  };

  const confirmPurchaseOrderArrival = (poId) => {
    const po = state.purchaseOrders.find((p) => p.id === poId);
    if (!po || po.arrivalStatus === '已入庫') return;

    setState((prev) => {
      let nextInv = prev.inventory;
      let nextLogs = prev.inventoryLogs;
      if (po.targetItemId && po.addQty) {
        const targetItem = prev.inventory.find((i) => i.id === po.targetItemId);
        if (targetItem) {
          const nextStock = targetItem.stock + po.addQty;
          nextInv = prev.inventory.map((i) =>
            i.id === targetItem.id
              ? {
                  ...i,
                  stock: nextStock,
                  status: nextStock < i.safetyStock ? '庫存不足' : '正常',
                  updatedAt: `12/10 ${getNowTimeLabel()}`,
                }
              : i
          );
          nextLogs = [
            {
              id: `log-${Date.now()}`,
              time: `12/10 ${getNowTimeLabel()}`,
              itemName: targetItem.name,
              type: '採購入庫',
              deltaText: `+${po.addQty} ${targetItem.unit}`,
              note: `採購單 ${po.id} 到貨`,
            },
            ...prev.inventoryLogs,
          ];
        }
      }

      return {
        ...prev,
        lastUpdated: getNowTimeLabel(),
        purchaseOrders: prev.purchaseOrders.map((p) =>
          p.id === poId ? { ...p, arrivalStatus: '已入庫', paymentStatus: '已付款' } : p
        ),
        inventory: nextInv,
        inventoryLogs: nextLogs,
      };
    });
    showToast(`已確認 ${poId} 到貨並更新庫存`);
  };

  const createPurchaseOrder = ({
    supplier,
    itemsSummary,
    total,
    paidNow,
    targetItemId,
    addQty,
  }) => {
    const nextNum = 1213 + state.purchaseOrders.length - 3;
    const newId = `#PO-${nextNum}`;
    const newPo = {
      id: newId,
      supplier,
      itemsSummary,
      total,
      arrivalStatus: '採購途中',
      paymentStatus: paidNow ? '已付款' : '未付款',
      targetItemId,
      addQty,
    };

    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      purchaseOrders: [newPo, ...prev.purchaseOrders],
      transactions: paidNow
        ? [
            {
              id: `tx-po-${Date.now()}`,
              time: getNowTimeLabel(),
              type: '採購付款',
              summary: `${supplier} — 採購單 ${newId}`,
              method: '銀行轉帳',
              amount: -total,
            },
            ...prev.transactions,
          ]
        : prev.transactions,
    }));
    showToast(`已建立採購單 ${newId}（${supplier}）`);
  };

  const addExpense = (category, amount, note) => {
    const isProcurement = category.includes('採購付款');
    const txType = isProcurement ? '採購付款' : '日常支出';
    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      transactions: [
        {
          id: `tx-exp-${Date.now()}`,
          time: getNowTimeLabel(),
          type: txType,
          summary: note.trim() || category,
          method: isProcurement ? '銀行轉帳' : '門市零用金',
          amount: -Math.abs(amount),
        },
        ...prev.transactions,
      ],
    }));
    showToast('已登記支出紀錄');
  };

  const completeDailyClosing = (date, actuals) => {
    const currentDate = financeDate();
    if (date !== currentDate) {
      setFinanceToday(currentDate);
      return { ok: false, error: '營業日期已更新，請確認今日金額後再儲存。' };
    }
    const previous = state.dailyClosings[date];
    const next = {
      ...state,
      lastUpdated: getNowTimeLabel(),
      dailyClosings: { ...state.dailyClosings, [date]: { actuals } },
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      return { ok: false, error: '無法儲存日結，請確認瀏覽器仍可儲存資料後重試。' };
    }
    setState(next);
    showToast(previous ? '已儲存日結修改' : '已完成今日日結');
    return { ok: true };
  };

  const updateSettings = (next) => {
    setState((prev) => ({
      ...prev,
      lastUpdated: getNowTimeLabel(),
      isPaused:
        typeof next.onlineOrderingEnabled === 'boolean'
          ? !next.onlineOrderingEnabled
          : prev.isPaused,
      settings: { ...prev.settings, ...next },
    }));
  };

  const resetDemoData = () => {
    setState(withFinanceDemoData(DEFAULT_PERSISTED));
    localStorage.removeItem(STORAGE_KEY);
    showToast('已重置為初始營運模擬資料');
  };

  const value = {
    ...state,
    financeToday,
    dailyClosed,
    currentPage,
    setCurrentPage,
    isLoggedIn,
    loginWithCredentials,
    logoutToLoginScreen,
    toastMessage,
    showToast,
    clientPreviewOpen,
    setClientPreviewOpen,
    manualOrderModalOpen,
    setManualOrderModalOpen,
    reservationInitialFilter,
    setReservationInitialFilter,
    menuInitialStatusFilter,
    setMenuInitialStatusFilter,
    inventoryInitialStatusFilter,
    setInventoryInitialStatusFilter,
    ordersInitialTypeFilter,
    setOrdersInitialTypeFilter,
    pendingOrdersCount,
    lowStockCount,
    soldOutMenuCount,
    upcomingReservationsCount,
    readyTakeoutCount,
    notifications,
    togglePauseOrders,
    toggleSound,
    acceptOrder,
    markOrderReady,
    completeOrder,
    cancelOrRefundOrder,
    createManualOrder,
    toggleMenuItemSoldOut,
    batchUpdateMenuStatus,
    saveMenuItem,
    duplicateMenuItem,
    updateCategoryVisibility,
    saveCategory,
    deleteCategory,
    saveOptionGroup,
    deleteOptionGroup,
    publishMenu,
    markReservationCheckedIn,
    markReservationNoShow,
    cancelReservation,
    saveReservation,
    advancePreOrderStatus,
    adjustInventory,
    confirmPurchaseOrderArrival,
    createPurchaseOrder,
    addExpense,
    completeDailyClosing,
    updateSettings,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

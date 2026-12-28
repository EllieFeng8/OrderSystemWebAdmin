import {
  INITIAL_ORDERS,
  INITIAL_PREORDERS,
  INITIAL_OPTION_GROUPS,
  MENU_RELATED_CONTENT_VERSION,
} from './initialData.js';

export { MENU_RELATED_CONTENT_VERSION } from './initialData.js';

// Only replace recognizable demo content. Keep custom records and operational status.
const legacyOrderLines = {
  '#042': [['青醬松子義大利麵', 1, 340], ['爐烤雞腿溫沙拉', 1, 320]],
  '#041': [['松露野菇燉飯（加量）', 2, 410], ['西西里檸檬氣泡咖啡（微糖）', 2, 130]],
  '#040': [['青醬松子義大利麵', 1, 340], ['焦糖海鹽巴斯克乳酪', 1, 180]],
  '#039': [['松露野菇燉飯（加溫泉蛋）', 1, 410], ['西西里檸檬氣泡咖啡', 1, 160]],
  '#038': [['爐烤雞腿溫沙拉', 2, 320]],
  '#037': [['青醬松子義大利麵', 2, 340], ['焦糖海鹽巴斯克乳酪', 1, 180]],
  '#036': [['松露野菇燉飯', 2, 380], ['爐烤雞腿溫沙拉', 1, 320]],
  '#035': [['青醬松子義大利麵', 2, 340], ['松露野菇燉飯', 1, 380], ['焦糖海鹽巴斯克乳酪', 1, 180]],
  '#034': [['爐烤雞腿溫沙拉', 1, 320], ['焦糖海鹽巴斯克乳酪', 1, 180]],
};

const legacyPreorderSummaries = {
  'pre-1': '松露野菇燉飯 × 3、爐烤雞腿溫沙拉 × 2',
  'pre-2': '青醬松子義大利麵 × 4、西西里咖啡 × 4',
  'pre-3': '焦糖海鹽巴斯克乳酪 × 2、西西里檸檬氣泡咖啡 × 2',
};

const legacyOptions = {
  'opt-1': ['麵量／飯量調整', '正常（+NT$ 0）、加量（+NT$ 30）'],
  'opt-2': ['飲品甜度調整', '正常甜、半糖、微糖、無糖'],
  'opt-3': ['加購配料', '溫泉蛋（+NT$ 30）、帕瑪森起司（+NT$ 25）、烤時蔬（+NT$ 50）'],
};

const ingredientNames = {
  新鮮甜羅勒: '紫甘藍絲',
  低溫烘烤松子: '毛豆仁',
  動物性鮮奶油: '鮮奶',
  義大利進口直麵: '白米',
};

const demoText = {
  '新鮮甜羅勒 3 kg、綜合生菜 5 kg': '紫甘藍絲 3 kg、綜合生菜 5 kg',
  '義大利直麵 20 kg、松露醬 6 罐': '白米 20 kg、咖哩醬 6 罐',
  歐陸食材進口商: '日常食材供應商',
  '甜羅勒、綜合生菜、季節時蔬': '紫甘藍、綜合生菜、小黃瓜',
  '義大利直麵、松露醬、松子、鮮奶油': '白米、咖哩醬、毛豆仁、鮮奶',
  '鮮蔬農產行 — 生菜與羅勒採購單 #PO-1210': '日常食材供應商 — 白米與咖哩醬採購單 #PO-1210',
};

export function migrateMenuRelatedData(saved) {
  if (saved.menuRelatedContentVersion === MENU_RELATED_CONTENT_VERSION) return saved;

  const migratedTotals = new Map();
  const orders = saved.orders?.map((order) => {
    const legacy = legacyOrderLines[order.id];
    const matches = legacy && order.items?.length === legacy.length && legacy.every(
      ([name, qty, unitPrice], index) => {
        const item = order.items[index];
        return item.name === name && item.qty === qty && item.unitPrice === unitPrice;
      },
    );
    if (!matches) return order;
    const seed = INITIAL_ORDERS.find((entry) => entry.id === order.id);
    migratedTotals.set(order.id, { before: order.total, after: seed.total });
    const note = order.note === '備註：義大利麵不要加松子（堅果過敏）' ||
      order.note === '備註：油醋醬另外裝' ? seed.note : order.note;
    return { ...order, items: seed.items, total: seed.total, note };
  });

  const next = { ...saved, menuRelatedContentVersion: MENU_RELATED_CONTENT_VERSION };
  if (orders) next.orders = orders;
  if (saved.preOrders) next.preOrders = saved.preOrders.map((order) => {
    if (order.itemsSummary !== legacyPreorderSummaries[order.id]) return order;
    const seed = INITIAL_PREORDERS.find((entry) => entry.id === order.id);
    if (!seed) return order;
    return { ...order, items: seed.items, itemsSummary: seed.itemsSummary, total: seed.total };
  });
  if (saved.optionGroups) {
    let hasLegacyOptions = false;
    const retainedOptions = saved.optionGroups.filter((option) => {
    const legacy = legacyOptions[option.id];
      const matches = legacy && option.name === legacy[0] && option.optionsText === legacy[1];
      if (matches) hasLegacyOptions = true;
      return !matches;
    });
    next.optionGroups = hasLegacyOptions
      ? [...INITIAL_OPTION_GROUPS.filter((seed) => !retainedOptions.some((option) => option.id === seed.id)), ...retainedOptions]
      : saved.optionGroups;
  }
  if (saved.inventory) next.inventory = saved.inventory.map((item) => /^inv-[1235]$/.test(item.id) && Object.hasOwn(ingredientNames, item.name)
    ? { ...item, name: ingredientNames[item.name], ...(item.name === '低溫烘烤松子' ? { category: '生鮮蔬果' } : {}) }
    : item);
  if (saved.inventoryLogs) next.inventoryLogs = saved.inventoryLogs.map((log) => ({
    ...log, itemName: ingredientNames[log.itemName] || log.itemName,
  }));
  if (saved.purchaseOrders) next.purchaseOrders = saved.purchaseOrders.map((order) => ({
    ...order,
    supplier: demoText[order.supplier] || order.supplier,
    itemsSummary: demoText[order.itemsSummary] || order.itemsSummary,
  }));
  if (saved.suppliers) next.suppliers = saved.suppliers.map((supplier) => ({
    ...supplier,
    name: demoText[supplier.name] || supplier.name,
    supplyItems: demoText[supplier.supplyItems] || supplier.supplyItems,
  }));
  if (saved.transactions) next.transactions = saved.transactions.map((transaction) => {
    const orderId = transaction.summary?.match(/（(#[0-9]+)）/)?.[1];
    const totals = migratedTotals.get(orderId);
    return {
      ...transaction,
      summary: demoText[transaction.summary] || transaction.summary,
      ...(totals && ['訂單收入', '退款'].includes(transaction.type) && Math.abs(transaction.amount) === totals.before
        ? { amount: Math.sign(transaction.amount) * totals.after } : {}),
    };
  });
  return next;
}

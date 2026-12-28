export const MENU_CONTENT_VERSION = 2;
export const MENU_RELATED_CONTENT_VERSION = 1;

export const DISH_IMAGES = {
  customPoke: '/src/assets/images/menu/custom-poke.jpg',
};

export const INITIAL_MENU_ITEMS = [
  {
    "id": "poke-custom-poke",
    "name": "自由配波奇飯",
    "tag": "自由搭配 · 店長推薦",
    "description": "自由選擇主食、蛋白質與配料，配出喜歡的一碗。",
    "category": "自由配",
    "categoryKey": "自由配",
    "price": 130,
    "priceFrom": true,
    "limit": null,
    "remaining": null,
    "status": "供應中",
    "image": "/src/assets/images/menu/custom-poke.jpg",
    "soldCountToday": 0,
    "recommended": true
  },
  {
    "id": "poke-curry",
    "name": "日嚐暖咖哩",
    "tag": "暖咖哩 · 店長推薦",
    "description": "暖咖哩搭配自選主食，附一顆水煮蛋。可另加購蛋白質與配料，搭配喜歡的撒料及餐後飲料甜點。",
    "category": "配好的",
    "categoryKey": "配好的",
    "price": 130,
    "priceFrom": true,
    "limit": null,
    "remaining": null,
    "status": "供應中",
    "image": "/src/assets/images/menu/curry.png",
    "soldCountToday": 0,
    "recommended": true
  },
  {
    "id": "poke-chicken-leg",
    "name": "招牌香煎雞腿碗",
    "tag": "招牌餐點 · 店長推薦",
    "description": "無骨香煎雞腿排，搭配紫甘藍絲、毛豆仁、鷹嘴豆、小黃瓜丁、玉米粒與醋拌黑木耳。主食、醬料、撒料依喜好選擇。",
    "category": "配好的",
    "categoryKey": "配好的",
    "price": 220,
    "priceFrom": true,
    "limit": null,
    "remaining": null,
    "status": "供應中",
    "image": "/src/assets/images/menu/chicken-leg.png",
    "soldCountToday": 0,
    "recommended": true
  },
  {
    "id": "poke-steak",
    "name": "炙燒舒肥牛排碗",
    "tag": "舒肥牛排 · 店長推薦",
    "description": "炙燒舒肥板腱牛排，配上六款清爽配料。從主食到醬料、撒料自由選擇，享受一碗豐盛的日常。",
    "category": "配好的",
    "categoryKey": "配好的",
    "price": 280,
    "priceFrom": true,
    "limit": null,
    "remaining": null,
    "status": "供應中",
    "image": "/src/assets/images/menu/steak.jpg",
    "soldCountToday": 0,
    "recommended": true
  },
  {
    "id": "poke-seafood",
    "name": "綜合海鮮碗",
    "tag": "鮭魚、鮪魚與蝦仁",
    "description": "鮭魚、鮪魚與蝦仁一次滿足，搭配六款清爽配料。主食、醬料與撒料可自選，讓海味更合口味。",
    "category": "配好的",
    "categoryKey": "配好的",
    "price": 250,
    "priceFrom": true,
    "limit": null,
    "remaining": null,
    "status": "供應中",
    "image": "/src/assets/images/menu/seafood.jpg",
    "soldCountToday": 0,
    "recommended": false
  },
  {
    "id": "poke-pork",
    "name": "炙燒和風里肌豬碗",
    "tag": "和風里肌豬",
    "description": "炙燒和風里肌豬搭配六款清爽配料，鹹香與爽脆一口兼具。主食、醬料、撒料由你決定。",
    "category": "配好的",
    "categoryKey": "配好的",
    "price": 220,
    "priceFrom": true,
    "limit": null,
    "remaining": null,
    "status": "供應中",
    "image": "/src/assets/images/menu/pork.jpg",
    "soldCountToday": 0,
    "recommended": false
  },
  {
    "id": "poke-tuna",
    "name": "炙燒鮪魚碗",
    "tag": "炙燒鮪魚",
    "description": "炙燒鮪魚配上紫甘藍絲、毛豆仁、鷹嘴豆、小黃瓜丁、玉米粒與醋拌黑木耳，搭配自選主食、醬料與撒料。",
    "category": "配好的",
    "categoryKey": "配好的",
    "price": 200,
    "priceFrom": true,
    "limit": null,
    "remaining": null,
    "status": "供應中",
    "image": "/src/assets/images/menu/tuna.jpg",
    "soldCountToday": 0,
    "recommended": false
  },
  {
    "id": "poke-chicken-breast",
    "name": "低醣雞胸碗",
    "tag": "舒肥雞胸 · 可選生菜",
    "description": "舒肥雞胸搭配六款清爽配料，想吃清爽一點，也可將主食選為生菜。醬料、撒料依喜好搭配。",
    "category": "配好的",
    "categoryKey": "配好的",
    "price": 180,
    "priceFrom": true,
    "limit": null,
    "remaining": null,
    "status": "供應中",
    "image": "/src/assets/images/menu/chicken-breast.jpg",
    "soldCountToday": 0,
    "recommended": false
  },
  {
    "id": "poke-tofu",
    "name": "輕輕豆腐碗",
    "tag": "豆腐 · 清爽配料",
    "description": "以豆腐搭配六款清爽配料，口感輕盈又豐富。主食、醬料、撒料可自選，輕鬆配出喜歡的一碗。",
    "category": "配好的",
    "categoryKey": "配好的",
    "price": 160,
    "priceFrom": true,
    "limit": null,
    "remaining": null,
    "status": "供應中",
    "image": "/src/assets/images/menu/tofu.jpg",
    "soldCountToday": 0,
    "recommended": false
  },
  {
    "id": "poke-coffee",
    "name": "咖啡",
    "tag": "黑咖啡／拿鐵／摩卡／巧克力歐蕾",
    "description": "黑咖啡 50 元；拿鐵、摩卡、巧克力歐蕾加 20 元，可選冰或熱。",
    "category": "咖啡",
    "categoryKey": "咖啡",
    "price": 50,
    "priceFrom": true,
    "limit": null,
    "remaining": null,
    "status": "供應中",
    "image": "/src/assets/images/menu/coffee.png",
    "soldCountToday": 0,
    "recommended": false
  },
  {
    "id": "poke-student-curry",
    "name": "學生限定特惠(需出示學生證)",
    "tag": "學生限定 · 需出示學生證",
    "description": "學生限定咖哩餐，需出示學生證。含一顆水煮蛋，可選主食、撒料與餐後飲料甜點，蛋白質及額外配料另計。",
    "category": "優惠專區",
    "categoryKey": "優惠專區",
    "price": 100,
    "priceFrom": true,
    "limit": null,
    "remaining": null,
    "status": "供應中",
    "image": "/src/assets/images/menu/student-curry.png",
    "soldCountToday": 0,
    "recommended": false
  }
];

export const INITIAL_CATEGORIES = [
  {
    "id": "poke-cat-1",
    "order": 1,
    "name": "自由配",
    "key": "自由配",
    "visible": true
  },
  {
    "id": "poke-cat-2",
    "order": 2,
    "name": "配好的",
    "key": "配好的",
    "visible": true
  },
  {
    "id": "poke-cat-3",
    "order": 3,
    "name": "咖啡",
    "key": "咖啡",
    "visible": true
  },
  {
    "id": "poke-cat-4",
    "order": 4,
    "name": "優惠專區",
    "key": "優惠專區",
    "visible": true
  }
];

export const INITIAL_OPTION_GROUPS = [
  {
    "id": "poke-opt-base",
    "name": "主食選擇",
    "rule": "單選 · 必選",
    "optionsText": "白飯、糙米飯、白飯加生菜(各半份)（+NT$ 5）、糙米飯加生菜(各半份)（+NT$ 5）、新鮮生菜(適合不想吃太飽的你)（+NT$ 10）、不要澱粉及生菜",
    "usedByCount": 10
  },
  {
    "id": "poke-opt-protein",
    "name": "加購蛋白質",
    "rule": "多選 · 可加購",
    "optionsText": "香嫩板腱牛排（+NT$ 140；咖哩餐 +NT$ 160）、炙燒和風里肌豬（+NT$ 100）、香煎雞腿排（+NT$ 100）、脆甜蝦仁（+NT$ 80）、素干貝杏鮑菇及素蝦仁（+NT$ 80）、舒肥雞胸（+NT$ 60）、豆腐（+NT$ 40）、炙燒牛排+豬排（+NT$ 240）、舒肥雞胸+脆甜蝦仁（+NT$ 130）、舒肥雞胸+豆腐（+NT$ 90）",
    "usedByCount": 10
  },
  {
    "id": "poke-opt-toppings",
    "name": "自由配配菜",
    "rule": "共選 6 份 · 同品項最多 2 份",
    "optionsText": "高麗菜絲、紫甘藍絲、紅蘿蔔絲、花椰菜、水煮蛋、毛豆仁、鷹嘴豆、小黃瓜丁、豆干、玉米粒、三色彩椒(紅綠黃)、韓式泡菜(小辣)、醋拌黑木耳、海帶絲、日式蜜黑豆、小番茄、墨西哥辣椒片(小辣)、玉子燒（+NT$ 15）",
    "usedByCount": 1
  },
  {
    "id": "poke-opt-extra",
    "name": "加購配料",
    "rule": "多選 · 可加購",
    "optionsText": "素干貝杏鮑菇、素蝦仁、招牌薯泥（各 +NT$ 30）；一般配菜每份 +NT$ 20、玉子燒 +NT$ 35；學生餐以洋地瓜取代玉子燒及墨西哥辣椒片",
    "usedByCount": 10
  },
  {
    "id": "poke-opt-sauce",
    "name": "醬料選擇",
    "rule": "單選 · 必選（咖哩餐使用暖咖哩醬）",
    "optionsText": "柚香和風醬、芥末和風醬、胡麻醬、凱撒醬、泰式辣美乃滋(小辣)、百香果優格醬、初榨橄欖油(無味道)、不要醬料；可選醬料少一點、醬料另外放",
    "usedByCount": 8
  },
  {
    "id": "poke-opt-sprinkle",
    "name": "撒料選擇",
    "rule": "單選 · 必選",
    "optionsText": "香鬆、帕馬森起司、七味粉、海苔粉、黑白芝麻、不要撒料",
    "usedByCount": 10
  },
  {
    "id": "poke-opt-beverage",
    "name": "餐後飲料甜點",
    "rule": "單選 · 必選",
    "optionsText": "冷泡麥茶、冷泡綠茶、天仁茗茶-茉香綠茶(熱)、天仁茗茶-淳品紅茶(熱)、紅豆湯(熱)、不要飲料甜點；蘋果果醋、南非國寶茶(熱)（各 +NT$ 10）；冰／熱美式咖啡（+NT$ 30）；冰／熱拿鐵、冰／熱巧克力歐蕾（+NT$ 50）",
    "usedByCount": 10
  },
  {
    "id": "poke-opt-coffee-type",
    "name": "咖啡種類",
    "rule": "單選 · 必選",
    "optionsText": "黑咖啡（+NT$ 0）、拿鐵、摩卡、巧克力歐蕾（各 +NT$ 20）",
    "usedByCount": 1
  },
  {
    "id": "poke-opt-coffee-temperature",
    "name": "飲品做法",
    "rule": "單選 · 必選",
    "optionsText": "冰、熱",
    "usedByCount": 1
  }
];

// 訂單範例沿用菜單名稱及基本價格，避免各頁重複維護。
export function createMenuOrderItem(menuItemId, qty) {
  const item = INITIAL_MENU_ITEMS.find((entry) => entry.id === menuItemId);
  if (!item) throw new Error(`Unknown menu item: ${menuItemId}`);
  return { menuItemId: item.id, name: item.name, qty, unitPrice: item.price };
}

export const INITIAL_ORDERS = [
  {
    id: '#042', type: '內用', target: 'A3 桌',
    items: [createMenuOrderItem('poke-custom-poke', 1), createMenuOrderItem('poke-chicken-leg', 1)],
    note: '備註：波奇飯不要加玉米粒，醬料另放',
    orderTime: '18:24', waitText: '18:24 下單 · 已等待 4 分鐘',
    paymentStatus: '未付款', status: 'pending',
  },
  {
    id: '#041', type: '外帶', target: '陳小姐',
    items: [createMenuOrderItem('poke-steak', 2), createMenuOrderItem('poke-coffee', 2)],
    orderTime: '18:22', waitText: '18:22 下單 · 預計 18:45 取餐',
    paymentStatus: '已付款', paymentMethod: 'LINE Pay', status: 'pending',
  },
  {
    id: '#040', type: '內用', target: 'B1 桌',
    items: [createMenuOrderItem('poke-curry', 1), createMenuOrderItem('poke-coffee', 1)],
    orderTime: '18:19', waitText: '18:19 下單 · 已等待 9 分鐘',
    paymentStatus: '未付款', status: 'pending',
  },
  {
    id: '#039', type: '內用', target: 'A1 桌（追加）',
    items: [createMenuOrderItem('poke-seafood', 1), createMenuOrderItem('poke-coffee', 1)],
    orderTime: '18:14', waitText: '18:14 接單 · 製作 14 分鐘',
    paymentStatus: '未付款', status: 'making',
  },
  {
    id: '#038', type: '外帶', target: '林先生',
    items: [createMenuOrderItem('poke-chicken-leg', 2)], note: '備註：醬料另外裝',
    orderTime: '18:10', waitText: '18:10 接單 · 預計 18:35 取餐',
    paymentStatus: '已付款', paymentMethod: 'LINE Pay', status: 'making',
  },
  {
    id: '#037', type: '外帶', target: '張小姐',
    items: [createMenuOrderItem('poke-tuna', 2), createMenuOrderItem('poke-coffee', 1)],
    orderTime: '18:02', waitText: '18:25 已備妥 · 0912-345-678',
    paymentStatus: '已付款', paymentMethod: '信用卡感應', status: 'ready',
  },
  {
    id: '#036', type: '內用', target: 'B2 桌',
    items: [createMenuOrderItem('poke-pork', 2), createMenuOrderItem('poke-chicken-breast', 1)],
    orderTime: '17:58', waitText: '18:23 已送餐 · 用餐中',
    paymentStatus: '未付款', status: 'ready',
  },
  {
    id: '#035', type: '內用', target: 'A2 桌',
    items: [createMenuOrderItem('poke-custom-poke', 2), createMenuOrderItem('poke-steak', 1), createMenuOrderItem('poke-coffee', 1)],
    orderTime: '17:20', waitText: '已完成', paymentStatus: '已付款',
    paymentMethod: 'LINE Pay', status: 'completed', completedAt: '2026/12/10 18:05',
  },
  {
    id: '#034', type: '外帶', target: '外帶自取',
    items: [createMenuOrderItem('poke-tofu', 1), createMenuOrderItem('poke-coffee', 1)],
    orderTime: '17:15', waitText: '已完成', paymentStatus: '已付款',
    paymentMethod: '現金', status: 'completed', completedAt: '2026/12/10 17:48',
  },
].map((order) => ({
  ...order,
  total: order.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0),
}));

export const INITIAL_RESERVATIONS = [
  {
    id: 'res-1',
    time: '18:10',
    date: '2026-12-10',
    urgencyText: '已逾時 18 分鐘',
    urgencyTone: 'danger',
    customerName: '王志明 先生',
    phone: '0918-223-456',
    guests: 4,
    table: 'B3 桌',
    note: '需要兒童座椅 × 1 · 無訂金',
    status: '已逾時',
  },
  {
    id: 'res-2',
    time: '18:30',
    date: '2026-12-10',
    urgencyText: '2 分鐘後到店',
    urgencyTone: 'info',
    customerName: '林雅婷 小姐',
    phone: '0922-887-110',
    guests: 2,
    table: '待安排',
    note: '希望靠窗座位 · 訂金 NT$ 500',
    status: '即將到店',
  },
  {
    id: 'res-3',
    time: '18:45',
    date: '2026-12-10',
    urgencyText: '17 分鐘後到店',
    urgencyTone: 'info',
    customerName: '陳建宏 先生',
    phone: '0933-445-901',
    guests: 6,
    table: 'C1 桌',
    note: '慶生聚餐 · 訂金 NT$ 1,000',
    status: '即將到店',
  },
  {
    id: 'res-4',
    time: '19:30',
    date: '2026-12-10',
    customerName: '黃品妍 小姐',
    phone: '0955-112-334',
    guests: 3,
    table: 'A2 桌',
    note: '無特殊需求 · 無訂金',
    status: '已確認',
  },
  {
    id: 'res-5',
    time: '17:45',
    date: '2026-12-10',
    customerName: '張家豪 先生',
    phone: '0910-778-899',
    guests: 2,
    table: 'A1 桌',
    note: '已入座點餐',
    status: '已報到',
    actionNote: '17:48 已入座',
  },
];

export const INITIAL_PREORDERS = [
  {
    id: 'pre-1',
    pickupTime: '18:45',
    urgencyText: '17 分鐘後取餐',
    customerName: '吳思穎 小姐',
    phone: '0966-123-789',
    items: [createMenuOrderItem('poke-steak', 3), createMenuOrderItem('poke-chicken-breast', 2)],
    paymentStatus: '已付款',
    status: '製作中',
  },
  {
    id: 'pre-2',
    pickupTime: '19:15',
    customerName: '鄭宇軒 先生',
    phone: '0972-554-120',
    items: [createMenuOrderItem('poke-chicken-leg', 4), createMenuOrderItem('poke-coffee', 4)],
    paymentStatus: '未付款',
    status: '待確認',
  },
  {
    id: 'pre-3',
    pickupTime: '19:40',
    customerName: '許家瑜 小姐',
    phone: '0988-331-204',
    items: [createMenuOrderItem('poke-tofu', 2), createMenuOrderItem('poke-coffee', 2)],
    paymentStatus: '已付款',
    status: '待確認',
  },
].map((order) => ({
  ...order,
  itemsSummary: order.items.map((item) => `${item.name} × ${item.qty}`).join('、'),
  total: order.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0),
}));

export const INITIAL_INVENTORY = [
  {
    id: 'inv-1',
    name: '紫甘藍絲',
    category: '生鮮蔬果',
    stock: 600,
    unit: 'g',
    safetyStock: 1500,
    updatedAt: '12/10 17:30',
    status: '庫存不足',
  },
  {
    id: 'inv-2',
    name: '毛豆仁',
    category: '生鮮蔬果',
    stock: 350,
    unit: 'g',
    safetyStock: 800,
    updatedAt: '12/10 16:10',
    status: '庫存不足',
  },
  {
    id: 'inv-3',
    name: '鮮奶',
    category: '乳製品與乾貨',
    stock: 4,
    unit: 'L',
    safetyStock: 3,
    updatedAt: '12/10 09:00',
    status: '即期提醒',
    expiryNote: '將於 3 日內到期',
  },
  {
    id: 'inv-4',
    name: '去骨雞腿排',
    category: '肉品海鮮',
    stock: 18,
    unit: '片',
    safetyStock: 25,
    updatedAt: '12/10 14:20',
    status: '庫存不足',
  },
  {
    id: 'inv-5',
    name: '白米',
    category: '乳製品與乾貨',
    stock: 16,
    unit: 'kg',
    safetyStock: 8,
    updatedAt: '12/09 19:00',
    status: '正常',
  },
  {
    id: 'inv-6',
    name: '中烘培濃縮咖啡豆',
    category: '飲品原料',
    stock: 12,
    unit: '磅',
    safetyStock: 5,
    updatedAt: '12/09 10:15',
    status: '正常',
  },
];

export const INITIAL_PURCHASE_ORDERS = [
  {
    id: '#PO-1211',
    supplier: '鮮蔬農產行',
    itemsSummary: '紫甘藍絲 3 kg、綜合生菜 5 kg',
    total: 4200,
    arrivalStatus: '採購途中',
    paymentStatus: '未付款',
    targetItemId: 'inv-1',
    addQty: 3000,
  },
  {
    id: '#PO-1212',
    supplier: '大安肉品批發',
    itemsSummary: '去骨雞腿排 50 片',
    total: 3500,
    arrivalStatus: '採購途中',
    paymentStatus: '已付款',
    targetItemId: 'inv-4',
    addQty: 50,
  },
  {
    id: '#PO-1210',
    supplier: '日常食材供應商',
    itemsSummary: '白米 20 kg、咖哩醬 6 罐',
    total: 6800,
    arrivalStatus: '已入庫',
    paymentStatus: '已付款',
  },
];

export const INITIAL_SUPPLIERS = [
  {
    id: 'sup-1',
    name: '鮮蔬農產行',
    contact: '蔡先生',
    phone: '02-2701-8890',
    supplyItems: '紫甘藍、綜合生菜、小黃瓜',
  },
  {
    id: 'sup-2',
    name: '大安肉品批發',
    contact: '劉小姐',
    phone: '02-2755-3321',
    supplyItems: '去骨雞腿排、冷藏肉品',
  },
  {
    id: 'sup-3',
    name: '日常食材供應商',
    contact: '陳經理',
    phone: '02-2541-9012',
    supplyItems: '白米、咖哩醬、毛豆仁、鮮奶',
  },
];

export const INITIAL_INVENTORY_LOGS = [
  {
    id: 'log-1',
    time: '12/10 17:30',
    itemName: '紫甘藍絲',
    type: '盤點調整',
    deltaText: '-400 g',
    note: '晚餐前備料領用',
  },
  {
    id: 'log-2',
    time: '12/10 09:30',
    itemName: '白米',
    type: '採購入庫',
    deltaText: '+20 kg',
    note: '採購單 #PO-1210 到貨',
  },
];

export const INITIAL_TRANSACTIONS = [
  {
    id: 'tx-1',
    time: '18:05',
    type: '訂單收入',
    summary: '內用 A2 桌結帳（#035）',
    method: 'LINE Pay',
    amount: INITIAL_ORDERS.find((order) => order.id === '#035').total,
  },
  {
    id: 'tx-2',
    time: '15:30',
    type: '採購付款',
    summary: '日常食材供應商 — 白米與咖哩醬採購單 #PO-1210',
    method: '銀行轉帳',
    amount: -6800,
  },
  {
    id: 'tx-3',
    time: '14:15',
    type: '退款',
    summary: '外帶訂單 #021 退餐退款（顧客取消）',
    method: 'LINE Pay',
    amount: -420,
  },
  {
    id: 'tx-4',
    time: '10:40',
    type: '日常支出',
    summary: '外帶紙盒與紙袋補貨',
    method: '門市零用金',
    amount: -2820,
  },
];

export const INITIAL_SETTINGS = {
  name: '鮮甜日嚐 · 台北大安店',
  phone: '02-2701-5566',
  address: '台北市大安區仁愛路四段 112 巷 18 號 1 樓',
  notice: '自由配波奇飯、暖咖哩與多款招牌碗餐，主食、醬料與撒料依喜好搭配。學生優惠需出示學生證。',
  onlineOrderingEnabled: true,
  allowDineIn: true,
  allowTakeout: true,
  requireManualAccept: true,
  minSpend: 200,
  serviceFeePercent: 0,
  onlineBookingEnabled: true,
  bookingAdvanceDays: 30,
  bookingIntervalMins: 15,
  bookingHoldMins: 15,
  acceptCash: true,
  acceptLinePay: true,
  acceptCard: true,
  clientTheme: 'green',
  showThumbnails: true,
  showRecommended: true,
};

// 與點餐頁一致的選項；以結構化資料管理，不再從顯示文字讀取規則。
const choices = (entries) => entries.map((entry, index) => ({
  id: `choice-${index + 1}`, name: Array.isArray(entry) ? entry[0] : entry,
  price: Array.isArray(entry) ? entry[1] : 0, defaultQuantity: 0,
}));
const group = (id, name, entries, selectionType = 'single', required = true, extra = {}) => ({
  id: `poke-opt-${id}`, name, selectionType, required, min: required ? 1 : 0,
  max: selectionType === 'single' ? 1 : null, maxPerOption: selectionType === 'quantity' ? 10 : 1,
  options: choices(entries), ...extra,
});
export const SIDE_NAMES = ['高麗菜絲', '紫甘藍絲', '紅蘿蔔絲', '花椰菜', '水煮蛋', '毛豆仁', '鷹嘴豆', '小黃瓜丁', '豆干', '玉米粒', '三色彩椒(紅綠黃)', '韓式泡菜(小辣)', '醋拌黑木耳', '海帶絲', '日式蜜黑豆', '小番茄', '墨西哥辣椒片(小辣)'];
export const STRUCTURED_OPTION_GROUPS = [
  group('base', '主食選擇', ['白飯', '糙米飯', ['白飯＋生菜', 5], ['糙米飯＋生菜', 5], ['新鮮生菜', 10], '不要澱粉及生菜']),
  group('rice-request', '主食特殊需求', ['飯多', '飯少'], 'single', false),
  group('protein', '加購蛋白質', [['香嫩板腱牛排', 140], ['炙燒和風里肌豬', 100], ['香煎雞腿排', 100], ['脆甜蝦仁', 80], ['素干貝杏鮑菇及素蝦仁', 80], ['舒肥雞胸', 60], ['豆腐', 40]], 'quantity', false),
  group('combo', '套餐加購', [['炙燒牛排+豬排', 240], ['舒肥雞胸+脆甜蝦仁', 130], ['舒肥雞胸+豆腐', 90]], 'quantity', false),
  group('toppings', '自由配配菜', [...SIDE_NAMES, ['玉子燒', 15]], 'quantity', true, { min: 6, max: 6, maxPerOption: 2 }),
  group('extra', '加購配料', [['素干貝杏鮑菇', 30], ['素蝦仁', 30], ['招牌薯泥', 30], ...SIDE_NAMES.map((name) => [name, 20]), ['玉子燒', 35]], 'quantity', false),
  group('sauce', '醬料選擇', ['柚香和風醬', '芥末和風醬', '胡麻醬', '凱撒醬', '泰式辣美乃滋(小辣)', '百香果優格醬', '初榨橄欖油', '不要醬料']),
  group('sauce-request', '醬料需求', ['少醬', '另外放'], 'multiple', false),
  group('sprinkle', '撒料選擇', ['香鬆', '帕馬森起司', '七味粉', '海苔粉', '黑白芝麻', '不要撒料']),
  group('beverage', '餐後飲料甜點', ['冷泡麥茶', '冷泡綠茶', '天仁茗茶-茉香綠茶(熱)', '天仁茗茶-淳品紅茶(熱)', ['蘋果果醋', 10], ['南非國寶茶(熱)', 10], '紅豆湯(熱)', ['冰美式咖啡', 30], ['熱美式咖啡', 30], ['冰拿鐵', 50], ['熱拿鐵', 50], ['冰巧克力歐蕾', 50], ['熱巧克力歐蕾', 50], '不要飲料甜點']),
  group('coffee-type', '咖啡種類', [['拿鐵', 20], ['摩卡', 20], ['巧克力歐蕾', 20], '黑咖啡']),
  group('coffee-temperature', '飲品做法', ['熱', '冰']),
];

for (const [id, optionName] of [['base', '白飯'], ['sauce', '不要醬料'], ['sprinkle', '不要撒料'], ['beverage', '不要飲料甜點']]) {
  const option = STRUCTURED_OPTION_GROUPS.find((g) => g.id === `poke-opt-${id}`).options.find((o) => o.name === optionName);
  option.defaultQuantity = 1;
}

export const cloneGroup = (value) => structuredClone(value);
export const emptyGroup = () => ({ id: crypto.randomUUID(), name: '', selectionType: 'single', required: true, min: 1, max: 1, maxPerOption: 1, options: [{ id: crypto.randomUUID(), name: '', price: 0, defaultQuantity: 0 }] });
export const resolveGroup = (entry, groups) => entry.override || groups.find((g) => g.id === entry.groupId);
export function describeRule(g) {
  if (g.selectionType === 'fixed') return '固定搭配 · 已包含';
  const type = { single: '單選', multiple: '複選', quantity: '可選份數' }[g.selectionType];
  return `${type} · ${g.required ? '必選' : '選填'}${g.min > 1 ? ` · 至少 ${g.min} 份` : ''}${g.max && g.selectionType !== 'single' ? ` · 最多 ${g.max} 份` : ''}${g.selectionType === 'quantity' ? ` · 每項最多 ${g.maxPerOption} 份` : ''}`;
}

export function validateGroup(g) {
  if (!g.name.trim()) return '請填寫規格名稱。';
  if (!g.options.length) return `「${g.name}」至少需要一個選項。`;
  const names = g.options.map((o) => o.name.trim());
  if (names.some((name) => !name)) return `「${g.name}」有尚未填寫名稱的選項。`;
  if (new Set(names).size !== names.length) return `「${g.name}」的選項名稱不可重複。`;
  if (g.options.some((o) => !Number.isFinite(o.price) || o.price < 0 || !Number.isInteger(o.defaultQuantity) || o.defaultQuantity < 0)) return `「${g.name}」的加價及預選份數需為有效的非負數。`;
  if (!Number.isInteger(g.min) || g.min < 0 || (g.required && g.min < 1) || (g.max !== null && (!Number.isInteger(g.max) || g.max < Math.max(1, g.min))) || !Number.isInteger(g.maxPerOption) || g.maxPerOption < 1) return `「${g.name}」的選擇份數上限不可少於下限。`;
  const capacity = g.options.length * (g.selectionType === 'quantity' ? g.maxPerOption : 1);
  if (g.selectionType !== 'fixed' && g.min > capacity) return `「${g.name}」的選項不足以滿足必選份數。`;
  const total = g.options.reduce((sum, o) => sum + o.defaultQuantity, 0);
  if (g.selectionType !== 'fixed' && ((g.max !== null && total > g.max) || g.options.some((o) => o.defaultQuantity > (g.selectionType === 'quantity' ? g.maxPerOption : 1)))) return `「${g.name}」的預選份數超過上限。`;
  return '';
}

export function defaultCustomization(item, groups) {
  const isCoffee = item.id === 'poke-coffee';
  const isCurry = ['poke-curry', 'poke-student-curry'].includes(item.id);
  const isCustom = item.id === 'poke-custom-poke';
  const ids = isCoffee ? ['coffee-type', 'coffee-temperature'] : ['base', 'rice-request', 'protein', 'combo', ...(isCustom ? ['toppings'] : []), 'extra', ...(!isCurry ? ['sauce', 'sauce-request'] : []), 'sprinkle', 'beverage'];
  const entries = ids.map((id) => ({ groupId: `poke-opt-${id}` })).filter((e) => groups.some((g) => g.id === e.groupId));
  if (isCurry) {
    const protein = entries.find((e) => e.groupId === 'poke-opt-protein');
    if (protein) { protein.override = cloneGroup(resolveGroup(protein, groups)); protein.override.options[0].price = 160; }
    if (item.id === 'poke-student-curry') {
      const extra = entries.find((e) => e.groupId === 'poke-opt-extra');
      if (extra) {
        extra.override = cloneGroup(resolveGroup(extra, groups));
        extra.override.options = extra.override.options.filter((o) => !['玉子燒', '墨西哥辣椒片(小辣)'].includes(o.name));
        extra.override.options.push({ id: 'student-sweet-potato', name: '洋地瓜', price: 20, defaultQuantity: 0 });
      }
    }
  }
  if (!isCoffee && !isCustom) {
    const fixed = group('included', '固定搭配（已包含）', isCurry ? ['水煮蛋', '暖咖哩醬'] : ['紫甘藍絲', '毛豆仁', '鷹嘴豆', '小黃瓜丁', '玉米粒', '醋拌黑木耳'], 'fixed', false);
    fixed.id = `included-${item.id}`;
    fixed.options.forEach((o) => { o.defaultQuantity = 1; });
    entries.splice(4, 0, { groupId: fixed.id, override: fixed });
  }
  return entries;
}

export function upgradeCustomization(saved, legacyGroups) {
  if (saved.customizationVersion === 1) return saved;
  const groups = (saved.optionGroups || []).map((old) => {
    if (Array.isArray(old.options)) return old;
    const seed = STRUCTURED_OPTION_GROUPS.find((g) => g.id === old.id);
    const legacy = legacyGroups.find((g) => g.id === old.id);
    if (seed && old.optionsText === legacy?.optionsText && old.name === legacy?.name && old.rule === legacy?.rule) return cloneGroup(seed);
    // 保留使用者自行修改的舊選項，不以新範例覆蓋。
    return { ...emptyGroup(), id: old.id, name: old.name, selectionType: old.rule?.includes('單選') ? 'single' : 'multiple', required: false, min: 0, max: old.rule?.includes('單選') ? 1 : null,
      options: choices((old.optionsText || '').split('、').filter(Boolean).map((text) => [text.replace(/（\+NT\$\s*\d+）/g, ''), Number(text.match(/\+NT\$\s*(\d+)/)?.[1] || 0)])) };
  });
  for (const seed of STRUCTURED_OPTION_GROUPS) if (!groups.some((g) => g.id === seed.id)) groups.push(cloneGroup(seed));
  return { ...saved, customizationVersion: 1, optionGroups: groups,
    menuItems: (saved.menuItems || []).map((item) => ({ ...item, customization: item.customization ?? (item.id.startsWith('poke-') ? defaultCustomization(item, groups) : []) })) };
}

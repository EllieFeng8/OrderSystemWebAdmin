import { PageLayout } from '../layouts/PageLayout';
import { TableLayout } from '../layouts/TableLayout';
import { ContentPanel } from '../layouts/ContentPanel';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  EyeOff,
  MinusCircle,
  Plus,
  Search,
  SearchX,
  UploadCloud,
  X,
} from 'lucide-react';
import { DishThumbnail } from '../components/DishThumbnail';
import { useStore } from '../context/StoreContext';
import { CategoriesPanel } from '../components/CategoriesPanel';
import { SharedOptionsPanel } from '../components/SharedOptionsPanel';
import { ProductCustomizationEditor } from '../components/ProductCustomizationEditor';
import { ProductImageInput } from '../components/ProductImageInput';
import { cloneGroup, resolveGroup, validateGroup } from '../data/menuCustomization';

export function MenuPage() {
  const {
    menuItems,
    categories,
    optionGroups,
    hasUnpublishedDraft,
    menuPublishedAt,
    menuInitialStatusFilter,
    setMenuInitialStatusFilter,
    toggleMenuItemSoldOut,
    batchUpdateMenuStatus,
    saveMenuItem,
    duplicateMenuItem,
    publishMenu,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState('items');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState(menuInitialStatusFilter || 'all');
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    if (menuInitialStatusFilter && menuInitialStatusFilter !== 'all') {
      setStatusFilter(menuInitialStatusFilter);
      setMenuInitialStatusFilter('all');
    }
  }, [menuInitialStatusFilter, setMenuInitialStatusFilter]);

  // Product dialog state
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const productDialogRef = useRef(null);

  useEffect(() => {
    if (!productDialogOpen) return;

    const dialog = productDialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [productDialogOpen]);
  const [editingItemId, setEditingItemId] = useState(undefined);
  const [formName, setFormName] = useState('');
  const [formCat, setFormCat] = useState(categories[0]?.name || '');
  const [formTag, setFormTag] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPrice, setFormPrice] = useState(340);
  const [formSalePrice, setFormSalePrice] = useState('');
  const [formLimit, setFormLimit] = useState('30');
  const [formRemain, setFormRemain] = useState('12');
  const [formImage, setFormImage] = useState(undefined);
  const [formCustomization, setFormCustomization] = useState([]);
  const [formError, setFormError] = useState('');
  const [imageBusy, setImageBusy] = useState(false);

  useEffect(() => {
    if (categoryFilter !== 'all' && !categories.some((c) => c.key === categoryFilter)) setCategoryFilter('all');
  }, [categories, categoryFilter]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q);
      const matchCat = categoryFilter === 'all' || item.categoryKey === categoryFilter;
      const matchSt = statusFilter === 'all' || item.status === statusFilter;
      return matchQ && matchCat && matchSt;
    });
  }, [menuItems, searchQuery, categoryFilter, statusFilter]);

  const allSelected =
    filteredItems.length > 0 && filteredItems.every((i) => selectedIds.includes(i.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredItems.map((i) => i.id));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBatch = (action) => {
    if (selectedIds.length === 0) {
      showToast('請先勾選至少一項商品');
      return;
    }
    batchUpdateMenuStatus(selectedIds, action === '上架' ? '供應中' : '已下架');
    setSelectedIds([]);
  };

  const openProductDialog = (item) => {
    setFormError('');
    setImageBusy(false);
    setFormCustomization(cloneGroup(item?.customization || []));
    if (item) {
      setEditingItemId(item.id);
      setFormName(item.name);
      setFormCat(item.category);
      setFormTag(item.tag);
      setFormDesc(item.description);
      setFormPrice(item.price);
      setFormSalePrice(item.salePrice ? String(item.salePrice) : '');
      setFormLimit(item.limit !== null ? String(item.limit) : '');
      setFormRemain(item.remaining !== null ? String(item.remaining) : '');
      setFormImage(item.image);
    } else {
      setEditingItemId(undefined);
      setFormName('');
      setFormCat(categories[0]?.name || '');
      setFormTag('店長推薦');
      setFormDesc('');
      setFormPrice(280);
      setFormSalePrice('');
      setFormLimit('30');
      setFormRemain('30');
      setFormImage(undefined);
    }
    setProductDialogOpen(true);
  };

  const handleSaveItem = (e) => {
    e.preventDefault();
    const catObj = categories.find((c) => c.name === formCat);
    if (imageBusy) return;
    if (!formName.trim()) return setFormError('請填寫商品名稱。');
    if (!catObj) return setFormError('請先到「商品分類」新增分類，再建立商品。');
    for (const entry of formCustomization) {
      const group = resolveGroup(entry, optionGroups);
      if (!group) return setFormError('部分共用規格已不存在，請重新選擇。');
      const error = validateGroup(group);
      if (error) return setFormError(error);
    }
    const limitNum = formLimit.trim() === '' ? null : Math.max(0, Number(formLimit));
    const remainNum = formRemain.trim() === '' ? null : Math.max(0, Number(formRemain));

    const result = saveMenuItem({
      id: editingItemId,
      name: formName.trim(),
      category: catObj.name,
      categoryKey: catObj.key,
      tag: formTag.trim() || '常態供應',
      description: formDesc.trim(),
      price: Math.max(0, Number(formPrice)),
      salePrice: formSalePrice.trim() ? Number(formSalePrice) : undefined,
      limit: limitNum,
      remaining: remainNum,
      status: remainNum === 0 && limitNum !== null ? '已售完' : '供應中',
      image: formImage,
      customization: formCustomization,
      recommended: formTag.includes('推薦'),
    });
    if (!result.ok) return setFormError(result.error);
    setProductDialogOpen(false);
  };

  return (
    <PageLayout
      title="菜單管理"
      description="管理商品資訊、分類排序、共用規格加購與即時供應狀態"
      notice="原型範例資料：菜單與庫存數值為模擬數據，尚未串接正式後端 API。"
      status={hasUnpublishedDraft
        ? '有未發布的菜單草稿（請點擊「發布菜單」同步至客戶端）'
        : `客戶端菜單狀態：已同步（${menuPublishedAt}）`}
      actions={
        <div className="flex flex-wrap items-center gap-space-3">
          <button
            type="button"
            onClick={publishMenu}
            className="inline-flex items-center justify-center gap-space-2 h-10 px-space-4 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-lg hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus transition-colors duration-state-change whitespace-nowrap"
          >
            <UploadCloud className="w-4 h-4" aria-hidden="true" />
            <span>發布菜單</span>
          </button>

          <button
            type="button"
            onClick={() => openProductDialog()}
            className="inline-flex items-center justify-center gap-space-2 h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>新增商品</span>
          </button>
        </div>
      }
    >

      {/* Sub-navigation Tabs */}
      <div role="tablist" aria-label="菜單管理分頁" className="flex items-center gap-space-2 border-b border-border overflow-x-auto">
        {[
          { key: 'items', label: `商品清單（${menuItems.length}）` },
          { key: 'categories', label: `商品分類（${categories.length}）` },
          { key: 'options', label: `共用規格與加購（${optionGroups.length}）` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-space-4 py-space-3 border-b-2 transition-colors duration-state-change whitespace-nowrap ${
              activeTab === tab.key
                ? 'border-primary-solid text-on-surface font-label text-label-lg'
                : 'border-transparent text-text-secondary hover:text-on-surface font-label text-label-md'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Panel 1: 商品清單 */}
      {activeTab === 'items' && (
        <ContentPanel role="tabpanel">
          {/* FilterBar */}
          <div className="bg-surface border border-border rounded-lg p-space-4 flex flex-col lg:flex-row lg:items-center justify-between gap-space-3">
            <div className="flex flex-wrap items-center gap-space-3 flex-1">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search
                  className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="搜尋商品名稱或分類"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜尋商品名稱或標籤..."
                  className="w-full h-10 pl-9 pr-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md placeholder:text-text-muted focus:border-focus focus:ring-focus"
                />
              </div>

              <select
                aria-label="篩選商品分類"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
              >
                <option value="all">全部分類</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.key}>{category.name}</option>
                ))}
              </select>

              <select
                aria-label="篩選供應狀態"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
              >
                <option value="all">全部狀態</option>
                <option value="供應中">供應中</option>
                <option value="已售完">已售完</option>
                <option value="已下架">已下架</option>
              </select>
            </div>

            {/* Batch Actions */}
            <div className="flex flex-wrap items-center gap-space-2">
              <span className="font-label text-label-sm text-text-muted tabular-nums">
                已選取 {selectedIds.length} 項
              </span>
              <button
                type="button"
                onClick={() => handleBatch('上架')}
                className="inline-flex items-center justify-center h-9 px-space-3 rounded-md bg-surface text-on-surface border border-border hover:bg-surface-hover font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
              >
                批次上架
              </button>
              <button
                type="button"
                onClick={() => handleBatch('下架')}
                className="inline-flex items-center justify-center h-9 px-space-3 rounded-md bg-surface text-on-surface border border-border hover:bg-surface-hover font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
              >
                批次下架
              </button>
            </div>
          </div>

          {/* Items Table */}
          <TableLayout>
            {filteredItems.length === 0 ? (
              <div className="p-space-10 flex flex-col items-center justify-center text-center gap-space-3">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-background text-text-muted">
                  <SearchX className="w-6 h-6" aria-hidden="true" />
                </span>
                <p className="font-title text-title-md text-on-surface">找不到符合條件的商品</p>
                <p className="font-body text-body-md text-text-muted">
                  請調整搜尋關鍵字或清除目前篩選條件
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCategoryFilter('all');
                    setStatusFilter('all');
                  }}
                  className="inline-flex items-center justify-center h-9 px-space-4 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-md hover:bg-surface-hover"
                >
                  清除篩選條件
                </button>
              </div>
            ) : (
              <table className="w-full border-collapse text-left min-w-[860px]">
                <thead>
                  <tr className="border-b border-border bg-background/60">
                    <th scope="col" className="py-space-3 px-space-4 w-12">
                      <input
                        type="checkbox"
                        aria-label="全選商品"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 rounded border-control-border text-primary-solid focus:ring-focus"
                      />
                    </th>
                    <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                      商品資訊
                    </th>
                    <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                      分類
                    </th>
                    <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right">
                      售價
                    </th>
                    <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right">
                      剩餘供應
                    </th>
                    <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-28">
                      狀態
                    </th>
                    <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right w-56">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredItems.map((item) => {
                    const isSoldOut = item.status === '已售完';
                    const isOff = item.status === '已下架';
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-surface-hover transition-colors duration-state-change"
                      >
                        <td className="py-space-3 px-space-4">
                          <input
                            type="checkbox"
                            aria-label={`選取${item.name}`}
                            checked={selectedIds.includes(item.id)}
                            onChange={() => toggleSelectRow(item.id)}
                            className="w-4 h-4 rounded border-control-border text-primary-solid focus:ring-focus"
                          />
                        </td>
                        <td className="py-space-3 px-space-4">
                          <div className="flex items-center gap-space-3">
                            <DishThumbnail
                              src={item.image}
                              alt={item.name}
                              dimmed={isSoldOut || isOff}
                            />
                            <div className="flex flex-col gap-0.5">
                              <span
                                className={`font-body text-body-md ${
                                  isOff ? 'text-text-secondary' : 'text-on-surface'
                                }`}
                              >
                                {item.name}
                              </span>
                              <span className="font-label text-label-sm text-text-muted">
                                {item.tag}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary">
                          {item.category}
                        </td>
                        <td
                          className={`py-space-3 px-space-4 font-body text-body-md text-right tabular-nums whitespace-nowrap ${
                            isOff ? 'text-text-secondary' : 'text-on-surface'
                          }`}
                        >
                          NT$ {item.price}{item.priceFrom ? ' 起' : ''}
                        </td>
                        <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary text-right tabular-nums whitespace-nowrap">
                          {item.limit !== null ? `${item.remaining ?? 0} / ${item.limit}` : isOff ? '—' : '不限量'}
                        </td>
                        <td className="py-space-3 px-space-4 w-28">
                          {item.status === '供應中' ? (
                            <span
                              role="status"
                              className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-success-bg text-success font-label text-label-sm whitespace-nowrap"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>供應中</span>
                            </span>
                          ) : item.status === '已售完' ? (
                            <span
                              role="status"
                              className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-disabled-bg text-text-secondary font-label text-label-sm whitespace-nowrap"
                            >
                              <MinusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>已售完</span>
                            </span>
                          ) : (
                            <span
                              role="status"
                              className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-disabled-bg text-text-secondary font-label text-label-sm whitespace-nowrap"
                            >
                              <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>已下架</span>
                            </span>
                          )}
                        </td>
                        <td className="py-space-3 px-space-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-space-2">
                            {isOff ? (
                              <button
                                type="button"
                                onClick={() => duplicateMenuItem(item.id)}
                                className="inline-flex items-center justify-center h-8 px-space-3 rounded-md bg-surface text-on-surface border border-border hover:bg-surface-hover font-label text-label-sm transition-colors duration-state-change"
                              >
                                複製
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => toggleMenuItemSoldOut(item.id)}
                                className={
                                  isSoldOut
                                    ? 'inline-flex items-center justify-center h-8 px-space-3 rounded-md bg-primary-light text-primary-solid font-label text-label-sm hover:bg-secondary/40 transition-colors duration-state-change'
                                    : 'inline-flex items-center justify-center h-8 px-space-3 rounded-md bg-surface text-warning border border-warning/40 hover:bg-warning-bg font-label text-label-sm transition-colors duration-state-change'
                                }
                              >
                                {isSoldOut ? '恢復供應' : '設為售完'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openProductDialog(item)}
                              className="inline-flex items-center justify-center h-8 px-space-3 rounded-md bg-surface text-on-surface border border-border hover:bg-surface-hover font-label text-label-sm transition-colors duration-state-change"
                            >
                              編輯
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </TableLayout>
        </ContentPanel>
      )}

      {activeTab === 'categories' && <CategoriesPanel />}
      {activeTab === 'options' && <SharedOptionsPanel />}

      {/* Edit / Add Product Dialog */}
      {productDialogOpen && (
        <dialog
          ref={productDialogRef}
          aria-modal="true"
          aria-labelledby="product-dialog-title"
          onCancel={() => setProductDialogOpen(false)}
          className="fixed inset-0 m-auto p-0 w-[calc(100%-2rem)] max-w-3xl max-h-[calc(100dvh-2rem)] overflow-hidden rounded-lg border border-border bg-surface text-on-surface shadow-xl backdrop:bg-on-surface/50"
        >
          <div className="flex max-h-[calc(100dvh-2rem-2px)] flex-col">
            <header className="px-space-4 sm:px-space-6 py-space-4 border-b border-border flex items-center justify-between gap-space-3 shrink-0">
              <h2 id="product-dialog-title" className="min-w-0 break-words font-title text-title-lg text-on-surface">
                {editingItemId ? `編輯商品：${formName}` : '新增商品'}
              </h2>
              <button
                type="button"
                onClick={() => setProductDialogOpen(false)}
                aria-label="關閉商品對話框"
                className="inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-md text-text-muted hover:bg-surface-hover hover:text-on-surface"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>

            <form
              className="flex min-h-0 flex-1 flex-col"
              onSubmit={handleSaveItem}
            >
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-space-4 sm:p-space-6 flex flex-col gap-space-6">
                <ProductImageInput value={formImage} onChange={setFormImage} onBusyChange={setImageBusy} />
                <fieldset className="flex flex-col gap-space-4">
                  <legend className="font-title text-title-md text-on-surface pb-space-2 border-b border-border w-full">
                    基本資訊
                  </legend>
                  <div className="flex flex-col gap-space-1.5">
                    <label htmlFor="item-name" className="font-label text-label-md text-on-surface">
                      商品名稱 <span className="text-danger">*</span>
                    </label>
                    <input
                      id="item-name"
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="例如：招牌香煎雞腿碗"
                      className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-4">
                    <div className="flex flex-col gap-space-1.5">
                      <label htmlFor="item-cat" className="font-label text-label-md text-on-surface">
                        所屬分類 <span className="text-danger">*</span>
                      </label>
                      <select
                        id="item-cat"
                        required
                        value={formCat}
                        onChange={(e) => setFormCat(e.target.value)}
                        className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                      >
                        {!categories.length && <option value="">請先新增分類</option>}
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-space-1.5">
                      <label htmlFor="item-tag" className="font-label text-label-md text-on-surface">
                        推薦／飲食標示
                      </label>
                      <input
                        id="item-tag"
                        type="text"
                        value={formTag}
                        onChange={(e) => setFormTag(e.target.value)}
                        className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-space-1.5">
                    <label htmlFor="item-desc" className="font-label text-label-md text-on-surface">
                      商品描述
                    </label>
                    <textarea
                      id="item-desc"
                      rows={2}
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      className="p-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                    />
                  </div>
                </fieldset>

                <fieldset className="flex flex-col gap-space-4">
                  <legend className="font-title text-title-md text-on-surface pb-space-2 border-b border-border w-full">
                    價格設定（NT$）
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-4">
                    <div className="flex flex-col gap-space-1.5">
                      <label htmlFor="item-price" className="font-label text-label-md text-on-surface">
                        售價 <span className="text-danger">*</span>
                      </label>
                      <input
                        id="item-price"
                        type="number"
                        min="0"
                        required
                        value={formPrice}
                        onChange={(e) => setFormPrice(Number(e.target.value))}
                        className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
                      />
                    </div>
                    <div className="flex flex-col gap-space-1.5">
                      <label htmlFor="item-sale" className="font-label text-label-md text-on-surface">
                        優惠價（選填）
                      </label>
                      <input
                        id="item-sale"
                        type="number"
                        min="0"
                        value={formSalePrice}
                        onChange={(e) => setFormSalePrice(e.target.value)}
                        placeholder="未設定"
                        className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
                      />
                    </div>
                  </div>
                </fieldset>

                <fieldset className="flex flex-col gap-space-4">
                  <legend className="font-title text-title-md text-on-surface pb-space-2 border-b border-border w-full">
                    供應設定
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-4">
                    <div className="flex flex-col gap-space-1.5">
                      <label htmlFor="item-limit" className="font-label text-label-md text-on-surface">
                        每日限量份數（留空表示不限量）
                      </label>
                      <input
                        id="item-limit"
                        type="number"
                        min="0"
                        value={formLimit}
                        onChange={(e) => setFormLimit(e.target.value)}
                        className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
                      />
                    </div>
                    <div className="flex flex-col gap-space-1.5">
                      <label htmlFor="item-remain" className="font-label text-label-md text-on-surface">
                        今日剩餘數量
                      </label>
                      <input
                        id="item-remain"
                        type="number"
                        min="0"
                        value={formRemain}
                        onChange={(e) => setFormRemain(e.target.value)}
                        className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
                      />
                    </div>
                  </div>
                </fieldset>

                <ProductCustomizationEditor value={formCustomization} onChange={setFormCustomization} optionGroups={optionGroups} />
              </div>
              {formError && <p role="alert" className="shrink-0 px-space-4 py-space-2 text-danger font-body text-body-md">{formError}</p>}
              <footer className="shrink-0 p-space-4 sm:px-space-6 border-t border-border flex items-center justify-end gap-space-3">
                <button
                  type="button"
                  onClick={() => setProductDialogOpen(false)}
                  className="inline-flex items-center justify-center h-10 px-space-4 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-lg hover:bg-surface-hover"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={imageBusy || !categories.length}
                  className="inline-flex items-center justify-center h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active disabled:bg-disabled-bg disabled:text-disabled-text"
                >
                  {imageBusy ? '照片處理中…' : '儲存草稿'}
                </button>
              </footer>
            </form>
          </div>
        </dialog>
      )}

    </PageLayout>
  );
}

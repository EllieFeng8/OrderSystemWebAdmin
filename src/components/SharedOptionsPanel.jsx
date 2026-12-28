import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { cloneGroup, describeRule, emptyGroup } from '../data/menuCustomization';
import { ContentPanel } from '../layouts/ContentPanel';
import { MenuDialog } from './MenuDialog';
import { OptionGroupEditor, menuPrimaryClass, menuSecondaryClass } from './OptionGroupEditor';

export function SharedOptionsPanel() {
  const { optionGroups, menuItems, saveOptionGroup, deleteOptionGroup } = useStore();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState('');
  const usage = (id) => menuItems.filter((item) => item.customization?.some((entry) => entry.groupId === id && !entry.override)).length;
  return <ContentPanel role="tabpanel">
    <div className="flex flex-wrap items-center justify-between gap-space-3">
      <p className="font-body text-body-md text-text-secondary">建立可重複使用的規格，再到商品內勾選。選項名稱、加價與預選內容都可逐項管理。</p>
      <button type="button" onClick={() => { setError(''); setEditing(emptyGroup()); }} className={menuPrimaryClass}><Plus className="w-4 h-4" aria-hidden="true" />新增共用規格</button>
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-space-4">
      {optionGroups.map((group) => <article key={group.id} className="min-w-0 bg-surface border border-border rounded-lg p-space-5 shadow-sm flex flex-col gap-space-4">
        <header className="flex flex-wrap items-start justify-between gap-space-3"><div className="min-w-0"><h2 className="font-title text-title-md break-words">{group.name}</h2><p className="font-label text-label-sm text-text-secondary">{describeRule(group)}</p></div><span className="font-label text-label-sm text-primary-solid bg-primary-light rounded-full px-space-2 py-space-1">{usage(group.id)} 項商品共用</span></header>
        <ul className="flex flex-wrap gap-space-2">{group.options.map((o) => <li key={o.id} className="max-w-full break-words rounded-md border border-border bg-background px-space-3 py-space-2 font-body text-body-md">{o.name}<span className="text-text-secondary tabular-nums"> · {o.price ? `+NT$ ${o.price.toLocaleString('zh-TW')}` : '不加價'}{o.defaultQuantity > 0 ? ` · 預選 ${o.defaultQuantity} 份` : ''}</span></li>)}</ul>
        <footer className="mt-auto flex flex-wrap justify-end gap-space-2 border-t border-border pt-space-3">
          <button type="button" aria-label={`刪除共用規格 ${group.name}`} className="min-h-10 px-space-3 text-danger rounded-md hover:bg-danger-bg" onClick={() => { setError(''); setDeleting(group); }}>刪除規格</button>
          <button type="button" aria-label={`編輯共用規格 ${group.name}`} className={menuSecondaryClass} onClick={() => { setError(''); setEditing(cloneGroup(group)); }}>編輯規格</button>
        </footer>
      </article>)}
    </div>
    {!optionGroups.length && <p className="rounded-lg border border-border bg-surface p-space-8 text-center text-text-muted">尚無共用規格，請先新增。</p>}
    {editing && <MenuDialog title={optionGroups.some((g) => g.id === editing.id) ? '編輯共用規格' : '新增共用規格'} onClose={() => setEditing(null)}>
      <form className="min-h-0 flex flex-col" onSubmit={(e) => { e.preventDefault(); const result = saveOptionGroup(editing); if (!result.ok) return setError(result.error); setEditing(null); }}>
        <div className="min-h-0 overflow-y-auto overscroll-contain p-space-4 sm:p-space-6 flex flex-col gap-space-4"><p className="font-body text-body-md text-text-secondary">儲存後將更新 {usage(editing.id)} 項使用共用設定的商品；單獨調整的商品會保留原設定。</p><OptionGroupEditor value={editing} onChange={setEditing} />{error && <p role="alert" className="text-danger font-body text-body-md">{error}</p>}</div>
        <footer className="shrink-0 border-t border-border p-space-4 flex justify-end gap-space-3"><button type="button" className={menuSecondaryClass} onClick={() => setEditing(null)}>取消</button><button type="submit" className={menuPrimaryClass}>儲存草稿</button></footer>
      </form>
    </MenuDialog>}
    {deleting && <MenuDialog title="刪除共用規格" onClose={() => setDeleting(null)}><div className="p-space-4 flex flex-col gap-space-4"><p className="font-body text-body-md">刪除「{deleting.name}」後，將從 {usage(deleting.id)} 項共用商品移除此規格。已單獨調整的商品會保留原設定。</p>{error && <p role="alert" className="text-danger">{error}</p>}<div className="flex justify-end gap-space-3"><button type="button" className={menuSecondaryClass} onClick={() => setDeleting(null)}>取消</button><button type="button" className="min-h-10 px-space-4 bg-danger text-on-danger rounded-md" onClick={() => { const result = deleteOptionGroup(deleting.id); if (!result.ok) return setError(result.error); setDeleting(null); }}>刪除規格</button></div></div></MenuDialog>}
  </ContentPanel>;
}

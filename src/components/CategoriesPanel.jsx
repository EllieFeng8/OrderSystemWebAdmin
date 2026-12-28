import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ContentPanel } from '../layouts/ContentPanel';
import { TableLayout } from '../layouts/TableLayout';
import { MenuDialog } from './MenuDialog';
import { menuInputClass, menuPrimaryClass, menuSecondaryClass } from './OptionGroupEditor';

export function CategoriesPanel() {
  const { categories, menuItems, saveCategory, deleteCategory } = useStore();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [name, setName] = useState('');
  const [targetId, setTargetId] = useState('');
  const [error, setError] = useState('');
  const count = (category) => menuItems.filter((item) => item.categoryKey === category.key).length;
  return <ContentPanel role="tabpanel">
    <div className="flex flex-wrap items-center justify-between gap-space-3">
      <p className="font-body text-body-md text-text-secondary">新增、編輯或刪除分類。有商品的分類可先將商品一起移至其他分類。</p>
      <button type="button" onClick={() => { setEditing({}); setName(''); setError(''); }} className={menuPrimaryClass}><Plus className="w-4 h-4" aria-hidden="true" />新增分類</button>
    </div>
    <TableLayout><table className="w-full min-w-[600px] text-left border-collapse">
      <thead className="bg-background/60 border-b border-border"><tr>{['排序', '分類名稱', '商品數', '客戶端顯示', '操作'].map((label) => <th key={label} scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">{label}</th>)}</tr></thead>
      <tbody className="divide-y divide-border">{categories.map((cat) => <tr key={cat.id} className="hover:bg-surface-hover font-body text-body-md">
        <td className="py-space-3 px-space-4 tabular-nums">{cat.order}</td><td className="py-space-3 px-space-4">{cat.name}</td><td className="py-space-3 px-space-4 tabular-nums">{count(cat)} 項</td><td className="py-space-3 px-space-4">{cat.visible ? '顯示中' : '已隱藏'}</td>
        <td className="py-space-3 px-space-4"><div className="flex gap-space-2"><button type="button" className={menuSecondaryClass} aria-label={`編輯分類 ${cat.name}`} onClick={() => { setEditing(cat); setName(cat.name); setError(''); }}>編輯</button><button type="button" aria-label={`刪除分類 ${cat.name}`} className="min-h-10 px-space-3 rounded-md text-danger hover:bg-danger-bg" onClick={() => { setDeleting(cat); setTargetId(categories.find((c) => c.id !== cat.id)?.id || ''); setError(''); }}>刪除</button></div></td>
      </tr>)}{!categories.length && <tr><td colSpan={5} className="p-space-8 text-center text-text-muted">尚無分類，請先新增分類。</td></tr>}</tbody>
    </table></TableLayout>
    {editing && <MenuDialog title={editing.id ? '編輯分類' : '新增分類'} onClose={() => setEditing(null)}><form className="p-space-4 flex flex-col gap-space-4" onSubmit={(e) => { e.preventDefault(); const result = saveCategory(editing.id, name); if (!result.ok) return setError(result.error); setEditing(null); }}><label className="flex flex-col gap-space-2 font-label text-label-md">分類名稱<input required value={name} onChange={(e) => setName(e.target.value)} className={menuInputClass} /></label>{error && <p role="alert" className="text-danger">{error}</p>}<footer className="flex justify-end gap-space-3"><button type="button" className={menuSecondaryClass} onClick={() => setEditing(null)}>取消</button><button type="submit" className={menuPrimaryClass}>儲存草稿</button></footer></form></MenuDialog>}
    {deleting && <MenuDialog title="刪除分類" onClose={() => setDeleting(null)}><form className="p-space-4 flex flex-col gap-space-4" onSubmit={(e) => { e.preventDefault(); const result = deleteCategory(deleting.id, targetId); if (!result.ok) return setError(result.error); setDeleting(null); }}>
      <p className="font-body text-body-md">將刪除「{deleting.name}」分類{count(deleting) ? `，其中 ${count(deleting)} 項商品會一起移至下方分類。` : '。此分類目前沒有商品。'}</p>
      {count(deleting) > 0 && <label className="flex flex-col gap-space-2 font-label text-label-md">商品移至<select required value={targetId} onChange={(e) => setTargetId(e.target.value)} className={menuInputClass}><option value="">請選擇其他分類</option>{categories.filter((c) => c.id !== deleting.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
      {count(deleting) > 0 && categories.length === 1 && <p className="text-warning font-body text-body-md">請先新增其他分類，再移轉商品。</p>}
      {error && <p role="alert" className="text-danger">{error}</p>}<footer className="flex justify-end gap-space-3"><button type="button" className={menuSecondaryClass} onClick={() => setDeleting(null)}>取消</button><button type="submit" disabled={count(deleting) > 0 && !targetId} className="min-h-10 px-space-4 rounded-md bg-danger text-on-danger disabled:bg-disabled-bg disabled:text-disabled-text">{count(deleting) ? '移轉商品並刪除分類' : '刪除分類'}</button></footer>
    </form></MenuDialog>}
  </ContentPanel>;
}

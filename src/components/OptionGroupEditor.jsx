import { useId } from 'react';
import { Plus, Trash2 } from 'lucide-react';

export const menuInputClass = 'w-full min-w-0 h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';
export const menuSecondaryClass = 'inline-flex items-center justify-center gap-space-2 min-h-10 px-space-3 rounded-md border border-control-border bg-surface text-on-surface font-label text-label-md hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-focus';
export const menuPrimaryClass = 'inline-flex items-center justify-center gap-space-2 min-h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active focus-visible:ring-2 focus-visible:ring-focus';

export function OptionGroupEditor({ value, onChange }) {
  const prefix = useId();
  const update = (key, next) => onChange({ ...value, [key]: next });
  const updateOption = (id, key, next) => onChange({ ...value, options: value.options.map((o) => o.id === id ? { ...o, [key]: next } : o) });
  const changeType = (selectionType) => onChange({ ...value, selectionType,
    required: selectionType === 'fixed' ? false : value.required,
    min: selectionType === 'fixed' ? 0 : value.required ? 1 : 0,
    max: selectionType === 'single' ? 1 : null,
    maxPerOption: selectionType === 'quantity' ? 2 : 1,
    options: value.options.map((o) => ({ ...o, price: selectionType === 'fixed' ? 0 : o.price, defaultQuantity: selectionType === 'fixed' ? 1 : 0 })),
  });
  return <div className="flex flex-col gap-space-4">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-4">
      <label className="flex flex-col gap-space-1 font-label text-label-md">規格名稱
        <input required value={value.name} onChange={(e) => update('name', e.target.value)} className={menuInputClass} />
      </label>
      <label className="flex flex-col gap-space-1 font-label text-label-md">選擇方式
        <select value={value.selectionType} onChange={(e) => changeType(e.target.value)} className={menuInputClass}>
          <option value="single">單選（一個選項）</option><option value="multiple">複選（可勾選多項）</option><option value="quantity">份數（同一項可選多份）</option><option value="fixed">固定搭配（已包含）</option>
        </select>
      </label>
    </div>
    {value.selectionType !== 'fixed' && <>
      <label className="inline-flex items-center gap-space-2 font-body text-body-md"><input type="checkbox" checked={value.required} onChange={(e) => onChange({ ...value, required: e.target.checked, min: e.target.checked ? Math.max(1, value.min) : 0 })} className="w-4 h-4 accent-primary-solid" />顧客必須選擇</label>
      {value.selectionType !== 'single' && <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-3">
        <label className="flex flex-col gap-space-1 font-label text-label-md">最少份數<input type="number" min={value.required ? 1 : 0} step="1" required value={value.min} onChange={(e) => update('min', Number(e.target.value))} className={menuInputClass} /></label>
        <label className="flex flex-col gap-space-1 font-label text-label-md">最多份數（空白不限）<input type="number" min={Math.max(1, value.min)} step="1" value={value.max ?? ''} onChange={(e) => update('max', e.target.value === '' ? null : Number(e.target.value))} className={menuInputClass} /></label>
        {value.selectionType === 'quantity' && <label className="flex flex-col gap-space-1 font-label text-label-md">每項最多份數<input type="number" min="1" step="1" required value={value.maxPerOption} onChange={(e) => update('maxPerOption', Number(e.target.value))} className={menuInputClass} /></label>}
      </div>}
    </>}
    <div className="rounded-md border border-border divide-y divide-border">
      {value.options.map((option, index) => <div key={option.id} className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_7rem_7rem_auto] gap-space-3 p-space-3 items-end">
        <label className="min-w-0 flex flex-col gap-space-1 font-label text-label-sm" htmlFor={`${prefix}-${option.id}`}>選項 {index + 1}<input id={`${prefix}-${option.id}`} required value={option.name} onChange={(e) => updateOption(option.id, 'name', e.target.value)} className={menuInputClass} /></label>
        <label className="flex flex-col gap-space-1 font-label text-label-sm">加價（NT$）<input type="number" min="0" step="1" required disabled={value.selectionType === 'fixed'} value={option.price} onChange={(e) => updateOption(option.id, 'price', Number(e.target.value))} className={menuInputClass} /></label>
        {value.selectionType === 'quantity' ? <label className="flex flex-col gap-space-1 font-label text-label-sm">預選份數<input type="number" min="0" max={value.maxPerOption} step="1" value={option.defaultQuantity} onChange={(e) => updateOption(option.id, 'defaultQuantity', Number(e.target.value))} className={menuInputClass} /></label> : <label className="inline-flex min-h-10 items-center gap-space-2 font-label text-label-sm"><input type="checkbox" checked={option.defaultQuantity > 0} disabled={value.selectionType === 'fixed'} onChange={(e) => onChange({ ...value, options: value.options.map((o) => ({ ...o, defaultQuantity: o.id === option.id ? Number(e.target.checked) : value.selectionType === 'single' && e.target.checked ? 0 : o.defaultQuantity })) })} className="w-4 h-4 accent-primary-solid" />{value.selectionType === 'fixed' ? '已包含' : '預先選取'}</label>}
        <button type="button" aria-label={`刪除選項 ${option.name || index + 1}`} onClick={() => update('options', value.options.filter((o) => o.id !== option.id))} className="h-10 px-space-3 rounded-md text-danger hover:bg-danger-bg focus-visible:ring-2 focus-visible:ring-focus"><Trash2 className="w-4 h-4" aria-hidden="true" /></button>
      </div>)}
    </div>
    <button type="button" className={`${menuSecondaryClass} self-start`} onClick={() => update('options', [...value.options, { id: crypto.randomUUID(), name: '', price: 0, defaultQuantity: value.selectionType === 'fixed' ? 1 : 0 }])}><Plus className="w-4 h-4" aria-hidden="true" />新增選項</button>
  </div>;
}

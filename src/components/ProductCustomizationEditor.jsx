import { Plus } from 'lucide-react';
import { cloneGroup, describeRule, emptyGroup, resolveGroup } from '../data/menuCustomization';
import { OptionGroupEditor, menuSecondaryClass } from './OptionGroupEditor';

export function ProductCustomizationEditor({ value, onChange, optionGroups }) {
  const update = (index, entry) => onChange(value.map((old, i) => i === index ? entry : old));
  return <fieldset className="flex flex-col gap-space-4" onInvalidCapture={(event) => {
    const details = event.target.closest('details');
    if (details) details.open = true;
  }}>
    <legend className="font-title text-title-md pb-space-2 border-b border-border w-full">客製化內容</legend>
    <p className="font-body text-body-md text-text-secondary">勾選此商品可使用的規格。需要不同價格、配料或選擇份數時，可單獨調整。</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-2">
      {optionGroups.map((group) => {
        const index = value.findIndex((entry) => entry.groupId === group.id);
        return <label key={group.id} className={`flex items-center gap-space-2 p-space-3 rounded-md border font-body text-body-md ${index >= 0 ? 'border-primary bg-primary-light text-primary-solid' : 'border-border'}`}>
          <input type="checkbox" checked={index >= 0} className="w-4 h-4 accent-primary-solid" onChange={(e) => onChange(e.target.checked ? [...value, { groupId: group.id }] : value.filter((entry) => entry.groupId !== group.id))} />{group.name}
        </label>;
      })}
    </div>
    {value.map((entry, index) => {
      const group = resolveGroup(entry, optionGroups);
      if (!group) return null;
      const shared = optionGroups.some((g) => g.id === entry.groupId);
      return <details key={entry.groupId} className="rounded-lg border border-border p-space-4">
        <summary className="cursor-pointer font-label text-label-lg text-on-surface break-words">{group.name || '新規格'} <span className="font-label text-label-sm text-text-secondary">· {entry.override ? '此商品專用' : '使用共用設定'}</span></summary>
        <div className="flex flex-col gap-space-4 pt-space-4">
          <div className="flex flex-wrap items-center justify-between gap-space-2">
            <p className="font-body text-body-md text-text-secondary">{describeRule(group)}</p>
            {!shared && <button type="button" onClick={() => onChange(value.filter((_, i) => i !== index))} className="min-h-10 px-space-3 rounded-md text-danger hover:bg-danger-bg">移除此規格</button>}
          </div>
          {shared && <label className="inline-flex items-center gap-space-2 font-body text-body-md"><input type="checkbox" checked={!!entry.override} onChange={(e) => update(index, { groupId: entry.groupId, ...(e.target.checked ? { override: cloneGroup(group) } : {}) })} className="w-4 h-4 accent-primary-solid" />僅針對此商品調整（不影響其他商品）</label>}
          {entry.override ? <OptionGroupEditor value={entry.override} onChange={(override) => update(index, { ...entry, override })} /> : <ul className="flex flex-wrap gap-space-2">{group.options.map((o) => <li key={o.id} className="px-space-2 py-space-1 rounded-md bg-background font-label text-label-sm">{o.name}{o.price > 0 ? ` +NT$ ${o.price}` : ''}</li>)}</ul>}
        </div>
      </details>;
    })}
    {value.length === 0 && <p className="font-body text-body-md text-text-muted">此商品尚未設定客製選項。</p>}
    <button type="button" className={`${menuSecondaryClass} self-start`} onClick={() => { const group = emptyGroup(); onChange([...value, { groupId: group.id, override: group }]); }}><Plus className="w-4 h-4" aria-hidden="true" />新增此商品專用規格</button>
  </fieldset>;
}

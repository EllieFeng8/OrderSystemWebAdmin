import { useEffect, useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { DishThumbnail } from './DishThumbnail';
import { menuSecondaryClass } from './OptionGroupEditor';

export function ProductImageInput({ value, onChange, onBusyChange }) {
  const input = useRef(null);
  const request = useRef(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => () => { request.current += 1; }, []);
  const chooseImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return setError('請選擇 JPG、PNG 或 WebP 圖片。');
    if (file.size > 5 * 1024 * 1024) return setError('圖片不可超過 5 MB，請選擇較小的圖片。');
    const current = ++request.current;
    setBusy(true); onBusyChange(true);
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const scale = Math.min(1, 640 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      if (current === request.current) onChange(canvas.toDataURL('image/jpeg', 0.8));
    } catch { if (current === request.current) setError('圖片無法讀取，請換一張圖片再試。'); }
    finally {
      URL.revokeObjectURL(url);
      if (current === request.current) { setBusy(false); onBusyChange(false); }
    }
  };
  return <fieldset className="flex flex-col gap-space-3">
    <legend className="font-title text-title-md pb-space-2">商品照片</legend>
    <div className="flex flex-wrap items-center gap-space-4 rounded-lg border border-border bg-background p-space-4">
      <DishThumbnail key={value || 'empty'} src={value} alt="商品照片預覽" sizeClass="w-24 h-24" />
      <div className="min-w-0 flex flex-col gap-space-2">
        <div className="flex flex-wrap gap-space-2">
          <button type="button" disabled={busy} onClick={() => input.current.click()} className={menuSecondaryClass}><UploadCloud className="w-4 h-4" aria-hidden="true" />{busy ? '照片處理中…' : value ? '更換照片' : '上傳照片'}</button>
          {value && <button type="button" disabled={busy} onClick={() => onChange(undefined)} className="px-space-3 min-h-10 text-danger rounded-md hover:bg-danger-bg">移除照片</button>}
        </div>
        <p className="font-label text-label-sm text-text-secondary">JPG、PNG、WebP，每張最多 5 MB；照片會自動縮小。</p>
        <input ref={input} type="file" aria-label="選擇商品照片" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} className="hidden" />
      </div>
    </div>
    {error && <p role="alert" className="text-danger font-body text-body-md">{error}</p>}
  </fieldset>;
}

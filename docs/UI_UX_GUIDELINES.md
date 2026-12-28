# 鮮甜日嚐 UI / UX 開發規範

> 適用專案：orderSystemWeb｜整理日期：2026-12-14
>
> 目的：讓後續新增或修改頁面延續目前「鮮甜日嚐 營運管理後台」的視覺與操作方式。
> 本文件依現有原始碼整理；不代表已完成瀏覽器逐頁驗收。標示「新增要求」的內容是後續開發準則，不表示目前所有頁面都已實作。

## 1. 使用方式與設計方向

開始修改前，先閱讀本文件，再查看同類型的既有頁面。沿用共用版型、設計變數與資料操作方式；不要為單一功能另建一套主題。

視覺關鍵字：**森林綠、溫和灰綠背景、白色卡片、細邊框、輕陰影、適度圓角、清楚的營運資訊層級**。

- 以餐飲店員快速查閱、處理訂單與維護資料為中心；重要數字、狀態與下一步操作優先。
- 維持資訊密度：清單使用表格，營運指標使用卡片，工作進度使用看板。
- 主操作使用深綠實心按鈕；次操作使用白底描邊；警示與危險操作使用語意色。
- 不任意加入漸層、玻璃效果、大面積高飽和色、厚重陰影或裝飾動畫。
- 後台維持目前淺色主題。客戶端的暖麥金設定只影響客戶端預覽，不應改變後台主色。

### 1.1 依據與優先順序

| 來源 | 用途 |
| --- | --- |
| `src/index.css` | 色彩、字體、字級、圓角、間距、動效的設計變數來源 |
| `index.html` | 繁體中文語系、字型載入、品牌與網頁標題 |
| `src/layouts/LayoutShell.jsx` | 側欄、頂部列、主內容範圍、全域提示與確認視窗 |
| `src/pages/DashboardPage.jsx` | 頁首、KPI、圖表、快速操作與資訊層級 |
| `src/pages/MenuPage.jsx` | 分頁、搜尋篩選、表格、空狀態與長表單對話框 |
| `src/pages/OrdersPage.jsx` | 訂單看板、訂單狀態與操作優先順序 |
| `src/pages/ReservationsPage.jsx` | 訂位表單、衝突提示與狀態標籤 |
| `src/pages/InventoryPage.jsx`、`src/pages/FinancePage.jsx` | 資料密集清單、財務數字與摘要區 |
| `src/pages/SettingsPage.jsx`、`src/pages/LoginPage.jsx` | 設定分組、登入表單與單欄卡片 |
| `src/components/DishThumbnail.jsx` | 商品圖片與載入失敗的替代顯示 |
| `src/components/ClientPreviewModal.jsx`、`src/components/ManualOrderModal.jsx` | 客戶端預覽與手動訂單 |
| `src/context/StoreContext.jsx` | 共用狀態、操作回饋、草稿與發布流程 |

目前實際介面以 `src/` 為準，`design/` 下的 HTML 為設計參考。若舊頁面零星樣式與本規範不一致，新功能採用本文件與共用變數；修改既有功能時逐步一致化，避免連帶重做無關頁面。

## 2. 色彩

使用 Tailwind 語意 class，例如 `bg-surface`、`text-text-secondary`、`border-border`。下表名稱對應 `src/index.css` 的 `--color-*`；不要在新增 JSX 中重複寫入色碼。

### 2.1 品牌與操作色

| Token | 色碼 | 用途 |
| --- | --- | --- |
| `primary` | `#5C8D4C` | 品牌綠、圖表與輔助強調 |
| `primary-hover` | `#3E6634` | 品牌綠加深狀態 |
| `primary-active` | `#235117` | 主按鈕 hover 與較強調的綠 |
| `on-primary` | `#021E00` | 一般 primary 底色的前景色 |
| `primary-solid` | `#3E6634` | 主按鈕、重要文字、選取強調 |
| `on-primary-solid` | `#FFFFFF` | 深綠實心底上的文字與圖示 |
| `primary-light` | `#EAF1E6` | 淺綠選取底、KPI 圖示底 |
| `secondary` | `#A2AEA2` | 輔助圖表、低強度裝飾 |
| `accent` | `#D5A15D` | 少量圖表強調、客戶端暖麥金主題 |

主按鈕沿用 `bg-primary-solid text-on-primary-solid hover:bg-primary-active`；不要直接把 `bg-primary` 當成白字主按鈕的替代品。

### 2.2 背景、文字、邊框與側欄

| Token | 色碼 | 用途 |
| --- | --- | --- |
| `background` | `#F7F8F4` | 網頁底色 |
| `on-background` | `#29352B` | 網頁主要文字 |
| `surface` | `#FFFFFF` | 卡片、表單、對話框與頂部列 |
| `on-surface` | `#29352B` | 元件主要文字 |
| `surface-hover` | `#F0F5EC` | 表格列、次按鈕 hover |
| `text-secondary` | `#647065` | 頁面副標、表頭、次要資訊 |
| `text-muted` | `#566157` | 補充說明、placeholder |
| `border` | `#E6EAE1` | 卡片、表格分隔與區域分界 |
| `control-border` | `#72796D` | 輸入框、重要次操作的邊框 |
| `disabled-bg` | `#F0F5EC` | 停用背景、圖片佔位 |
| `disabled-text` | `#596054` | 停用文字 |
| `sidebar` | `#FFFFFF` | 側欄背景 |
| `on-sidebar` | `#29352B` | 側欄主要文字 |
| `sidebar-muted` | `#647065` | 側欄未選取文字與群組標題 |
| `sidebar-active` | `#EAF1E6` | 側欄選取底色 |
| `focus` | `#235117` | 鍵盤焦點與表單焦點 |

`text-secondary` 與 `text-muted` 是既有語意名稱；不要依名稱自行把色碼改淺。

### 2.3 狀態色

| 意義 | 文字 Token / 色碼 | 背景 Token / 色碼 | 既有使用例 |
| --- | --- | --- | --- |
| 成功、可用 | `success` / `#235117` | `success-bg` / `#EAF1E6` | 營業中、供應中、已完成、已報到 |
| 待處理、注意 | `warning` / `#7F5619` | `warning-bg` / `#FFEEDD` | 暫停接單、待確認、未付款 |
| 錯誤、危險 | `danger` / `#BA1A1A` | `danger-bg` / `#FFEDEA` | 驗證失敗、退款、危險操作 |
| 資訊、進行中 | `info` / `#3A5F7D` | `info-bg` / `#EBF2F7` | 原型提示、製作中、即將到店 |
| 停用、結束 | `text-secondary` / `#647065` | `disabled-bg` / `#F0F5EC` | 已取消、未到店、已隱藏類狀態 |

危險實心按鈕使用 `bg-danger text-on-danger`，其中 `on-danger` 為 `#FFFFFF`。狀態須同時有文字；不可只靠紅、綠或圖示區分。同一業務狀態在各頁面應使用同一名稱與配色。

## 3. 字體與數字

全站使用 **Noto Sans TC**；`font-kpi`、`font-headline`、`font-title`、`font-body`、`font-label` 目前都對應此字體。`font-mono` 使用 **JetBrains Mono**，適合代碼等特殊內容，不用於一般中文段落。

| Tailwind 字級 | 大小 | 行高 | 字重 | 用途 |
| --- | --- | --- | --- | --- |
| `text-kpi-value` | 30px | 1.2 | 700 | 營業額、訂單數等 KPI |
| `text-headline-lg` | 26px | 1.4 | 700 | 桌面頁面主標題 |
| `text-headline-lg-mobile` | 22px | 1.4 | 700 | 手機與小螢幕頁面主標題 |
| `text-title-lg` | 18px | 1.5 | 600 | 卡片標題、對話框標題 |
| `text-title-md` | 16px | 1.5 | 600 | 區段標題、商品名稱 |
| `text-body-lg` | 15px | 1.6 | 400 | 較長的內文 |
| `text-body-md` | 14px | 1.5 | 400 | 頁面說明、表格、輸入值 |
| `text-label-lg` | 14px | 1.4 | 600 | 主操作與選取分頁 |
| `text-label-md` | 13px | 1.4 | 500 | 表頭、欄位標籤、次操作 |
| `text-label-sm` | 12px | 1.5 | 400 | 輔助說明、狀態、小型資訊 |

- 頁面主標統一 `font-headline text-headline-lg-mobile lg:text-headline-lg`，每個頁面保留一個 `h1`。
- 金額、數量、日期與時間使用 `tabular-nums`，讓數字垂直對齊。
- 金額沿用 `NT$ 12,345`，使用千分位；數量加上「筆、份、組、項」等單位。
- 日期以 `YYYY/MM/DD`、時間以 24 小時制 `HH:mm` 呈現；營運時間語意採 `Asia/Taipei`。
- **新增要求：** 動態資料明確指定格式與時區，避免依執行電腦設定改變結果。原型中的固定日期與數字不作為新功能資料來源。
- 不以縮小字體解決版面問題；優先換行、調整欄位或提供區域捲動。

## 4. 間距、尺寸、圓角與陰影

### 4.1 間距尺度

| 間距名稱 | 值 | 使用例 |
| --- | --- | --- |
| `space-1` | 4px | 標題與副標間距 |
| `space-2` | 8px | 圖示與文字、緊湊操作群 |
| `space-3` | 12px | 篩選器間距、輸入框左右 padding |
| `space-4` | 16px | 小螢幕頁面 padding、卡片間距、篩選列 padding |
| `space-5` | 20px | KPI 與圖表卡片 padding |
| `space-6` | 24px | 桌面頁面 padding、區塊間距、表單卡片 padding |
| `space-8` | 32px | 較寬鬆的登入卡片 padding |
| `space-10` | 40px | 空狀態 padding |

使用 `p-space-5`、`px-space-3`、`gap-space-6` 等既有 class。原始變數前綴是 `--spacing-space-*`，例如 `--spacing-space-4: 16px`。既有圖示對位也有 6px 等微調；新增版面以此尺度為主。

### 4.2 元件尺寸

| 對象 | 尺寸 / Class |
| --- | --- |
| 側欄展開 | 232px / `w-sidebar-width` |
| 側欄收合 | 72px / `w-sidebar-collapsed` |
| 頂部列 | 64px / `h-header-height` |
| 主內容最大寬度 | 1440px / `max-w-[1440px]` |
| 一般按鈕、搜尋與輸入框 | 40px / `h-10` |
| 頂部列與緊湊操作 | 36px / `h-9` |
| 表格小型操作 | 32px / `h-8` |
| 登入主要欄位與按鈕 | 44px / `h-11` |
| 預設商品縮圖 | 48 × 48px / `w-12 h-12` |

### 4.3 圓角與立體層級

| Class | 值 | 用途 |
| --- | --- | --- |
| `rounded-sm` | 6px | 輸入框、選取群組內的按鈕 |
| `rounded-md` | 8px | 按鈕、縮圖、側欄項目 |
| `rounded-lg` | 12px | 卡片、表格外框、對話框 |
| `rounded-full` | 9999px | 狀態標籤、圓點、圓形圖示底 |

這些圓角已由專案覆寫，不要假設等同 Tailwind 原始預設值。卡片使用 `border border-border` 搭配 `shadow-sm`；浮出選單與確認視窗使用 `shadow-lg`，較大型對話框可用 `shadow-xl`。

## 5. 全站版型與響應式

### 5.1 共用殼層

登入後的頁面皆置於 `LayoutShell`，內含側欄、頂部列及唯一的主內容 `main`。各 Page 回傳內容區塊即可，不重複包一個側欄、頂部列、`main` 或全螢幕背景。

主內容容器既有設定：

```jsx
<main className="flex-1 p-space-4 lg:p-space-6 max-w-[1440px] w-full mx-auto flex flex-col gap-space-6">
  {children}
</main>
```

標準內容順序依需要選用：原型／同步提示、頁面標題與操作、KPI 摘要、分頁、搜尋與篩選、主要表格／卡片／看板。沒有統計需求的頁面不用強加 KPI。

側欄維持三組資訊架構：「營運管理」、「店鋪經營」、「系統設定」。目前頁面使用淺綠底、深綠文字及 `aria-current="page"`；收合後保留圖示與可辨識的操作名稱。

### 5.2 共用版面配置的調用

重複的版面結構統一放在 `src/layouts/`。新增相同類型頁面時直接引用，不複製既有頁面的外框與頁首 JSX。頁面保留資料、狀態、事件、欄位與按鈕；版面配置負責排列、間距、外框與響應式。

| 檔案 / 匯出 | 用途與參數 |
| --- | --- |
| `LayoutShell.jsx` / `LayoutShell` | 全站側欄、頂部列、唯一的 `main` 與全域操作；由 `App.jsx` 包覆一次 |
| `PageLayout.jsx` / `PageLayout` | 七個後台頁面的提示列與頁首；`title`、`description`、`notice`、`status`、`actions` 與內容 `children`；財務頁使用 `wideHeader` 延後至 `lg` 左右排列 |
| `MetricsGrid.jsx` / `MetricsGrid` | KPI 摘要排列；預設四欄，庫存摘要使用 `columns={3}`；透過 `aria-label` 命名 |
| `ContentPanel.jsx` / `ContentPanel` | 分頁或一般區段的垂直排列，預設 16px 間距，`spacious` 為 24px；分頁內容傳入 `role="tabpanel"` |
| `ContentPanel.jsx` / `SettingsPanel` | 設定表單卡片，含外框、padding 與 `max-w-3xl`；預設 20px 間距，`spacious` 為 24px |
| `TableLayout.jsx` / `TableLayout` | 表格白底、圓角、邊框、陰影與水平捲動；內部 `table` 及必要最小欄寬由頁面提供 |

```jsx
import { PageLayout } from '../layouts/PageLayout';
import { ContentPanel } from '../layouts/ContentPanel';
import { TableLayout } from '../layouts/TableLayout';

// actions 可傳入既有操作按鈕或按鈕群；事件仍由頁面處理。
<PageLayout title="資料管理" description="查閱與維護資料" actions={actionButtons}>
  <ContentPanel>
    {filters}
    <TableLayout>{dataTable}</TableLayout>
  </ContentPanel>
</PageLayout>
```

`PageLayout` 使用 Fragment，不新增 `main` 或內容外框，以維持 `LayoutShell` 的既有間距。登入頁的置中配置與後台不同，維持獨立。商品對話框與客戶端預覽保留在 `src/components/`。

### 5.3 斷點

使用目前 Tailwind 預設斷點；以下 px 為根字級 16px 時的對應值。

| 前綴 | 最小寬度 | 現有使用方式 |
| --- | --- | --- |
| 無前綴 | 所有寬度 | 手機優先、單欄內容 |
| `sm:` | 40rem / 640px | 表單雙欄、KPI 雙欄 |
| `md:` | 48rem / 768px | 頁首左右排列、顯示客戶端預覽按鈕 |
| `lg:` | 64rem / 1024px | 桌面側欄、24px 頁面 padding、看板多欄 |
| `xl:` | 80rem / 1280px | 四欄 KPI |
| `2xl:` | 96rem / 1536px | 需要時延伸；內容仍遵守最大寬度 |

- `< lg`：側欄變為抽屜，透過頂部選單開啟；點擊遮罩或導航項目後關閉。
- 頁首使用 `flex-col md:flex-row`，操作群可 `flex-wrap`。
- KPI 常用 `grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-4`；不必把所有摘要強制四欄。
- 表單常用 `grid-cols-1 sm:grid-cols-2 gap-space-4`。
- 圖表與排行可用 `lg:grid-cols-12` 搭配 7 / 5 欄；訂單看板用 `grid-cols-1 lg:grid-cols-3`。
- 表格保留必要欄寬，外層 `overflow-x-auto`；既有表格最小寬度約 600–900px，依欄位決定，不照抄任意數字。
- 使用 `min-w-0`、`break-words`、`truncate` 處理長內容；關鍵資訊被截斷時須能查看完整值。
- **新增要求：** 頁面本身不應因表格、篩選列或通知產生水平溢出。窄螢幕需保留可達的主要操作，不只隱藏按鈕。

## 6. 元件規格

目前多數按鈕、卡片、表單是頁面內的 Tailwind 組合，尚無完整共用元件庫。以下 class 是可沿用的樣式；不要引用不存在的 `Button`、`Card` 或 `Modal` 元件。遇到重複結構，可依實際需要抽成共用元件。

### 6.1 頁面標題

左側為標題與一句功能說明，右側為操作群。同一操作區以一個主要 CTA 為原則，其他操作降低視覺權重。

```jsx
<section className="flex flex-col md:flex-row md:items-center justify-between gap-space-4">
  <div className="flex flex-col gap-space-1">
    <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
      頁面名稱
    </h1>
    <p className="font-body text-body-md text-text-secondary">說明本頁可以完成的工作</p>
  </div>
  <div className="flex flex-wrap items-center gap-space-3">{/* 操作按鈕 */}</div>
</section>
```

### 6.2 按鈕

| 類型 | 基本樣式 |
| --- | --- |
| 主要 | `bg-primary-solid text-on-primary-solid hover:bg-primary-active` |
| 次要 | `bg-surface text-on-surface border border-control-border hover:bg-surface-hover` |
| 輕量表格操作 | `bg-surface text-on-surface border border-border hover:bg-surface-hover` |
| 危險描邊 | `bg-surface text-danger border border-danger/40 hover:bg-danger-bg` |
| 危險確認 | `bg-danger text-on-danger hover:opacity-90` |
| 文字操作 | `text-primary-solid hover:underline` |
| 停用 | `bg-disabled-bg text-disabled-text cursor-not-allowed` 加上原生 `disabled` |

標準主按鈕範例；`handleCreate` 應連接實際功能：

```jsx
<button
  type="button"
  onClick={handleCreate}
  className="inline-flex items-center justify-center gap-space-2 h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors duration-state-change disabled:bg-disabled-bg disabled:text-disabled-text disabled:cursor-not-allowed"
>
  新增資料
</button>
```

非送出按鈕明確指定 `type="button"`；表單送出使用 `type="submit"`。按鈕文案用具體動詞，如「新增商品」、「儲存草稿」、「發布菜單」，避免只有「確定」。

### 6.3 卡片與 KPI

- 一般卡片：`bg-surface border border-border rounded-lg p-space-5 shadow-sm`。
- 設定／表單卡片可用 `p-space-6`，欄位群之間 `gap-space-6`。
- KPI 採「指標名稱 → 主要數值 → 補充說明」，配 `text-label-md`、`text-kpi-value`、`text-label-sm`。
- 同列卡片使用 `items-stretch`，卡片可用 `h-full`；重要營業額用 `text-primary-solid`，其餘數值以 `text-on-surface` 為主。
- 有連結功能才加可操作 affordance；純資訊卡不加誤導性的 hover 或指標游標。

### 6.4 表單與驗證

輸入框樣式：

```text
h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md placeholder:text-text-muted focus:border-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus
```

- 欄位使用上方 label 與 `htmlFor` / `id`；placeholder 只提供範例，不替代標籤。
- label 與欄位常用 `gap-space-1.5`，欄位群間 `gap-space-4`。
- 必填使用紅色 `*` 與 `required`；選填標示「（選填）」。
- 多行文字使用 `textarea`、`p-space-3`；金額與數量標示單位、有效範圍及空值意義。
- 用 `fieldset` / `legend` 分組，例如「基本資訊」、「價格設定（NT$）」、「供應設定」。
- **新增要求：** 驗證錯誤靠近對應欄位，使用 `text-danger`；加上 `aria-invalid`、`aria-describedby`。表單錯誤摘要使用 `role="alert"`，失敗時保留輸入。
- **新增要求：** 非同步儲存期間防止重複送出，顯示「儲存中…」；成功回饋後再關閉視窗，失敗提供可重試方式。

### 6.5 表格與清單

- 外框：`bg-surface border border-border rounded-lg overflow-x-auto shadow-sm`。
- 表格：`w-full border-collapse text-left`，依內容設定必要最小寬度。
- 表頭：`bg-background/60 border-b border-border`；文字 `font-label text-label-md text-text-secondary`，標頭使用 `<th scope="col">`。
- 儲存格：`py-space-3 px-space-4`；主文 `font-body text-body-md`，列分隔 `divide-y divide-border`，hover 為 `hover:bg-surface-hover`。
- 名稱與描述靠左；金額、數量靠右並加 `tabular-nums`；操作通常置右。
- checkbox 提供可讀名稱；批次操作區顯示已選取數量。全選範圍應對應目前可見／篩選清單，避免暗中操作其他資料。
- **新增要求：** 若加入排序或分頁，控制項必須真的更新資料；排序狀態與總筆數須可辨識。

### 6.6 搜尋、篩選與分頁

- 篩選列使用白底描邊卡片、`p-space-4`，控制項間距 `gap-space-3`。
- 搜尋圖示置左，輸入框 `pl-9`；圖示加 `pointer-events-none`，搜尋欄位有 label 或 `aria-label`。
- 現有搜尋欄常用 `min-w-[220px] max-w-sm`；更窄容器需要允許縮小或改為滿寬。
- 頁籤使用下底線：選取為 `border-primary-solid text-on-surface text-label-lg`，未選取為透明底線與 `text-text-secondary text-label-md`。
- 日期等小型切換群採描邊容器，選取項目用 `bg-primary-light text-primary-solid`。
- **新增要求：** `role="tablist"`、`role="tab"`、`role="tabpanel"` 除外觀外，需正確關聯 ID、選取狀態與方向鍵／鍵盤操作；單純切換條件則使用一般按鈕群及 `aria-pressed`。

### 6.7 狀態標籤與訊息

狀態標籤基本形狀：

```text
inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full font-label text-label-sm whitespace-nowrap
```

搭配第 2.3 節的文字與背景色。原型／資訊提示使用 `bg-info-bg text-info border border-info/20 rounded-md`；錯誤提示使用 `bg-danger-bg text-danger border border-danger/30 rounded-md`。

全域成功提示沿用 `useStore().showToast(message)`，由 `LayoutShell` 統一顯示；目前為右下角綠底提示，`role="status"`、`aria-live="polite"`，約 3.2 秒後消失。

**新增要求：** 錯誤不能只用短暫的成功樣式 Toast 表達；重要錯誤留在操作附近。手機 Toast 限制在可視範圍，允許長文換行。原生 `<dialog>` 顯示於頂層時，不假設一般 `z-50` Toast 會蓋在其上；必要回饋放進對話框。

### 6.8 對話框

目前同時存在原生 `<dialog>` 與 `div role="dialog"`。新增或重做對話框時，優先沿用商品編輯的原生 `<dialog>` 做法，兼顧焦點、背景操作隔離與長表單。

- 白底、`border border-border rounded-lg`、`shadow-lg` 或 `shadow-xl`；遮罩為 `bg-on-surface/50`，原生對話框使用 `backdrop:bg-on-surface/50`。
- 小型確認框常用 `max-w-md`；中型表單 `max-w-lg`；商品長表單 `max-w-3xl`，均保留左右安全空間。
- 商品對話框寬度使用 `w-[calc(100%-2rem)]`，高度限制 `max-h-[calc(100dvh-2rem)]`。
- 長表單採 header / 可捲動 body / footer；body 使用 `min-h-0 flex-1 overflow-y-auto overscroll-contain`，header 與 footer 使用 `shrink-0`。
- footer 靠右，先「取消」，再主要操作；標題使用 `text-title-lg`，右上提供有 `aria-label` 的關閉按鈕。
- **新增要求：** 開啟時將焦點置於合理位置，Tab 留在視窗內；Escape 可關閉，關閉後回到觸發按鈕，鎖住並正確恢復背景捲動。
- 使用 `<dialog>.showModal()` 時處理 `onCancel` 與 React 狀態同步。自製視窗須自行完成同等行為，不能只有 `aria-modal="true"`。
- 危險操作說明具體對象與影響，再提供明確確認，例如「確認暫停接單」；有未儲存資料時避免誤觸遮罩直接丟失內容。

### 6.9 圖示與商品圖片

- 圖示統一使用 `lucide-react` 線條圖示，不混入其他風格或 emoji 作為介面操作圖示。
- 按鈕內常用 16px / `w-4 h-4`，導航與工具列常用 20px / `w-5 h-5`，空狀態常用 24px / `w-6 h-6`。
- 裝飾圖示加 `aria-hidden="true"`；只有圖示的按鈕必須有 `aria-label`，必要時加 `title`。
- 商品縮圖重用 `DishThumbnail`，沿用 `rounded-md object-cover border border-border shrink-0`，避免拉伸。
- 無圖片或圖片載入失敗時使用目前的餐具佔位，不留下破圖；`alt` 以商品名稱或有意義描述為主。
- **照片上傳的新增要求：** 新增與編輯流程使用相同的照片區塊；提供選擇、更換、預覽及錯誤提示，沿用淺底、細邊框、圓角與 UploadCloud 圖示。接受格式及容量上限依實際實作明示，不任意宣稱已有壓縮、裁切或雲端上傳。
- 新增與編輯商品共用照片控制項，可選擇、更換、移除及預覽 JPG、PNG、WebP（最多 5 MB）；儲存前自動縮小。此功能沿用目前本機原型資料，尚未串接正式圖片上傳服務。

### 6.10 圖表

- 圖表放在標準白色卡片，標題下方交代單位與統計範圍，保留圖例與座標標示。
- 延續深綠、品牌綠、灰綠與少量暖麥金的資料色系；目前圖表使用 SVG，不必為沿用外觀新增圖表套件。
- 保留細網格線、簡潔座標與適度圓角長條。小螢幕可在圖表容器內橫向捲動。
- 既有 SVG 有硬編碼色碼；新增或整理時，優先以 `var(--color-primary)` 等語意變數或 CSS class 對應主題。
- **新增要求：** 資料變動須同步圖表、摘要與單位；數值比例必須忠於資料，不以原型中為展示而設定的最小條長作為統計規則。圖表提供可讀標題與文字摘要或資料表。

## 7. 操作流程與內容規則

### 7.1 資料狀態

目前為模擬資料與本機狀態流程，尚未串接正式後端 API。沿用頁面原型提示，不能把模擬操作文案寫成已完成真實付款、通知、列印或上傳。

| 狀態 | 視覺與操作規則 |
| --- | --- |
| 尚無資料 | 白色卡片中央顯示圖示、標題、說明；有權限時提供新增操作 |
| 篩選無結果 | 沿用菜單頁 `SearchX` 空狀態，提供清除篩選，與尚無資料區分 |
| 載入中（新增要求） | 保留版面輪廓或顯示載入提示，避免誤顯示「沒有資料」 |
| 處理中（新增要求） | 提示進度、停用重複操作，必要時使用 `aria-busy` |
| 成功 | 更新對應清單、數量與狀態，再顯示具體成功提示 |
| 失敗（新增要求） | 顯示原因及下一步，保留輸入與上下文，提供重試 |
| 停用 | 真正使用 `disabled` 並說明原因，不只降低透明度 |

### 7.2 草稿、發布與即時更新

商品新增／編輯沿用「儲存草稿」與「發布菜單」兩階段文案；清楚提示有未發布草稿及發布時間。售完／恢復供應等即時操作，沿用既有即時更新的流程與回饋，不任意混成一般草稿操作。

目前 `ClientPreviewModal` 直接讀取 `menuItems`，不能據此假設已有獨立的已發布版本隔離。若未來實作正式發布流程，需核對資料與客戶端可見狀態是否真的符合上述文案。

跨頁共享的營運資料與操作繼續由 `StoreContext` 管理；頁面內分頁、搜尋值、對話框開關及尚未提交的表單值保留在局部狀態。修改後核對總覽、側欄數量與相關頁面是否一致。

### 7.3 文案

- 語言統一為台灣繁體中文；品牌名稱為 `鮮甜日嚐`，可設定的店名從 `settings.name` 取得。
- 延用「菜單管理、商品、訂單管理、訂位與預訂、庫存採購、財務管理、店鋪設定」等既有名稱。
- 清楚區別「上架／下架」、「售完／恢復供應」、「取消／退款」、「內用／外帶」。
- 回饋先說結果，再說影響，例如「已儲存商品草稿，尚未同步至客戶端」。
- 錯誤提供可行下一步，避免只顯示錯誤代碼或「操作失敗」。
- 不在正常操作流程插入框架、資料儲存方式等開發細節；必要的原型提示維持既有資訊列呈現。

## 8. 無障礙與動效

以下是新增／修改互動時的要求，並非對現有介面全部符合無障礙標準的宣告。

- 使用語意化的 button、form、label、table 與標題；不要以可點擊 div 取代一般按鈕。
- 滑鼠以外也能完成主要流程；所有操作有可見的 `focus-visible`，不能只移除 outline。
- 文字操作、純圖示操作、checkbox、抽屜、分頁與對話框均有可讀名稱與正確狀態。
- 顏色之外保留狀態文字與必要圖示；新增配色需實際檢查可讀性，不把現有色碼視為所有組合都已驗證。
- 小型圖示仍需容易點選；觸控情境優先提供約 44px 的可操作範圍，避免直接把 16px 圖示當唯一點選區。
- 一般狀態切換沿用 `duration-state-change`（120ms），進場／展開沿用 `duration-surface-enter`（200ms）。
- easing 分別為 `ease-state-change`（ease-out）與 `ease-surface-enter`（cubic-bezier(0.2, 0, 0, 1)）。
- `src/index.css` 已對 `prefers-reduced-motion: reduce` 降低 CSS 動畫與 transition；若使用 JavaScript／Motion 動畫，需另行尊重相同偏好。

### 8.1 浮層順序

| 層級 | 現有用途 |
| --- | --- |
| 一般文件流 | 頁面內容與卡片 |
| `z-20` | sticky 頂部列 |
| `z-30` | 手機側欄遮罩 |
| `z-40` | 手機側欄、通知與帳號選單 |
| `z-50` | 自製對話框、全域 Toast |
| 瀏覽器 top layer | `showModal()` 開啟的原生對話框，高於一般 z-index 元素 |

不以無限制提高 z-index 解決衝突；先確認定位祖先、堆疊上下文與原生對話框層級。

## 9. 開發與維護約定

1. 先比對最接近的既有頁面，選擇合適的表格、看板或設定卡片結構。
2. 延用 React JSX、Tailwind CSS v4、`lucide-react` 與現有狀態結構。新增樣式優先使用語意 Token；不為單頁再引入 UI 框架或另一套 CSS reset。
3. 新頁面接到 `App.jsx` 與既有 `currentPage` 導航流程；需要全域資料時接到 `StoreContext`。目前不是以 URL 路由切頁，不假設已有路由套件。
4. 共用版型放 `src/components/`，頁面放 `src/pages/`，品牌設計變數集中在 `src/index.css`。新增 Token 時同步更新本文件。
5. 不為小改動全面抽象元件；同類結構重複且需要一致維護時，再抽成真正可重用的元件。
6. 同步檢查空值、長內容、錯誤、停用與窄螢幕，不只驗證預設資料。
7. 功能或樣式變更依需要執行 `npm run lint` 與 `npm run build`。目前 lint 是 Oxc 的 JavaScript／JSX 語法檢查，不包含 ESLint、型別檢查、無障礙或視覺驗收；執行成功不能替代實際操作。
8. 若只修改 Markdown，確認規格與原始碼一致、路徑存在、表格與程式區塊完整即可；不必因此重建應用程式。

## 10. 交付前檢查清單

- [ ] 已閱讀本文件及最接近的既有頁面。
- [ ] 後台沿用森林綠、灰綠背景、白卡、細邊框與輕陰影。
- [ ] 顏色、字級、間距與圓角使用既有 Token，沒有無必要的新色碼或任意尺寸。
- [ ] 頁面置於共用殼層，標題、副標與操作層級符合既有結構。
- [ ] 按鈕功能與文案一致，成功／錯誤／停用／處理中狀態可辨識。
- [ ] 表單有標籤，錯誤靠近欄位，送出失敗保留輸入。
- [ ] 表格欄位、金額、單位與狀態對齊一致，空資料與篩選無結果有下一步。
- [ ] 在手機（例如 375px）、平板（768px）、桌面（1280px、1440px）檢查版面；1024px 前後的側欄切換正常。
- [ ] 頁面無非預期水平捲動；表格與圖表僅在各自容器內捲動。
- [ ] 長對話框可捲動，標題、取消、儲存與關閉均可達；Escape 與焦點返回正常。
- [ ] 圖示按鈕有可讀名稱，鍵盤焦點可見，狀態不只靠顏色表達。
- [ ] 商品圖片維持比例，無圖／載入失敗有替代內容。
- [ ] 草稿、發布與即時狀態的回饋符合實際資料行為，相關頁面數量一致。
- [ ] 若有程式變更，已完成相應的語法、建置及操作檢查，並如實記錄未完成項目。

## 11. 可直接交給 AI 或開發者的指示

```text
請先閱讀專案根目錄 docs/UI_UX_GUIDELINES.md，以及最接近本次需求的 src/pages 頁面。
新增或修改內容需延續 鮮甜日嚐 營運管理後台：森林綠品牌、灰綠背景、白色卡片、細邊框、輕陰影與既有圓角。
重用 LayoutShell、src/index.css 的語意 Token、lucide-react 與既有資料操作；商品圖片使用 DishThumbnail。
遵守既有標題、按鈕、表單、表格、狀態標籤、對話框與手機版規則；完整處理空狀態、驗證錯誤及適用的非同步狀態。
區分目前已實作的功能與本規範中的新增要求，不將原型假資料或展示提示當作正式功能完成。
僅修改本次需求相關內容。完成後說明變更、檢查結果與尚未驗證的項目。
```

## 1. 專案概述

本專案為餐飲點菜後台管理系統，
主要供餐廳經營者管理商品、訂單及營運資訊。

以簡單、直覺、易於操作、一律白話，禁用工程語言為主要設計原則。

## 2. 技術棧

- React 19
- Vite 6
- JavaScript ES6+
- Tailwind CSS
- React Router
- npm

未經使用者同意，不得更換主要技術架構。

## 3. 程式碼規範

- 使用 Functional Components。
- 使用 React Hooks 管理狀態。
- 元件名稱使用 PascalCase。
- 變數及函式使用 camelCase。
- 優先使用語意化 HTML。
- 避免過度設計及不必要的依賴。

## 4. 元件開發原則

- 重複使用的 UI 元素應抽離為共用元件。
- 優先使用現有元件。
- 避免重複撰寫相同邏輯。
- 共用業務邏輯應抽離為 Custom Hooks。
- 每個元件應具有明確且單一的職責。

## 5. 專案結構

- src/components/ 共用元件
- src/pages/ 頁面元件
- src/layouts/ 共用版面配置
- src/hooks/ 自訂 Hooks
- src/services/ API 服務
- src/utils/ 工具函式
- src/constants/ 常數設定
- src/assets/ 靜態資源

## 6. UI/UX 規範

- 修改介面前，必須閱讀 docs/UI_UX_GUIDELINES.md。
- 所有頁面須支援響應式設計。
- 使用共用 Layout 管理頁面內距。
- 優先使用既有 Design Tokens。
- 保持整體視覺風格一致。

## 7. API 開發規範

- API 請求統一由 services 目錄管理。
- 禁止在頁面中硬編碼 API 網址。
- API Base URL 透過環境變數管理。
- 必須處理 Loading、Error、Empty 狀態。

## 8. 修改程式碼原則

- 修改前先確認現有架構。
- 遵循最小必要修改原則。
- 不修改與本次需求無關的功能。
- 不擅自刪除既有功能。
- 不擅自安裝非必要第三方套件。
- 不擅自執行 Git Push。

## 9. 驗證要求

- 完成修改後執行 npm run build。
- 若專案提供 lint 指令，執行 npm run lint。
- 確認修改未影響既有功能。
- 如無法完成驗證，須說明原因。

## 10. 回覆規範

- 使用繁體中文回覆。
- 簡要說明修改內容。
- 列出主要修改檔案。
- 說明驗證結果及尚未解決的問題。
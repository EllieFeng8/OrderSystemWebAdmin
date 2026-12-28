<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

## 在 WebStorm 編譯與啟動

使用 WebStorm 開啟專案根目錄後，可從右上角執行設定選單選擇：

- `Build Web`：按執行按鈕編譯，輸出至 `dist/`。
- `Start Web`：按執行按鈕啟動開發伺服器，並自動重新編譯修改內容。瀏覽器網址以 Run 視窗顯示的 Local 網址為準，預設為 `http://localhost:3000/`；若連接埠已被占用，會自動改用下一個。

第一次使用時請先在 Terminal 執行 `npm install`。若提示找不到 Node.js，請在 Settings → Languages & Frameworks → JavaScript Runtime 設定 Node.js interpreter。

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/d20f1cbc-6737-41a6-a82b-da9e660ca906

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## 程式語法檢查

在專案根目錄執行 `npm run lint`，檢查 `src/` 下的 JavaScript／JSX 與 `vite.config.js`。此指令使用 Vite 內建的 Oxc，不需啟動 esbuild.exe 子程式。遇到語法錯誤會列出檔案與原因，並回傳非零結束碼。這項檢查不包含 ESLint 風格規則或型別檢查。

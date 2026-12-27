# id-jne-vol 專案交接紀錄

## 專案定位與地區標記
- **產品名稱**：ID JNE/J&T Vol Weight（中文：印尼國內包裹體積重試算 / Bahasa Indonesia: Kalkulator Berat Volume JNE/J&T）
- **Slug / Repo**：`id-jne-vol` / `peterkuo/id-jne-vol`（預定）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ID`**（Indonesia，公開清單 `webApps` 標記 `data-region="ID"`）。
- **語系政策**：依 `(A)` 類規範，產品內文 UI 支援 `id` + `en`（不支援之首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明印尼地區。
- **目前版本**：**`v001 · Beta`**（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）外部白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs id-jne-vol --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs id-jne-vol
```

## GitHub 儲存庫與發布狀態
- **目前狀態**：已完成開發、全數本機驗收與乾淨本機 `git commit`（分支 `main`），並已登記至 Local 清單（`catalog.mjs --add id-jne-vol "ID JNE/J&T Vol Weight"`）。
- **待辦交接**：**待 GH 發布員統一建倉、推送 `origin/main`、啟用 GitHub Pages（`https://peterkuo.github.io/id-jne-vol/`）與投遞 `directory-queue`（帶 `data-region="ID"` 與 `Beta` 標籤）**。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` `1.30 kg` 浮點數邊界、÷6000/÷4000、Packing Kayu 2× 與木箱加成、`(A)` 類 `id`+`en` 語系回退、18 語系 `directory-names.json`、雙導流離線白名單、SW 一致性與孤兒控件檢查）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs id-jne-vol --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs id-jne-vol`（已取用與釋放 `concurrency-gate` 槽位）：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、22 個可見控件 0 溢位 0 遮擋且手機按鈕 ≥ 44×44px、`id`/`en` 切換、Packing Kayu／Cargo 切換、Reset＋Undo、`?` 彈窗 `#share` 與 `#moreApps`、`file://offline.html`）：ALL PASS

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據（2025–2026）：印尼國內快遞體積重標準公式 `(P × L × T) / 6000`（JNE Reg/YES、J&T Express、Pos Indonesia）與 `/ 4000`（JTR/Cargo）；整公斤 0.30 kg 進位容許規則（`≤ 0.30 kg` 捨去、`> 0.30 kg` 進位，最低計費 1 kg）；Packing Kayu 木箱加成實務（JNE/J&T `2×` 乘數與 Pos Indonesia `+8 cm / +2.5 kg` 實測估算）。

## 已知限制與下一步
- 各門市或電商平台合作折扣之 Packing Kayu 實際量測標準略有差異，本試算以公開 SOP 基準供比對參考。
- 待 GH 發布員建倉推送後，轉正（移除 `Beta`）前可補齊 5 角色黑盒假人驗貨（Persona QA）與實機 Safari / Chrome 安裝測試。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T02:02:04.882Z
- **GitHub 儲存庫**：https://github.com/peterkuo/id-jne-vol（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/id-jne-vol/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs id-jne-vol --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

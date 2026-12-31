# id-jne-vol 專案交接紀錄

## 專案定位與地區標記
- **產品名稱**：ID JNE/J&T Vol Weight（中文：印尼國內包裹體積重試算 / Bahasa Indonesia: Kalkulator Berat Volume JNE/J&T）
- **Slug / Repo**：`id-jne-vol` / `https://github.com/peterkuo/id-jne-vol`（Public，分支 `main`）
- **正式網址**：https://peterkuo.github.io/id-jne-vol/
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ID`**（Indonesia，公開清單 `webApps` 標記 `data-region="ID"`）。
- **語系政策**：依 `(A)` 類規範，產品內文 UI 支援 `id` + `en`（不支援之首選語系自動回退 `en`）；`tools/directory-names.json` 維持全 18 語系簡短名稱。
- **目前版本**：**`v003 · Beta`**（`calculator-kit v1.1.0` 純 L1 同位取代完成，頁首低調顯示 `v003 · Beta by TaiOne`）。

## R274 法規雙核與 `calculator-kit` 換代摘要（2026-12-31 / 2027-01-01）
- **R0 法規書**：[docs/LAW-SPEC.md](LAW-SPEC.md) 已完成獨立雙核並升格 `R0-VERIFIED`（`check-law-spec.mjs id-jne-vol --require-r0-verified` 通過，7 條來源 URL、獨立 5 筆/6 情境手算算例、無未決疑問）。
- **關鍵修正（解決原 `regional-ID-service` mismatch）**：
  - 將官方 **JNE JTR**（`jtr`：`÷ 5000`、最低 `10 kg`、`< 0.30 kg` 嚴格門檻 `≥ 1.3 → 2 kg`、單件超重附加費 `250–299 / 300–399 / 400–499 / 500 verify / >500` 與官方 `PK1/PK2/PK3 ÷ 6000`）與通用貨運代理公式 **`cargo`**（`÷ 4000` proxy）徹底分離。
  - **J&T Express** 預設木箱公式對齊官方 `jet.co.id/information/packaging`：`Actual + max(3 kg, 30% × Actual)`（`jnt30`）；保留 `double`（2×）與 `crate`（+8 cm / +2.5 kg）作為明確標示之非官方估算代理。
  - **JNE PK1/PK2/PK3** 採尺寸降冪排序（方向不變性），所有木箱模式套用單調性保底 `max(baseRoundedKg, pkRoundedKg)`（避免大尺寸 JTR `÷ 5000` 與 PK `÷ 6000` 倒掛）。
  - **ID-JNE-VOL-P1-001** 縮箱建議改以引擎完整重算（含實重、最低級距與木箱狀態），並補齊非法輸入撤回（含清空隱藏 `#compareSvg` 與停用複製）。
- **Parity Matrix**：既有功能全數 `preserved` / `improved` / `corrected`（零閹割）；保留 `id-jne-vol.state.v1` 無損遷移至 `state.v2`（`createRevisionSafeStorage`）與雙向回退演練（`jtr` / `lt300` / `jnt30` / `jnePk*` 採 `lossless: false` 保護防止降級洗白）。
- **保留之既有工作樹修正**：完整承接先前的 `ID-JNE-VOL-P1-001` 候選補丁與 T3 phase9 修正（`data-region="ID"`、`#language` 移入 `<dialog>`、`grid-template-columns: minmax(0, 1fr)`、手機安全區頂距）。

## 驗收與品質閘門結果（`v003`）
- `node tools/check-law-spec.mjs id-jne-vol --require-r0-verified`：PASS（`R0-VERIFIED`，0 errors / 0 warnings）
- `node tools/prepare-preview.mjs`：PASS（`v003`，單檔零 CDN `offline.html` 重建一致）
- `node --test tools/verify.mjs`：19/19 PASS
- `node tools/verify-calc-app.mjs id-jne-vol --require-law-spec --smoke`：PASS（`oracleCount: 11`、`r230Checks: 6`、`stability-lint --strict`: `0 error(s), 0 warn(s), 1 info`、`stability-smoke`: `8/8 gates`）
- **三方對拍與突變/遷移演練**：
  - 舊版 `origin/main:calc.js` × 新版 `CalculatorKit` × 獨立 BigInt Oracle（1,000 組相容情境）：`matched: 1000, regressions: 0, unresolved: 0`
  - 新官方規則獨立 Oracle（500 組，含 242 組 PK1/2/3 排列不變性與單調性不變量）：`500/500 PASS`
  - 雙向無損遷移與回退演練（含 `lossy` 阻斷、毀損與未來版本 `v2` 保護）：PASS
- **獨立唯讀評審團 2.1（實看桌機 `1280×800` 與手機 `390×844` 6 張最新截圖）**：**94 / 100 · PASS（0 P0 / 0 P1 / 0 P2）**；R105 / R110 / R053 / R098 / R203 / `tabular-nums` / 手機 `<header>` `44px` 全綠。

## 本機預覽、測試與發布指令
```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/verify-calc-app.mjs id-jne-vol --require-law-spec --smoke
node tools/preview.mjs
```

## 已知限制與下一步
- `LAW_META.reviewDue` 維持 `2026-12-31`（未因換代順延），2027-01-01 起頁面將自動顯示黃色複核提示橫條，後續年度請再核對三家快遞官網條款。
- 各門市合約折扣、目的港首 10 kg 基價與續重階梯、以及 JNE JTR 恰好 500 kg 的搬運附加費仍以櫃台為準。
- 轉正（移除 `Beta`）前可補齊 5 角色黑盒假人驗貨（Persona QA）與實機 Safari / Chrome 安裝測試。

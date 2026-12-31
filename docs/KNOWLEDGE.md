# id-jne-vol 專案知識庫

> 最後壓縮日期：2026-12-31
> 本檔為 `id-jne-vol` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓印尼網購賣家與寄件者在出貨前 1 秒算清 JNE、J&T Express、Pos Indonesia 的體積重（`P×L×T/6000`）、0.30 kg 進位容許與 Packing Kayu 木箱加成後的實際計費公斤數，避免櫃檯被加收超重運費或因差 1 cm 多跳 1 kg。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`ID`)**：僅針對印尼（ID）國內快遞計費規則設計，公開清單標記 `data-region="ID"`。
- **語系規則**：產品內文 UI 維護 `id`（印尼文）＋ `en`（英文），其餘語言依規範回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系。
- **100% 本機試算＋雙導流＋明確免責**：所有包裹尺寸與費率只存本機 `localStorage`，零上傳、零外部 CDN；`#share` 放「？」彈窗頂端、`#moreApps` 固定放「？」彈窗底部；結果區與「？」頁明示「僅供本機試算參考，非正式法律／稅務／財務意見」。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Indonesia domestic courier (JNE, J&T, Pos Indonesia) volumetric weight (L*W*H/6000) vs actual weight, rounding rules, and packing kayu surcharge」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜整數克數算術防 IEEE-754 進位誤判｜在 JavaScript 浮點數下，`30 × 20 × 13 / 6000 = 1.3`，但 `1.3 - 1 = 0.30000000000000004 > 0.3`；若直接以浮點數比較 `frac <= 0.3` 會誤將剛好在 JNE/J&T 0.30 kg 容許邊界內的 `1.30 kg` 進位成 `2 kg`。｜`calc.js` 一律先轉成整數克數 `Math.round(rawKg * 1000)` 再取餘數與 `300g` 比較，並在 `tools/verify.mjs` 列為必測邊界案例。
- `2026-12-27`｜Packing Kayu 雙模式對齊印尼實務｜印尼國內快遞對木箱（Packing Kayu）存在兩種常見實務：JNE/J&T 門市常見直接將計費重 `2×`，而 Pos Indonesia 實務多以加裝木框後之外部尺寸（約 `+8 cm` 與木架重 `+2.5 kg`）重新量測計費。｜預設採各快遞慣例，並於「？」設定區提供切換以供對照。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-31`｜R274 分離 `jtr` 與 `cargo` 代理公式｜舊版 `COURIERS.cargo` 將 `JTR / Cargo` 混為 `÷ 4000 / min 1 kg`，但 JNE 官網 `jne.co.id/jtr-en` 明載 JTR 為 `÷ 5000 / min 10 kg / <1.3→1、≥1.3→2 kg` 且具 250–500+ kg 附加費與 PK1/2/3 `÷ 6000` 木箱式；J&T 官方木箱為 `Actual + max(3 kg, 30% × Actual)`；Pos Indonesia 為 `÷ 6000` 且 `≤ 300 g`（`1300 g → 1000 g`）。｜保留 `cargo` 作為明確標示的非官方代理以相容既有 `state.v1`，新增獨立 `jtr` 官方選項與 `jnt30` / `jnePk1–3`。
- `2026-12-31`｜PK1/2/3 方向不變性與木箱單調性保底｜若對輸入欄位 `L` 機械加 `+13/+17/+19`，`10×30×20` 與 `30×20×10` 結果會差 33%；且 JTR `÷ 5000` 在大於 ~120 cm 立方時會高於 PK `÷ 6000` 導致木箱反變輕。｜在 L1 `descriptor.json` 以 `max`/`mid`/`min` 降冪排序尺寸，並對所有木箱模式套用 `max(baseRoundedKg, pkRoundedKg)` 保底，UI 觸發時揭露差異。
- `2026-12-31`｜`calculator-kit` v1.1 純 L1 換代與 `v1` 無損遷移｜`calc.js` 改為 `CalculatorKit.createCalculatorEngine` 瘦轉接層，全數以 BigInt 有理數計算；`state.v2` 透過 `createRevisionSafeStorage` 無損承接 `state.v1`，含 `jtr`/`lt300`/`jnt30`/`jnePk*` 時禁止無條件降回 `v1`（`lossless: false`）。
- `2026-12-31`｜`calc.js` 避免裸 `src =` 與 `localStorage` 字樣｜`tools/verify.mjs` 與 `tools/history.mjs` 的靜態白名單會攔截 `/(?:href|src)\s*=/i` 與裸 `localStorage`；`LAW_META` 須以靜態字面量宣告以通過 `stability-lint --strict` 的 `law-meta-missing`；`descriptor.json` 中由 `lookup`/`logic.if` 輸出的字串數字須經 `math.add(..., 0)` 轉為 `BigInt`。
- `2026-12-31`｜`#compareSvg` 上下分離零碰撞與撤回狀態｜`viewBox="0 0 420 108"` 將級距實線標籤固定上方 `y: 14`、容許虛線標籤固定下方 `y: 103`，根除整數公斤（如 JTR `18 kg` 與 `<0.3`）重疊；非法輸入撤回時同步清空並隱藏 `#compareSvg` 與清空 `#exactNote`；`id` 語系動態數值與提示統一使用 `,` 小數點（`lt300` 顯示 `< 0,30 / 0,299 kg max` 防四捨五入誤導）。
- `2026-12-31`｜R274 法規書獨立雙核與評審團 2.1 閉環｜`docs/LAW-SPEC.md` 通過 `R0-VERIFIED`，獨立評審團 2.1 兩輪實看桌機/手機 6 張截圖達 **94/100 PASS（0 P0/P1/P2）**，`verify-calc-app --require-law-spec --smoke` 全綠。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）

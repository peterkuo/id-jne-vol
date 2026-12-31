# LAW-SPEC — `id-jne-vol` (`ID / Indonesia` `2026` Published Courier Terms)

> **Truth-First Constitution (R274 r3 #3431)**:
> 1. No `descriptor.json`, engine code, UI change, or Oracle is authored until this specification completes R0 independent dual verification (`R0-VERIFIED`) and passes `node tools/check-law-spec.mjs id-jne-vol --require-r0-verified`.
> 2. Any reported carrier term change must pass Section 6 (Change Verification Gate Log) before altering calculation rules.
> 3. Every ground-truth spot check in Section 4 is hand-derived directly from the Section 2 official primary sources, NOT from legacy application output.

---

## 1. Metadata & Effective Window

- **App Slug**: `id-jne-vol`
- **Primary Model / Region**: `A+F (L1)` · `ID` (`timeZone`: `Asia/Jakarta`, currency: `IDR`, `moneyDigits: 0`)
- **Active Law Window**: `2025-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
- **R0 Status**: `R0-VERIFIED`（Checked At: `2026-12-31` UTC / `2027-01-01` UTC+8）
- **Rule pin**:
  - `ID.JNE.JTR.weight@2026.1` — Service: JNE Trucking (`jtr`), active window `2025-01-01` to `2026-12-31` (official pages publish no historical effective date; pinned to verification window ending `2026-12-31`). Sources: S1, S2, S3. Excludes motorcycle JTR Motor (`cc`-based tariffs), insurance premiums, and destination tariffs.
  - `ID.JNT.regular.weight@2026.1` — Service: J&T Express domestic parcel (`jnt`), active window `2025-01-01` to `2026-12-31`. Sources: S4, S5. Excludes J&T Super/DOC special contracts and destination tariffs.
  - `ID.POS.domestic.weight@2026.1` — Service: Pos Indonesia domestic parcel (`pos`), active window `2025-01-01` to `2026-12-31`. Source: S6 (published terms corroborated via search-indexed Pos Indonesia / PosFIN text; live page uses JS rendering). Excludes international EMS and parcels above 50.3 kg.
  - `ID.CONV.reg6000.proxy@2026.1` — **Non-official industry convention**: JNE Reg/YES volumetric divisor `6000` & `≤ 0.30 kg` tolerance (`jne`), generic Indonesian land/sea cargo proxy `÷ 4000` (`cargo`), `2×` wooden-crate multiplier (`double`), and `+8 cm per side / +2.5 kg` crate margin (`crate`). Explicitly labeled as estimation proxies, NOT statutory law.
  - **Offline snapshot note**: All pinned parameters live in `tools/calculator-kit/descriptor.json` (read-only pin; never writes back to shared libraries). Missing, out-of-window, or unsupported `evaluationDate` values halt calculation.
- **Review**: Prepared by reading live official JNE and J&T pages (HTTP 200), inspecting JNE's official wooden-packing formula image (`645082b39a495.png`), and corroborating Pos Indonesia's published domestic terms. Independently dual-verified in read-only review (2 rounds): confirmed all primary-source transcriptions, exact BigInt rational derivations, all 5 spot checks (Cases 1–5b), packing-kayu monotonicity floor, JTR surcharge partitioning (including `500 kg` undecided `verify` state), and orientation-invariant descending sort for `PK1/2/3`. Promoted to `R0-VERIFIED`. Non-official industry proxies (`÷ 4000`, `2×`, `+8 cm / +2.5 kg`, and JNE Reg/YES `÷ 6000`) are explicitly segregated from published carrier terms.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Carrier Document | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | JNE Express — JTR (JNE Trucking) Official Terms (Items A.1–A.7) | `2025-01-01` – `2026-12-31` (page omits historical start date; checked `2026-12-31`) | `in-force` | `https://jne.co.id/jtr-en` |
| S2 | JNE Express — JTR Official FAQ (below-10 kg minimum billing rule) | `2025-01-01` – `2026-12-31` (page omits historical start date; checked `2026-12-31`) | `in-force` | `https://jne.co.id/faq-jtr` |
| S3 | JNE Express — JTR Wooden Packing Formula Sheet (linked under S1 Item A.7: m³ crate tariffs & PK1/PK2/PK3 ÷ 6000) | `2025-01-01` – `2026-12-31` (checked `2026-12-31`) | `in-force` | `https://www.jne.co.id/cfind/source/images/upload/645082b39a495.png` |
| S4 | J&T Express — Help Center: Actual Weight Rounding & Volumetric Formula (30×60×30 cm, 2.32 kg official example) | `2025-01-01` – `2026-12-31` (page omits historical start date; checked `2026-12-31`) | `in-force` | `https://help.jet.co.id/web-show/NXRTVktVTE4xOHRoWHJMdDRFRldsdz09` |
| S5 | J&T Express — Packaging Information (volumetric ÷ 6000 & wooden packing `Actual + max(3 kg, 30% × Actual)`) | `2025-01-01` – `2026-12-31` (checked `2026-12-31`) | `in-force` | `https://www.jet.co.id/information/packaging` |
| S6 | Pos Indonesia — Official Domestic Shipping Guide & Terms (÷ 6000 & 300-gram tolerance `1300 g → 1000 g` up to `50,300 g`) | `2025-01-01` – `2026-12-31` (corroborated from indexed Pos Indonesia S&K; JS SPA page checked `2026-12-31`) | `in-force` | `https://posindonesia.co.id/en/articles/post-office-shipping-rates-and-how-to-calculate-them` |
| S7 | JNE Express — Top FAQs (wooden packing availability & counter packaging policy) | `2025-01-01` – `2026-12-31` (checked `2026-12-31`) | `in-force` | `https://jne.co.id/faq` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

**Carrier Service Presets** (explicitly separating JNE JTR from Generic Cargo):

| Service ID | Label | Divisor | Min Chargeable Weight | Default Rounding Boundary | Default Packing Kayu Mode | Basis |
|---|---|---:|---:|---|---|---|
| `jne` | JNE Reg / YES | `6000` | `1 kg` | `lte300` (`≤ 0.30 kg` down) | `double` (`2×` counter proxy) | Industry standard (`6000` / `0.30 kg`); counter proxy clearly flagged |
| `jnt` | J&T Express | `6000` | `1 kg` | `lte300` (`≤ 0.30 kg` down)* | `jnt30` (`actual + max(3 kg, 30% × actual)`) | Official S4 (`6000`) & S5 (`jnt30`) |
| `pos` | Pos Indonesia | `6000` | `1 kg` | `lte300` (`≤ 0.30 kg` down) | `crate` (`+8 cm / +2.5 kg` proxy) | Official S6 (`6000`, `1300 g → 1000 g`) |
| `jtr` | JNE JTR (Trucking) | `5000` | `10 kg` | **`lt300`** (`< 0.30 kg` down; `≥ 0.30 kg` up) | `jnePk1` (`(P+13)(L+5)(T+5) / 6000`) | Official S1, S2, S3 |
| `cargo` | Generic Cargo (÷4000) | `4000` | `1 kg` | `lte300` (`≤ 0.30 kg` down) | `double` (`2×` counter proxy) | Non-official local cargo convention proxy |

*\*Note on S4 wording for J&T: S4 explicitly writes "di bawah 1,3 kg akan dihitung menjadi 1 kg; di atas 1,3 kg akan dihitung menjadi 2 kg" without specifying exact `1.300 kg`. Default `auto` applies the Indonesian 300-gram convention (`lte300`), and the Help rule selector lets users switch explicitly between `≤ 0.30 kg`, `< 0.30 kg`, and `Strict Ceil (0 kg)`.*

**JNE JTR Wooden Packing Dimension Formulas (S3 verbatim image transcription)**:
- **PK 1** (without Styrofoam): `((L + 13) × (W + 5) × (H + 5)) / 6000` (kg)
- **PK 2** (full Styrofoam): `((L + 17) × (W + 9) × (H + 9)) / 6000` (kg)
- **PK 3** (full Styrofoam + bubble wrap): `((L + 19) × (W + 12) × (H + 12)) / 6000` (kg)
- Crate volume reference (displayed as informational note only, separate from freight kg, rounded `HALF_UP` to integer IDR): `round_half_up(L × W × H × 400,000 / 1,000,000)` (Kayu / Crate) or `× 650,000 / 1,000,000` (Kayu Triplek).

**JNE JTR Heavy Handling Surcharge per Parcel (S1 Item A.6, informational output / warning when `courier === 'jtr'`)**:
- Surcharge lookup key: **`finalRoundedKg`** (single-parcel billable weight; S1 footnote `*` states multi-parcel connotes are evaluated per parcel, e.g. five 50 kg parcels totaling 250 kg incur no surcharge). Note S1 intro reads *"over 250kg"* while the tariff table begins at `250 – 299kg`; this specification follows the explicit tariff table (`250 kg → Rp 150,000`).
- `0 – 249 kg`: `Rp 0` (`status: none`)
- `250 – 299 kg`: `Rp 150,000` (`status: applied`)
- `300 – 399 kg`: `Rp 200,000` (`status: applied`)
- `400 – 499 kg`: `Rp 300,000` (`status: applied`)
- `500 kg` (exact boundary gap in S1 wording between `400–499 kg` and `> 500 kg`): `status: verify` (amount undecided / `null` — flagged *"Verify at counter (S1 lists 400–499 kg and >500 kg)"*; never falsely displayed as confirmed free `Rp 0`)
- `> 500 kg`: `Rp 600,000` (`status: applied`, or actual equipment cost at counter)
- Surcharge is always reported **separately** from `finalCost` (`finalRoundedKg × ratePerKg`).

### 3.2 Formula, Calculation Order & Exact Rounding Semantics

All numeric computations execute in **exact BigInt integer arithmetic** (zero IEEE-754 floating point):
- Dimensions `L, W, H` use `scale = 1` (tenths of cm, `1.0`–`500.0 cm` → `10n`–`5000n`).
- Actual weight `A` uses `scale = 3` (grams, `0.100`–`1000.000 kg` → `100n`–`1000000n`).
- Shipping rate per kg `R` uses `moneyDigits = 0` (`IDR` integer, `0`–`5,000,000`).
- **Exact Volumetric Rational**: `volNum = lenT × widT × heiT` with implicit denominator `D` (`divisor` ∈ `{4000, 5000, 6000}`), because `(cm × 10)³ / 1000 = cm³` cancels the `1000` gram factor identically: `volGramsExact = volNum / D`.
- **Exact Base Comparison Rational**: `actualNum = actualGrams × D`; `baseWinNum = max(volNum, actualNum)` over denominator `D`.
- **Exact Tolerance Rounding** for `winNum` over denominator `D` (where `unitNum = 1000 × D`):
  - `wholeKg = TRUNC(winNum / unitNum)`
  - `remNum = winNum - wholeKg × unitNum`
  - `strict` (`0 g`): `rounded = remNum > 0 ? wholeKg + 1 : wholeKg`
  - `lte300` (`≤ 300 g`): `rounded = remNum > 300 × D ? wholeKg + 1 : wholeKg`
  - `lt300` (`< 300 g`, JNE JTR): `rounded = remNum >= 300 × D ? wholeKg + 1 : wholeKg` (S1 Item 3 states `< 1.3 kg → 1 kg, ≥ 1.3 kg → 2 kg` on actual weight; extrapolated per Indonesian courier practice to every `< N.3 / ≥ N.3` kg tier and applied symmetrically to volumetric weight)
  - `finalKg = max(minKg, rounded)` (`minKg = 10` for `jtr`, `1` for all other presets).
- **Packing Kayu Methods** (applied when `packingKayu === true`; **monotonicity floor**: `finalRoundedKg = max(baseRoundedKg, pkRoundedKg)` so adding wooden crating never produces a lower chargeable weight or negative `kayuExtraCost` even when S1 `÷ 5000` and S3 `÷ 6000` diverge above ~120 cm):
  - `double` (**non-official counter proxy**): `finalRoundedKg = baseRoundedKg × 2`.
  - `crate` (**non-official estimation proxy**): `L+8, W+8, H+8` (using courier's divisor `D`), `actual + 2500 g`, take `max`, apply tolerance rounding & `minKg`, then `max(baseRoundedKg, ...)`.
  - `jnt30` (**official S5**): `extraGrams = max(3000, round_half_up(actualGrams × 30 / 100))` computed on **unrounded** `actualGrams` (per S5 literal *"Actual Weight"*; integer expression `(actualGrams × 30 + 50) / 100`), `finalActualGrams = actualGrams + extraGrams`, compare `max(baseVolNum, finalActualGrams × D)`, apply tolerance rounding & `minKg`, then `max(baseRoundedKg, ...)`.
  - `jnePk1` / `jnePk2` / `jnePk3` (**official S3**, **orientation-invariant**): sort input dimensions descending `dMax ≥ dMid ≥ dMin` so `P = dMax` receives the larger padding (`+13/+17/+19 cm`) and `dMid, dMin` receive `+5/+9/+12 cm`; compute `(dMax + padP) × (dMid + padW) × (dMin + padH)` with divisor **`6000`**, compare against `actualGrams × 6000`, apply tolerance rounding & `minKg`, then **`max(baseRoundedKg, pkRoundedKg)`** (UI discloses S1 `÷ 5000` vs S3 `÷ 6000` difference when `jtr` crate triggers the floor).
- **Base Cost & Final Cost (`IDR`, 0 decimals)**:
  - `baseCost = baseRoundedKg × ratePerKg`
  - `finalCost = finalRoundedKg × ratePerKg`
  - `kayuExtraCost = finalCost - baseCost`
  - Note: JTR heavy handling surcharge (`S1 Item A.6`) is computed separately as `handlingSurchargeIdr` and surfaced cleanly so base `kg × ratePerKg` remains transparent.
- **Trim-Box Hint (`ID-JNE-VOL-P1-001`)**: Only displayed when reducing the longest box side by `trimCm` (≤ 10 cm, leaving side ≥ 1 cm) is **verified by full re-evaluation** (including `actualKg`, `minKg`, and active `packingKayu` mode) to strictly lower `finalRoundedKg`.
- **Official Rules vs Non-Official Conventions / Proxies**:
  - **Published Official Rules**: JNE JTR `÷ 5000`, `min 10 kg`, `< 1.3 kg → 1 / ≥ 1.3 kg → 2`, handling surcharges (S1/S2); JNE PK1/PK2/PK3 `÷ 6000` (S3); J&T `÷ 6000` & `actual + max(3 kg, 30% × actual)` (S4/S5); Pos Indonesia `÷ 6000` & `≤ 300 g` tolerance (S6).
  - **Local Conventions / Estimation Proxies**: JNE Reg/YES `÷ 6000` & `≤ 0.30 kg` default, J&T exact `1.300 kg` tie-break (`lte300`), Generic Cargo `÷ 4000`, `2×` packing kayu counter quote proxy, and `+8 cm / +2.5 kg` crate margin proxy. All proxies are explicitly labeled in the UI and Help dialog.

### 3.3 Eligibility, Exceptions & Exclusions

- Domestic Indonesian parcels only (`ID`).
- Excludes destination-specific Rp/kg rate lookups (user supplies their counter/app rate per kg in IDR; for JTR, a single `ratePerKg` is a flat-rate simplification whereas actual destination tariffs may charge a 10 kg base fee plus a per-kg increment).
- Excludes cargo insurance (`0.2% × value + Rp 5,000` admin fee on JNE JTR), motorcycle flat-cc tariffs (`JTR MOTOR`), international shipments, dangerous goods, and corporate contract discounts.
- Excludes multi-parcel connote surcharge waiver details (S1 notes per-parcel threshold of 250 kg; calculator models a single parcel).
- Pos Indonesia published 300 g tolerance explicitly covers up to `50,300 g` (50 kg tier); heavier Pos shipments require counter confirmation.

---

## 4. Independent Ground-Truth Spot Checks（5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary carrier terms BEFORE coding `descriptor.json` or modifying engines:

1. **Case 1 (S1/S2 JNE JTR Small Parcel Minimum 10 kg)**: `courier=jtr`, `15×10×10 cm`, `actual=2.0 kg`, `rate=Rp 5,000/kg`, `packingKayu=false`, `toleranceMode=auto` (`lt300`) → `vol = 15×10×10 / 5000 = 0.300 kg`; `max(0.300, 2.0) = 2.0 kg`; rounded `2 kg`, then JTR minimum floor `max(10, 2)` = **`10 kg`**, `finalCost = Rp 50,000`
2. **Case 2 (S1 JNE JTR Dimensional Weight ÷ 5000)**: `courier=jtr`, `60×50×30 cm`, `actual=4.0 kg`, `rate=Rp 8,000/kg`, `packingKayu=false`, `toleranceMode=auto` (`lt300`) → `vol = 90,000 / 5000 = 18.000 kg`; `max(18.000, 4.0) = 18.000 kg`; exact `18 kg ≥ 10 kg` = **`18 kg`**, `finalCost = Rp 144,000`
3. **Case 3 (S4 J&T Express Official Help Center Example)**: `courier=jnt`, `30×60×30 cm`, `actual=2.32 kg`, `rate=Rp 10,000/kg`, `packingKayu=false`, `toleranceMode=auto` (`lte300`) → `vol = 54,000 / 6000 = 9.000 kg`; `actual = 2.32 kg` (would round to 3 kg); `max(9.000, 2.32) = 9.000 kg` = **`9 kg`**, `baseWinner = volumetric`, `finalCost = Rp 90,000`
4. **Case 4 (S6 vs S1 Exact 1.300 kg Tolerance Cliff)**: `30×20×13 cm`, `actual=0.5 kg`, `rate=Rp 10,000/kg`, `packingKayu=false`, `toleranceMode=auto` → `vol = 7,800 / 6000 = 1.300 kg`; under **`pos` (`lte300`)** remainder `300 g ≤ 300 g` stays **`1 kg`** (`Rp 10,000`), whereas under **`jtr` (`lt300` with `50×50×20.6 cm = 51,500 / 5000 = 10.300 kg`, `actual=1.0 kg`)** remainder `300 g ≥ 300 g` rounds UP to **`11 kg`** (`Rp 110,000`)
5. **Case 5 (S5 J&T Official Wooden Packing Formula + S3 JNE PK1 Orientation-Invariant Formula)**:
   - (a) `courier=jnt`, `20×15×10 cm` (`vol=0.500 kg`), `actual=2.0 kg`, `rate=Rp 10,000/kg`, `packingKayu=true`, `kayuMethod=auto` (`jnt30`) → `baseKg = 2 kg`, `30% × 2,000 g = 600 g < 3,000 g` → minimum extra **`+3.000 kg`** → `finalActual = 5.000 kg`, `max(0.500, 5.000)` = **`5 kg`**, `finalCost = Rp 50,000` (and for `actual=20.0 kg`: `baseKg = 20 kg`, `30% × 20,000 g = 6,000 g ≥ 3,000 g` → **`26 kg`**, `finalCost = Rp 260,000`);
   - (b) `courier=jne`, `10×30×20 cm` (sorted descending `30×20×10`), `actual=1.5 kg`, `rate=Rp 10,000/kg`, `packingKayu=true`, `kayuMethod=jnePk1` → `baseVol = 1.000 kg`, `baseKg = 2 kg`, `PK1 = (30+13)×(20+5)×(10+5) / 6,000 = 43×25×15 / 6,000 = 16,125 / 6,000 = 2.6875 kg`; `max(2.6875, 1.500) = 2.6875 kg`; `rem = 687.5 g > 300 g` → **`3 kg`**, `finalCost = Rp 30,000`

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-31` | Initial R0 audit flagged JNE JTR mismatch (`COURIERS.cargo` mixed `JTR / Cargo` with `÷ 4000` and `min 1 kg` instead of official `÷ 5000`, `min 10 kg`, and `< 1.3 kg` rounding) | `verified-enacted-in-force` | S1, S2, S3 | Separated `jtr` (`÷ 5000`, `min 10 kg`, `lt300`, `jnePk1/2/3`) from generic `cargo` (`÷ 4000` proxy); added official J&T `jnt30` wooden packing option; R0 dual-verified and cleared for build |
| `2026-12-31` | Prior candidate patch `ID-JNE-VOL-P1-001` (longest-side trim hint ignored actual weight / min / packing kayu) | `implementation-bug` | Internal defect review | Preserve guard and upgrade to full re-evaluation check against final chargeable weight before showing trim hint |

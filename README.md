# ID JNE/J&T Vol Weight (`id-jne-vol`)

**Live App**: https://peterkuo.github.io/id-jne-vol/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable volumetric weight & packing kayu surcharge calculator for Indonesian domestic courier shipments (`ID` region only — JNE, J&T Express, Pos Indonesia, JTR/Cargo).

> **Disclaimer**: For local estimation reference only — not official legal, tax, financial, or final carrier billing advice. Separates verified 2025–2026 carrier terms (**JNE JTR** `÷5000`, min `10 kg`, `<1.3/≥1.3 kg`, handling surcharges, `PK1–PK3 ÷6000`; **J&T Express** `÷6000`, wooden packing `Actual + max(3 kg, 30% × Actual)`; **Pos Indonesia** `÷6000`, `≤300 g` tolerance) from non-official proxies (`JNE Reg/YES ÷6000`, `Cargo ÷4000`, `2×`, `+8 cm / +2.5 kg`).

## Features

- **Exact BigInt Engine (`calculator-kit v1.1.0`)**: Runs volumetric vs actual weight comparisons, exact rational rounding boundaries, and IDR cost estimates in pure L1 BigInt arithmetic — zero floating-point drift.
- **5 Separated Courier Presets**: **JNE Reg / YES** (`÷6000*`), **J&T Express** (`÷6000`, official `+30% / min 3 kg` wooden packing), **Pos Indonesia** (`÷6000`, `≤0.30 kg`), **JNE JTR** (`÷5000`, min `10 kg`, strict `<0.30 kg`, `PK1–PK3`, heavy handling surcharges), and **Cargo** (`÷4000*` proxy).
- **Packing Kayu & Trim Hint**: Toggle standard vs wooden crate with courier defaults or manual overrides (`2×`, `+8 cm / +2.5 kg`, J&T `+30%`, JNE `PK1/PK2/PK3` with orientation-invariant dimension sorting and monotonicity floor). Box-trim tips are verified against full re-evaluation (actual weight, min tier, and packing mode).
- **100% Local & Offline**: Non-destructive `state.v1` → `state.v2` migration with cross-tab conflict guard. Zero external runtime CDNs, zero data uploads.
- **Languages**: Supports Bahasa Indonesia (`id`) and English (`en`) UI per `(A)`-class region-specific rules (`ID`), with consistent comma decimals in Indonesian mode.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/id-jne-vol/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)

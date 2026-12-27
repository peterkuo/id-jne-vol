# ID JNE/J&T Vol Weight (`id-jne-vol`)

**Live App**: https://peterkuo.github.io/id-jne-vol/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable volumetric weight & packing kayu surcharge calculator for Indonesian domestic courier shipments (`ID` region only — JNE, J&T Express, Pos Indonesia, JTR/Cargo).

> **Disclaimer**: For local estimation reference only — not official legal, tax, financial, or final carrier billing advice. Calculations model 2025–2026 Indonesian domestic courier formulas (`L×W×H/6000` and `/4000`), `0.30 kg` rounding tolerance, and packing kayu practices (`2×` multiplier or crating margin).

## Features

- **Volumetric vs Actual Weight Comparison**: Instantly compares `(L × W × H) / divisor` against actual scale weight and computes the chargeable weight (`kg`) with an inline SVG comparison bar.
- **Indonesian Rounding Tolerance (`0.30 kg`)**: Uses integer-gram math so exact boundaries like `1.30 kg` stay `1 kg` while `1.31 kg` rounds up to `2 kg`, plus a live buffer / box-trim tip to avoid paying an extra kg tier.
- **Courier Presets**: One-tap switching between **JNE Reg / YES** (`÷ 6000`), **J&T Express** (`÷ 6000`), **Pos Indonesia** (`÷ 6000`), and **JTR / Cargo** (`÷ 4000`), plus **Strict Ceil** vs **0.30 kg Tolerance** in Help (`?`).
- **Packing Kayu Surcharge**: Toggle between standard packaging and **Packing Kayu (Wooden Crate)** with courier-default or manual override (`2×` weight multiplier vs `+8 cm / +2.5 kg` crate margin) and optional Rp/kg cost estimate.
- **100% Local & Offline**: All inputs and preferences stay in browser `localStorage`. Zero external runtime CDNs, zero data uploads.
- **Languages**: Supports Bahasa Indonesia (`id`) and English (`en`) UI per `(A)`-class region-specific rules (`ID`).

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

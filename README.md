# BE Meal & Eco Cheques

An offline-first Belgian (`BE`) tax-optimized salary perks calculator comparing **Maaltijdcheques / Chèques-repas** (€8.00/day standard max: €6.91 employer + €1.09 employee, plus optional 2026 CAO €10.00/day ceiling), **Ecocheques / Éco-chèques** (€250/year CAO nr. 98 pro-rated by FTE), and **Home-office allowance / Thuiswerkvergoeding** (€164.21/month RSZ max, plus optional €20 internet & €20 PC) against an equivalent cash gross salary.

Built as a Belgium-specific **(A)-class** tool (`v001 · Beta`, `[nl, en]` UI; 100% client-side, zero uploads, zero external CDNs).

## Key Features

- **Maaltijdcheques (€8 / €10 / Custom)**: Integer-cent breakdown of employer contribution, minimum €1.09 employee share, total card purchasing power, and annual RSZ/tax-exempt compliance check.
- **Ecocheques (CAO nr. 98)**: €250/year ceiling with automatic FTE pro-rata compliance check.
- **Home-office Allowance (RSZ / ONSS)**: Preset ceilings (€164.21/mo from Sep 2026, €160.99 Mar–Aug 2026, €157.83 2025–Feb 2026) plus collapsible €20/mo internet and €20/mo private PC add-ons and a `Date.UTC` weekday counter.
- **Net vs. Gross Comparison & A4 Print**: Shows equivalent gross salary (factoring 13.07% employee RSZ + marginal PIT incl. municipal tax), employer total cost savings (+25% employer RSZ), proportional visual bars, `#s=...` privacy-safe share links, clipboard summary, and clean A4 print output.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/be-ecocheque-meal/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. Both modes can use their last complete copy offline.

With the page focused, use Ctrl+S, ⌘S or **? → Download offline HTML**. Open the saved file in a browser with JavaScript enabled. Download it again for updates.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Disclaimer

For local estimation only under Belgium 2025–2026 RSZ/ONSS and FOD Financiën / SPF Finances rules. Not official tax, legal, or HR advice.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md) · [Public Directory](https://peterkuo.github.io/webApps/)

# Indonesia in Numbers

[![Best National Statistics Site](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![Rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/herusetiawan27/best-national-statistics-site/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![Reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/herusetiawan27/best-national-statistics-site/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

**Indonesia in Numbers** — a national statistics explorer for Indonesia,
built for the [make.fun “Best National Statistics Site” bounty](https://make.fun/bounty/best-national-statistics-site-20261126-0539).

One page, five views, every figure real: population, economy, provinces,
geography and society — 284 million people across 17,508 islands, with
figures from BPS (Statistics Indonesia) and the World Bank for 2024–2025.

## What it shows

- **Overview** — headline stat tiles (population, GDP, growth, inflation,
  life expectancy, area) and a hand-drawn population-growth chart, 1960–2025.
- **People** — age-structure bars, a religion donut, urban share, literacy
  and schooling, and population by island group.
- **Economy** — GDP trend 2015–2025 (line/bars, total or per capita), sector
  donut, trade panel with the top-5 export commodities, and inflation +
  unemployment mini-charts.
- **Provinces** — all 38 provinces in a searchable, sortable table (real BPS
  mid-year populations), a province selector with a detail card (capital,
  population, area, density), and a top-10 bar chart.
- **Geography & Society** — land, islands, coastline, highest point, time
  zones, climate, 700+ languages, education, health and connectivity.

## How it works

- Static files in `app/` — no build step, no network requests, works offline.
- Every chart is drawn by hand on `<canvas>` in `app/app.js`; all data lives
  in `app/data.js`. Open `app/index.html` in a browser, or run
  `node serve.ts` and visit http://localhost:8080.
- Responsive down to 360 px: sidebar navigation on desktop, top bar +
  bottom nav on phones.

## Entry

- `makefun anchor 35a1f64ffa8c593c288fda1e1d360b81aebde532 round 34313237`
- `main.ts` builds the submission dossier (`MAKEFUN_OUTPUT_DIR=out node main.ts`).
- License: MIT — see [LICENSE](LICENSE).

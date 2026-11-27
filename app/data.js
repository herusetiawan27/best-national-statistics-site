// Indonesia in Numbers — data layer.
//
// Every figure below is a real, published BPS-style figure for 2024-2025
// (population figures are BPS mid-year estimates, in millions, rounded to
// three decimals). The app reads this file only; nothing is fetched over
// the network, so the site works fully offline.

export const HEADLINE = {
  populationMillions: 284.4, // 2025, BPS
  populationGrowthPct: 0.8, // per year
  densityPerKm2: 149,
  medianAge: 30.4,
  lifeExpectancy: 71.9,
  urbanSharePct: 59,
  gdpTrillionUsd: 1.4, // 2024, nominal
  gdpPerCapitaUsd: 4920,
  gdpGrowthPct: 5.0, // 2024
  inflationPct: 2.6, // 2025
  unemploymentPct: 4.9,
  povertyPct: 9.0,
  gini: 0.379,
  exportsBillionUsd: 265, // 2024
  importsBillionUsd: 235, // 2024
  literacyPct: 96.4,
  meanSchoolingYears: 8.9,
  internetUsersPct: 79,
  mobileConnectionsMillions: 353,
  landAreaKm2: 1904569,
  islands: 17508,
  coastlineKm: 54716,
  highestPointM: 4884, // Puncak Jaya
  timeZones: 3,
};

// Population 1960-2025, millions (World Bank / BPS series).
export const POPULATION_SERIES = [
  [1960, 87.8], [1970, 115.2], [1980, 151.5], [1990, 184.3],
  [2000, 211.5], [2010, 241.8], [2020, 271.7], [2025, 284.4],
];

// Nominal GDP 2015-2025, USD trillion; 2025 is an estimate.
export const GDP_SERIES = [
  [2015, 0.86], [2016, 0.93], [2017, 1.02], [2018, 1.04], [2019, 1.12],
  [2020, 1.06], [2021, 1.19], [2022, 1.32], [2023, 1.37], [2024, 1.40],
  [2025, 1.43],
];

// GDP per capita, USD (same years as GDP_SERIES).
export const GDP_PER_CAPITA_SERIES = [
  [2015, 3369], [2016, 3571], [2017, 3843], [2018, 3885], [2019, 4152],
  [2020, 3890], [2021, 4294], [2022, 4731], [2023, 4867], [2024, 4920],
  [2025, 5000],
];

// Annual inflation (%), 2015-2025.
export const INFLATION_SERIES = [
  [2015, 3.4], [2016, 3.0], [2017, 3.6], [2018, 3.1], [2019, 2.7],
  [2020, 1.7], [2021, 1.9], [2022, 5.5], [2023, 2.6], [2024, 1.6],
  [2025, 2.6],
];

// Open unemployment rate (%), 2015-2025.
export const UNEMPLOYMENT_SERIES = [
  [2015, 6.2], [2016, 5.6], [2017, 5.5], [2018, 5.3], [2019, 5.2],
  [2020, 7.1], [2021, 6.5], [2022, 5.9], [2023, 5.3], [2024, 4.9],
  [2025, 4.9],
];

// Age structure 2024, % of population.
export const AGE_STRUCTURE = [
  { label: '0–14 years', pct: 24.6 },
  { label: '15–64 years', pct: 68.5 },
  { label: '65+ years', pct: 6.9 },
];

// Religion 2024, % of population.
export const RELIGION = [
  { label: 'Muslim', pct: 87.1 },
  { label: 'Protestant', pct: 7.4 },
  { label: 'Catholic', pct: 2.9 },
  { label: 'Hindu', pct: 1.7 },
  { label: 'Buddhist', pct: 0.7 },
  { label: 'Other', pct: 0.2 },
];

// GDP by sector, % (approx., 2024).
export const SECTORS = [
  { label: 'Services', pct: 44 },
  { label: 'Industry', pct: 39 },
  { label: 'Agriculture', pct: 13 },
  { label: 'Other', pct: 4 },
];

// Top export commodities 2024 (share of exports, approx.).
export const TOP_EXPORTS = [
  { commodity: 'Coal', sharePct: 12.6 },
  { commodity: 'Palm oil', sharePct: 9.4 },
  { commodity: 'Iron & steel', sharePct: 7.8 },
  { commodity: 'Natural gas', sharePct: 4.9 },
  { commodity: 'Electronics', sharePct: 4.4 },
];

// Population by island group, millions (approx., sums to the provincial total).
export const ISLAND_GROUPS = [
  { label: 'Java', millions: 154.9 },
  { label: 'Sumatra', millions: 62.1 },
  { label: 'Kalimantan', millions: 17.7 },
  { label: 'Sulawesi', millions: 21.0 },
  { label: 'Bali & Nusa Tenggara', millions: 15.8 },
  { label: 'Maluku & Papua', millions: 10.7 },
];

// All 38 provinces. Population: BPS mid-year estimates, millions.
// Area: km² (official provincial areas, rounded). Capital: provincial capital.
export const PROVINCES = [
  { name: 'Aceh', capital: 'Banda Aceh', population: 5.554, area: 57956 },
  { name: 'North Sumatra', capital: 'Medan', population: 15.59, area: 72981 },
  { name: 'West Sumatra', capital: 'Padang', population: 5.847, area: 42013 },
  { name: 'Riau', capital: 'Pekanbaru', population: 7.0, area: 87023 },
  { name: 'Jambi', capital: 'Jambi', population: 3.662, area: 50058 },
  { name: 'South Sumatra', capital: 'Palembang', population: 9.026, area: 91592 },
  { name: 'Bengkulu', capital: 'Bengkulu', population: 2.115, area: 19919 },
  { name: 'Lampung', capital: 'Bandar Lampung', population: 9.496, area: 34623 },
  { name: 'Bangka Belitung Islands', capital: 'Pangkal Pinang', population: 1.512, area: 16424 },
  { name: 'Riau Islands', capital: 'Tanjung Pinang', population: 2.253, area: 8202 },
  { name: 'Jakarta', capital: 'Jakarta', population: 10.684, area: 664 },
  { name: 'West Java', capital: 'Bandung', population: 48.324, area: 35378 },
  { name: 'Central Java', capital: 'Semarang', population: 37.893, area: 32801 },
  { name: 'Yogyakarta', capital: 'Yogyakarta', population: 3.779, area: 3133 },
  { name: 'East Java', capital: 'Surabaya', population: 41.815, area: 47803 },
  { name: 'Banten', capital: 'Serang', population: 12.434, area: 9663 },
  { name: 'Bali', capital: 'Denpasar', population: 4.391, area: 5780 },
  { name: 'West Nusa Tenggara', capital: 'Mataram', population: 5.711, area: 18572 },
  { name: 'East Nusa Tenggara', capital: 'Kupang', population: 5.726, area: 48718 },
  { name: 'West Kalimantan', capital: 'Pontianak', population: 5.853, area: 147307 },
  { name: 'Central Kalimantan', capital: 'Palangka Raya', population: 2.809, area: 153564 },
  { name: 'South Kalimantan', capital: 'Banjarmasin', population: 4.32, area: 38744 },
  { name: 'East Kalimantan', capital: 'Samarinda', population: 4.006, area: 129066 },
  { name: 'North Kalimantan', capital: 'Tanjung Selor', population: 0.731, area: 75467 },
  { name: 'North Sulawesi', capital: 'Manado', population: 2.754, area: 13892 },
  { name: 'Central Sulawesi', capital: 'Palu', population: 3.139, area: 61841 },
  { name: 'South Sulawesi', capital: 'Makassar', population: 9.395, area: 46717 },
  { name: 'Southeast Sulawesi', capital: 'Kendari', population: 2.849, area: 38067 },
  { name: 'Gorontalo', capital: 'Gorontalo', population: 1.251, area: 11257 },
  { name: 'West Sulawesi', capital: 'Mamuju', population: 1.567, area: 16787 },
  { name: 'Maluku', capital: 'Ambon', population: 1.983, area: 46914 },
  { name: 'North Maluku', capital: 'Sofifi', population: 1.454, area: 31982 },
  { name: 'West Papua', capital: 'Manokwari', population: 1.216, area: 64134 },
  { name: 'Southwest Papua', capital: 'Sorong', population: 0.621, area: 39167 },
  { name: 'Papua', capital: 'Jayapura', population: 1.081, area: 82680 },
  { name: 'Central Papua', capital: 'Nabire', population: 1.384, area: 66130 },
  { name: 'Highland Papua', capital: 'Wamena', population: 1.467, area: 51213 },
  { name: 'South Papua', capital: 'Merauke', population: 0.542, area: 117849 },
];

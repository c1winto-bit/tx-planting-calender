  /* Planting windows, harvest days, and per-person amounts from AgriLife sources in the footer. Do not invent dates or quantities. */
  (function () {
"use strict";

var REGIONS = {
  I: {
    id: "I",
    label: "Region I — Panhandle (Amarillo)",
    cities: "Amarillo and the High Plains",
    usda: "USDA Zone 6",
    minTemp: "−10 to 0°F",
    janLow: "About 25°F (Amarillo)",
    lastFrost: "Around April 15 near Amarillo",
    firstFrost: "Around November 1 near Amarillo",
    note: "Read from AgriLife’s statewide frost isoline maps (EHT-077 Figures 1 and 2) and EHT-056 Table 3. Dates are map isolines for representative cities, not a single official date for every county in the region."
  },
  II: {
    id: "II",
    label: "Region II — South Plains & Far West (Lubbock, El Paso)",
    cities: "Lubbock and El Paso",
    usda: "USDA Zone 7",
    minTemp: "0 to 10°F",
    janLow: "About 27°F (Lubbock) to 35°F (El Paso)",
    lastFrost: "About March 16 to March 31 (El Paso nearer Mar 16, Lubbock nearer Mar 31)",
    firstFrost: "About November 1 to November 16",
    note: "Read from AgriLife’s statewide frost isoline maps (EHT-077 Figures 1 and 2) and EHT-056 Table 3. Because this region spans more than one isoline, no single default frost date is filled in. Enter your own dates to see frost-relative crops."
  },
  III: {
    id: "III",
    label: "Region III — North & Central Texas (Dallas, Waco, Austin, Bryan)",
    cities: "Dallas, Waco, Austin, and Bryan / College Station",
    usda: "USDA Zone 8",
    minTemp: "10 to 20°F",
    janLow: "About 42°F (Austin)",
    lastFrost: "About March 1 to March 16 on the statewide map (Austin and Waco nearer March 1)",
    firstFrost: "About November 16 to December 1",
    note: "Statewide isolines are from EHT-077 Figures 1 and 2. Travis County AgriLife also publishes 10-year station averages (January 2025): Camp Mabry last frost Feb 20 / first frost Dec 1; Austin-Bergstrom Mar 5 / Nov 13; Austin Great Hills Feb 25 / Nov 27. Local stations can differ from the statewide map. The Region III / IV line runs through Central Texas — Austin is III, Houston is IV. Enter your own frost dates if you have them."
  },
  IV: {
    id: "IV",
    label: "Region IV — Gulf Coast & South Texas (San Antonio, Houston, Corpus Christi, Laredo)",
    cities: "San Antonio, Houston, Corpus Christi, and Laredo",
    usda: "USDA Zone 9A",
    minTemp: "20 to 25°F",
    janLow: "About 41°F (San Antonio) to 46°F (Houston)",
    lastFrost: "About January 30 to March 1 (San Antonio nearer Mar 1, Houston nearer Feb 14, southern coast nearer Jan 30)",
    firstFrost: "About December 1 to December 16 (the coast nearer December 16)",
    note: "Read from AgriLife’s statewide frost isoline maps (EHT-077 Figures 1 and 2) and EHT-056 Table 3. This region spans more than one isoline, so no single default frost date is filled in."
  },
  V: {
    id: "V",
    label: "Region V — Lower Rio Grande Valley (McAllen, Harlingen)",
    cities: "McAllen and Harlingen",
    usda: "USDA Zone 9B",
    minTemp: "25 to 30°F",
    janLow: "About 49°F (McAllen) to 53°F (Brownsville)",
    lastFrost: "Often no freeze; some edges around January 30",
    firstFrost: "Often no freeze",
    note: "Read from AgriLife’s statewide frost isoline maps (EHT-077 Figures 1 and 2) and EHT-056 Table 3. Much of the lower Valley is mapped as having no average freeze."
  }
};

var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
var MONTH_ABBR = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function D(m, d) { return { m: m, d: d }; }
function range(a, b) { return { type: "range", start: a, end: b }; }
function around(a) { return { type: "around", date: a }; }
function aroundTo(a, b) { return { type: "aroundTo", start: a, end: b }; }
function monthOnly(m) { return { type: "month", m: m }; }
function nr() { return { type: "nr" }; }
function afterDate(a) { return { type: "after", date: a }; }
function amt(kind, lo, hi) { return { kind: kind, lo: lo, hi: hi }; }
function frostRel(springLo, springHi, fallLo, fallHi, springMode, fallMode) {
  return { spring: springMode ? { mode: springMode, lo: springLo, hi: springHi } : null,
           fall: fallMode ? { mode: fallMode, lo: fallLo, hi: fallHi } : null };
}

var CROPS = [

  { name: "Asparagus", harvestLo: 730, harvestHi: 730, harvestNote: "Table 9 lists 730 days; this is a perennial usually cut starting the second year.", indoorWeeks: null, springMethod: "crowns",
    perFresh: amt("plants", 10, 15), perCan: amt("plants", 10, 15),
    spring: { I: afterDate(D(3,1)), II: afterDate(D(2,15)), III: afterDate(D(2,1)), IV: afterDate(D(1,15)), V: nr() },
    fall: { I: nr(), II: nr(), III: nr(), IV: nr(), V: nr() } },
  { name: "Beans, snap bush", harvestLo: 45, harvestHi: 60, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 15, 16), perCan: amt("ft", 15, 20),
    spring: { I: range(D(4,15), D(5,15)), II: range(D(4,1), D(5,5)), III: range(D(3,5), D(5,1)), IV: range(D(2,10), D(4,15)), V: range(D(2,1), D(3,15)) },
    fall: { I: around(D(7,15)), II: around(D(8,1)), III: around(D(9,1)), IV: around(D(9,10)), V: around(D(10,1)) } },
  { name: "Beans, snap pole", harvestLo: 60, harvestHi: 70, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 5, 6), perCan: amt("ft", 8, 10),
    spring: { I: range(D(4,15), D(5,1)), II: range(D(4,1), D(5,1)), III: range(D(3,5), D(4,15)), IV: range(D(2,10), D(3,15)), V: range(D(2,1), D(3,15)) },
    fall: { I: null, II: null, III: null, IV: null, V: null },
    frostRel: frostRel(1, 4, 14, 16, "after", "before"),
    note: "Fall is not in the regional date table. Table 8 lists fall as 14 to 16 weeks before the first freeze." },
  { name: "Beans, lima bush", harvestLo: 65, harvestHi: 80, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 10, 15), perCan: amt("ft", 15, 20),
    spring: { I: range(D(5,1), D(5,15)), II: range(D(4,15), D(5,15)), III: range(D(3,15), D(4,15)), IV: range(D(3,1), D(4,1)), V: range(D(2,15), D(4,1)) },
    fall: { I: around(D(7,15)), II: around(D(7,25)), III: around(D(8,20)), IV: around(D(9,1)), V: around(D(9,15)) } },
  { name: "Beans, lima pole", harvestLo: 75, harvestHi: 85, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 5, 6), perCan: amt("ft", 8, 10),
    spring: { I: range(D(5,1), D(5,15)), II: range(D(4,15), D(5,15)), III: range(D(3,15), D(4,15)), IV: range(D(3,1), D(4,1)), V: range(D(2,15), D(4,1)) },
    fall: { I: null, II: null, III: null, IV: null, V: null },
    frostRel: frostRel(1, 4, 14, 16, "after", "before"),
    note: "Fall is not in the regional date table. Table 8 lists fall as 14 to 16 weeks before the first freeze." },
  { name: "Beets", harvestLo: 50, harvestHi: 60, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 5, 10), perCan: amt("ft", 10, 20),
    spring: { I: range(D(3,1), D(6,1)), II: range(D(2,15), D(5,20)), III: range(D(2,1), D(3,1)), IV: range(D(1,15), D(4,15)), V: range(D(1,1), D(3,1)) },
    fall: { I: around(D(8,15)), II: around(D(9,1)), III: around(D(10,15)), IV: around(D(11,1)), V: around(D(12,15)) } },
  { name: "Broccoli", harvestLo: 60, harvestHi: 80, indoorWeeks: [5, 7], springMethod: "either",
    perFresh: amt("plants", 3, 5), perCan: amt("plants", 5, 6),
    spring: { I: range(D(3,1), D(6,15)), II: range(D(2,15), D(3,20)), III: range(D(2,1), D(3,1)), IV: range(D(1,15), D(2,25)), V: range(D(1,1), D(2,15)) },
    fall: { I: aroundTo(D(7,15), D(8,1)), II: aroundTo(D(8,1), D(8,20)), III: aroundTo(D(9,1), D(9,20)), IV: aroundTo(D(10,1), D(10,20)), V: aroundTo(D(11,1), D(11,20)) } },
  { name: "Brussels sprouts", harvestLo: 90, harvestHi: 100, indoorWeeks: null, springMethod: "either",
    perFresh: amt("plants", 2, 5), perCan: amt("plants", 5, 8),
    spring: { I: range(D(2,15), D(4,1)), II: range(D(2,15), D(3,10)), III: nr(), IV: nr(), V: nr() },
    fall: { I: aroundTo(D(7,15), D(8,1)), II: aroundTo(D(8,1), D(8,20)), III: aroundTo(D(9,1), D(9,20)), IV: aroundTo(D(10,1), D(10,20)), V: aroundTo(D(11,1), D(11,20)) } },
  { name: "Cabbage", harvestLo: 60, harvestHi: 90, indoorWeeks: [5, 7], springMethod: "either",
    perFresh: amt("plants", 3, 4), perCan: amt("plants", 5, 10),
    spring: { I: range(D(3,10), D(4,15)), II: range(D(2,15), D(3,10)), III: range(D(2,1), D(3,1)), IV: range(D(1,15), D(2,10)), V: range(D(1,1), D(2,1)) },
    fall: { I: aroundTo(D(7,15), D(8,1)), II: aroundTo(D(8,1), D(8,20)), III: aroundTo(D(9,1), D(9,20)), IV: aroundTo(D(10,1), D(10,20)), V: aroundTo(D(11,1), D(11,20)) } },
  { name: "Cabbage, Chinese", harvestLo: 65, harvestHi: 70, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 3, 10), perCan: null,
    spring: { I: null, II: null, III: null, IV: null, V: null },
    fall: { I: null, II: null, III: null, IV: null, V: null },
    frostRel: frostRel(4, 6, 12, 14, "before", "before"),
    note: "Not in the regional date tables. Table 8: plant 4 to 6 weeks before the frost-free date in spring, and 12 to 14 weeks before the first freeze in fall." },
  { name: "Carrots", harvestLo: 70, harvestHi: 80, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 5, 10), perCan: amt("ft", 10, 15),
    spring: { I: range(D(3,10), D(4,15)), II: range(D(2,15), D(3,10)), III: range(D(1,15), D(3,1)), IV: range(D(1,15), D(2,10)), V: range(D(1,1), D(2,1)) },
    fall: { I: around(D(7,15)), II: around(D(8,15)), III: around(D(11,10)), IV: around(D(11,20)), V: around(D(12,15)) } },
  { name: "Cauliflower", harvestLo: 70, harvestHi: 90, indoorWeeks: [5, 7], springMethod: "transplant",
    perFresh: amt("plants", 3, 5), perCan: amt("plants", 8, 12),
    spring: { I: range(D(3,1), D(4,15)), II: range(D(2,15), D(3,10)), III: range(D(2,1), D(3,1)), IV: range(D(1,15), D(2,15)), V: range(D(1,15), D(2,15)) },
    fall: { I: aroundTo(D(7,15), D(8,1)), II: aroundTo(D(8,1), D(8,20)), III: aroundTo(D(9,1), D(9,20)), IV: aroundTo(D(10,1), D(10,20)), V: aroundTo(D(11,1), D(11,20)) } },
  { name: "Swiss chard", harvestLo: 45, harvestHi: 55, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("plants", 3, 5), perCan: amt("plants", 8, 12),
    spring: { I: range(D(3,1), D(6,1)), II: range(D(2,15), D(5,1)), III: range(D(2,1), D(3,10)), IV: range(D(1,15), D(4,1)), V: range(D(1,1), D(4,1)) },
    fall: { I: around(D(8,1)), II: around(D(8,15)), III: around(D(10,1)), IV: around(D(10,20)), V: around(D(12,15)) } },
  { name: "Collards", harvestLo: 50, harvestHi: 80, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 5, 10), perCan: amt("ft", 5, 10),
    spring: { I: range(D(3,1), D(5,1)), II: range(D(2,15), D(4,10)), III: range(D(2,1), D(3,25)), IV: range(D(1,15), D(3,15)), V: range(D(1,1), D(3,15)) },
    fall: { I: around(D(8,1)), II: around(D(8,15)), III: around(D(10,10)), IV: around(D(10,20)), V: around(D(12,15)) },
    note: "Table 9 lists this line as “Collard (Kale).” The same per-person amount is used for kale." },
  { name: "Corn, sweet", harvestLo: 70, harvestHi: 90, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 10, 15), perCan: amt("ft", 30, 50),
    spring: { I: range(D(4,1), D(5,20)), II: range(D(3,15), D(5,1)), III: range(D(2,25), D(5,1)), IV: range(D(2,15), D(3,15)), V: range(D(2,1), D(3,15)) },
    fall: { I: around(D(7,1)), II: around(D(8,10)), III: around(D(8,20)), IV: around(D(9,10)), V: around(D(9,20)) } },
  { name: "Cucumber", harvestLo: 50, harvestHi: 70, indoorWeeks: [2, 3], springMethod: "sow",
    perFresh: amt("hills", 1, 2), perCan: amt("hills", 3, 5),
    spring: { I: range(D(4,15), D(6,1)), II: range(D(4,1), D(5,15)), III: range(D(3,5), D(5,1)), IV: range(D(2,1), D(4,10)), V: range(D(2,1), D(4,1)) },
    fall: { I: around(D(7,15)), II: around(D(8,1)), III: around(D(9,1)), IV: around(D(9,10)), V: around(D(10,1)) } },
  { name: "Eggplant", harvestLo: 80, harvestHi: 90, indoorWeeks: [7, 8], springMethod: "transplant",
    perFresh: amt("plants", 2, 3), perCan: amt("plants", 2, 3),
    spring: { I: range(D(5,10), D(6,1)), II: range(D(4,10), D(5,1)), III: range(D(3,15), D(5,1)), IV: range(D(2,20), D(4,1)), V: range(D(2,1), D(3,15)) },
    fall: { I: aroundTo(D(7,1), D(6,25)), II: aroundTo(D(6,15), D(7,10)), III: aroundTo(D(7,1), D(7,25)), IV: aroundTo(D(7,10), D(8,10)), V: aroundTo(D(8,1), D(9,1)) } },
  { name: "Garlic (cloves)", harvestLo: 140, harvestHi: 150, indoorWeeks: null, springMethod: "cloves",
    perFresh: null, perCan: amt("ft", 1, 5),
    spring: { I: range(D(1,1), D(1,15)), II: nr(), III: nr(), IV: nr(), V: nr() },
    fall: { I: monthOnly(7), II: monthOnly(8), III: monthOnly(10), IV: monthOnly(11), V: monthOnly(12) } },
  { name: "Kohlrabi", harvestLo: 55, harvestHi: 75, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 3, 5), perCan: amt("ft", 5, 10),
    spring: { I: range(D(3,1), D(4,15)), II: range(D(2,15), D(3,1)), III: range(D(2,1), D(3,1)), IV: range(D(1,15), D(2,15)), V: range(D(1,1), D(2,15)) },
    fall: { I: around(D(8,15)), II: around(D(9,1)), III: around(D(9,10)), IV: around(D(10,1)), V: around(D(11,1)) } },
  { name: "Lettuce", harvestLo: 40, harvestHi: 80, indoorWeeks: [4, 6], springMethod: "either",
    perFresh: amt("ft", 5, 15), perCan: null,
    spring: { I: range(D(3,1), D(5,15)), II: range(D(2,15), D(5,1)), III: range(D(2,1), D(3,15)), IV: range(D(1,15), D(3,15)), V: range(D(1,1), D(3,1)) },
    fall: { I: around(D(9,1)), II: around(D(9,15)), III: around(D(10,10)), IV: around(D(11,1)), V: around(D(12,1)) } }

  ,{ name: "Cantaloupe (muskmelon)", harvestLo: 85, harvestHi: 100, indoorWeeks: [2, 3], springMethod: "sow",
    perFresh: amt("hills", 3, 5), perCan: null,
    spring: { I: range(D(5,1), D(6,1)), II: range(D(4,10), D(5,1)), III: range(D(3,15), D(5,1)), IV: range(D(2,20), D(4,15)), V: range(D(2,1), D(4,1)) },
    fall: { I: null, II: null, III: null, IV: null, V: null } },
  { name: "Mustard", harvestLo: 30, harvestHi: 40, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 5, 10), perCan: amt("ft", 10, 15),
    spring: { I: range(D(3,1), D(5,15)), II: range(D(2,15), D(5,1)), III: range(D(2,1), D(4,1)), IV: range(D(1,15), D(3,15)), V: range(D(1,1), D(3,1)) },
    fall: { I: around(D(9,1)), II: around(D(10,1)), III: around(D(11,1)), IV: around(D(12,1)), V: around(D(12,15)) } },
  { name: "Okra", harvestLo: 55, harvestHi: 65, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 4, 6), perCan: amt("ft", 6, 10),
    spring: { I: null, II: null, III: null, IV: null, V: null },
    fall: { I: null, II: null, III: null, IV: null, V: null },
    frostRel: frostRel(2, 6, 12, 16, "after", "before"),
    note: "Not in the regional date tables. Table 8: plant 2 to 6 weeks after the frost-free date in spring, and 12 to 16 weeks before the first freeze in fall." },
  { name: "Onion", harvestLo: 80, harvestHi: 120, indoorWeeks: [8, 10], springMethod: "plants",
    perFresh: amt("ft", 3, 5), perCan: amt("ft", 30, 50),
    spring: { I: range(D(3,1), D(4,15)), II: range(D(2,15), D(3,10)), III: range(D(2,1), D(3,1)), IV: range(D(1,15), D(2,10)), V: range(D(1,1), D(2,1)) },
    fall: { I: nr(), II: nr(), III: around(D(11,1)), IV: around(D(12,1)), V: around(D(12,15)) },
    fallNote: "Fall dates are for onion seed (EHT-056). Spring dates are for onion plants. Table 9 lists 80–120 days for bulb onions and 90–120 for onions from seed." },
  { name: "Parsley", harvestLo: 70, harvestHi: 90, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 1, 3), perCan: amt("ft", 1, 3),
    spring: { I: range(D(3,1), D(4,15)), II: range(D(2,15), D(3,10)), III: range(D(2,1), D(3,1)), IV: range(D(1,15), D(2,10)), V: range(D(1,1), D(2,1)) },
    fall: { I: around(D(9,15)), II: around(D(10,1)), III: around(D(10,10)), IV: around(D(11,1)), V: around(D(12,1)) } },
  { name: "Peas, English", harvestLo: 55, harvestHi: 90, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 15, 20), perCan: amt("ft", 40, 60),
    spring: { I: range(D(2,15), D(3,15)), II: range(D(2,15), D(3,1)), III: range(D(2,1), D(3,1)), IV: range(D(1,15), D(2,1)), V: nr() },
    fall: { I: null, II: null, III: null, IV: null, V: null } },
  { name: "Peas, Southern", harvestLo: 60, harvestHi: 70, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 10, 15), perCan: amt("ft", 20, 50),
    spring: { I: range(D(5,1), D(6,15)), II: range(D(4,20), D(5,15)), III: range(D(3,25), D(5,20)), IV: range(D(3,15), D(4,15)), V: range(D(3,1), D(4,15)) },
    fall: { I: around(D(6,15)), II: around(D(7,1)), III: around(D(8,1)), IV: around(D(8,15)), V: around(D(9,1)) },
    note: "Region I spring start is printed as “Jay 1” in the AgriLife spring guide; treated here as May 1." },
  { name: "Pepper", harvestLo: 60, harvestHi: 90, indoorWeeks: [7, 8], springMethod: "transplant",
    perFresh: amt("plants", 3, 5), perCan: amt("plants", 3, 5),
    spring: { I: range(D(5,10), D(6,1)), II: range(D(4,10), D(5,1)), III: range(D(3,15), D(5,1)), IV: range(D(2,20), D(3,10)), V: range(D(2,1), D(3,10)) },
    fall: { I: aroundTo(D(6,1), D(6,25)), II: aroundTo(D(6,15), D(7,10)), III: aroundTo(D(7,1), D(7,25)), IV: aroundTo(D(7,15), D(8,10)), V: aroundTo(D(8,1), D(9,1)) } },
  { name: "Potato, Irish", harvestLo: 75, harvestHi: 100, indoorWeeks: null, springMethod: "seed-potato",
    perFresh: amt("ft", 50, 100), perCan: null,
    spring: { I: range(D(3,15), D(4,7)), II: range(D(3,10), D(4,1)), III: range(D(2,15), D(3,1)), IV: range(D(1,15), D(2,15)), V: range(D(1,1), D(2,1)) },
    fall: { I: nr(), II: around(D(8,1)), III: around(D(9,1)), IV: around(D(10,1)), V: nr() } },
  { name: "Potato, sweet (slips)", harvestLo: 100, harvestHi: 130, indoorWeeks: null, springMethod: "slips",
    perFresh: amt("plants", 5, 10), perCan: amt("plants", 10, 20),
    spring: { I: range(D(5,15), D(6,15)), II: range(D(4,25), D(5,15)), III: range(D(4,10), D(5,15)), IV: range(D(3,15), D(5,10)), V: range(D(3,1), D(4,15)) },
    fall: { I: null, II: null, III: null, IV: null, V: null } },
  { name: "Pumpkin", harvestLo: 75, harvestHi: 100, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("hills", 1, 2), perCan: amt("hills", 1, 2),
    spring: { I: range(D(5,15), D(6,1)), II: range(D(4,25), D(5,20)), III: range(D(4,1), D(4,20)), IV: range(D(3,10), D(5,1)), V: range(D(3,1), D(4,1)) },
    fall: { I: around(D(6,1)), II: around(D(7,1)), III: around(D(8,1)), IV: around(D(8,10)), V: around(D(9,1)) } },
  { name: "Radish", harvestLo: 25, harvestHi: 40, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 3, 5), perCan: null,
    spring: { I: range(D(3,1), D(4,1)), II: range(D(2,15), D(5,20)), III: range(D(2,1), D(5,1)), IV: range(D(1,15), D(4,15)), V: range(D(1,1), D(4,1)) },
    fall: { I: around(D(9,1)), II: around(D(10,1)), III: around(D(11,25)), IV: around(D(12,1)), V: around(D(12,15)) } },
  { name: "Spinach", harvestLo: 40, harvestHi: 60, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 5, 10), perCan: amt("ft", 10, 15),
    spring: { I: range(D(3,1), D(4,1)), II: range(D(2,1), D(3,1)), III: range(D(1,1), D(2,15)), IV: range(D(1,1), D(2,15)), V: range(D(1,1), D(2,1)) },
    fall: { I: around(D(8,15)), II: around(D(9,1)), III: around(D(11,15)), IV: around(D(12,1)), V: around(D(12,15)) } },
  { name: "Squash, summer", harvestLo: 50, harvestHi: 60, indoorWeeks: [2, 3], springMethod: "sow",
    perFresh: amt("hills", 2, 3), perCan: amt("hills", 2, 3),
    spring: { I: range(D(5,1), D(6,1)), II: range(D(4,10), D(5,1)), III: range(D(3,5), D(5,1)), IV: range(D(2,10), D(4,10)), V: range(D(2,1), D(4,1)) },
    fall: { I: around(D(8,1)), II: around(D(8,15)), III: around(D(9,10)), IV: around(D(10,1)), V: around(D(10,10)) } },
  { name: "Squash, winter", harvestLo: 85, harvestHi: 100, indoorWeeks: [2, 3], springMethod: "sow",
    perFresh: amt("hills", 1, 3), perCan: amt("hills", 1, 3),
    spring: { I: range(D(5,1), D(5,15)), II: range(D(4,1), D(4,25)), III: range(D(3,5), D(5,1)), IV: range(D(2,10), D(4,10)), V: range(D(2,1), D(4,1)) },
    fall: { I: around(D(6,15)), II: around(D(7,1)), III: around(D(8,10)), IV: around(D(9,1)), V: around(D(9,10)) } },
  { name: "Tomato", harvestLo: 70, harvestHi: 90, indoorWeeks: [5, 6], springMethod: "transplant",
    perFresh: amt("plants", 3, 5), perCan: amt("plants", 5, 10),
    spring: { I: range(D(5,10), D(6,1)), II: range(D(4,10), D(5,1)), III: range(D(3,15), D(4,10)), IV: range(D(2,20), D(3,10)), V: range(D(2,10), D(3,10)) },
    fall: { I: aroundTo(D(6,1), D(6,25)), II: aroundTo(D(6,15), D(7,10)), III: aroundTo(D(7,1), D(7,25)), IV: aroundTo(D(7,10), D(8,10)), V: aroundTo(D(8,1), D(9,1)) } },
  { name: "Turnip greens", harvestLo: 30, harvestHi: 30, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 5, 10), perCan: null,
    spring: { I: range(D(3,1), D(6,1)), II: range(D(2,15), D(5,20)), III: range(D(2,1), D(3,10)), IV: range(D(1,15), D(4,15)), V: range(D(1,1), D(3,1)) },
    fall: { I: around(D(9,1)), II: around(D(10,15)), III: around(D(11,1)), IV: around(D(12,1)), V: around(D(12,15)) },
    note: "Uses the “Turnip” planting dates from the regional guides. Days and amounts are the Table 9 “Turnip, greens” line." },
  { name: "Turnip roots", harvestLo: 30, harvestHi: 60, indoorWeeks: null, springMethod: "sow",
    perFresh: amt("ft", 5, 10), perCan: amt("ft", 5, 10),
    spring: { I: range(D(3,1), D(6,1)), II: range(D(2,15), D(5,20)), III: range(D(2,1), D(3,10)), IV: range(D(1,15), D(4,15)), V: range(D(1,1), D(3,1)) },
    fall: { I: around(D(9,1)), II: around(D(10,15)), III: around(D(11,1)), IV: around(D(12,1)), V: around(D(12,15)) },
    note: "Uses the “Turnip” planting dates from the regional guides. Days and amounts are the Table 9 “Turnip, roots” line." },
  { name: "Watermelon", harvestLo: 80, harvestHi: 100, indoorWeeks: [2, 3], springMethod: "sow",
    perFresh: amt("hills", 2, 4), perCan: null,
    spring: { I: range(D(5,10), D(5,15)), II: range(D(4,10), D(5,1)), III: range(D(3,15), D(5,1)), IV: range(D(2,20), D(4,1)), V: range(D(2,1), D(4,1)) },
    fall: { I: null, II: null, III: null, IV: null, V: null } }
];

function fmtDate(dt) {
  return MONTH_ABBR[dt.m - 1] + " " + dt.d;
}
function fmtJSDate(date) {
  return MONTH_ABBR[date.getMonth()] + " " + date.getDate();
}
function toDay(dt) {
  return new Date(2024, dt.m - 1, dt.d);
}
function fromDay(date) {
  return { m: date.getMonth() + 1, d: date.getDate() };
}
function addWeeks(dt, weeks) {
  var date = toDay(dt);
  date.setDate(date.getDate() + weeks * 7);
  return fromDay(date);
}
function addDaysToDate(date, days) {
  var d = new Date(date.getTime());
  d.setDate(d.getDate() + days);
  return d;
}
function parseInputDate(val) {
  if (!val) return null;
  var p = val.split("-");
  if (p.length !== 3) return null;
  return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
}
function indoorWindow(springWin, weeks) {
  if (!springWin || springWin.type !== "range" || !weeks) return null;
  return range(addWeeks(springWin.start, -weeks[1]), addWeeks(springWin.end, -weeks[0]));
}
function monthsTouched(win) {
  var set = {};
  if (!win) return set;
  if (win.type === "nr") return set;
  if (win.type === "month") { set[win.m] = true; return set; }
  if (win.type === "around") { set[win.date.m] = true; return set; }
  if (win.type === "after") { set[win.date.m] = true; return set; }
  var start = win.start || win.date;
  var end = win.end || win.date;
  if (!start || !end) return set;
  var a = toDay(start);
  var b = toDay(end);
  if (b < a) {
    set[start.m] = true;
    set[end.m] = true;
    return set;
  }
  var cur = new Date(a.getTime());
  cur.setDate(1);
  var last = new Date(b.getFullYear(), b.getMonth(), 1);
  while (cur <= last) {
    set[cur.getMonth() + 1] = true;
    cur.setMonth(cur.getMonth() + 1);
  }
  return set;
}
function inMonth(win, month) {
  return !!monthsTouched(win)[month];
}
function fmtWin(win) {
  if (!win) return "—";
  if (win.type === "nr") return "Not recommended";
  if (win.type === "month") return MONTHS[win.m - 1];
  if (win.type === "around") return "Around " + fmtDate(win.date);
  if (win.type === "after") return "After " + fmtDate(win.date);
  if (win.type === "aroundTo") {
    var a = fmtDate(win.start);
    var b = fmtDate(win.end);
    if (toDay(win.end) < toDay(win.start)) {
      return "Around " + a + "; last optimum " + b;
    }
    return "Around " + a + "–" + b;
  }
  if (win.type === "range") return fmtDate(win.start) + "–" + fmtDate(win.end);
  return "—";
}
function frostWindow(spec, frostDate) {
  if (!spec || !frostDate) return null;
  var lo = addDaysToDate(frostDate, spec.lo * 7 * (spec.mode === "before" ? -1 : 1));
  var hi = addDaysToDate(frostDate, spec.hi * 7 * (spec.mode === "before" ? -1 : 1));
  if (hi < lo) { var t = lo; lo = hi; hi = t; }
  return range(fromDay(lo), fromDay(hi));
}
function methodLabel(method) {
  if (method === "transplant") return "Transplant";
  if (method === "plants") return "Set out plants";
  if (method === "cloves") return "Plant cloves";
  if (method === "slips") return "Set out slips";
  if (method === "seed-potato") return "Plant seed potatoes";
  if (method === "crowns") return "Plant crowns";
  if (method === "either") return "Seed or transplant";
  return "Direct sow";
}
function kindForMethod(method) {
  if (method === "transplant" || method === "plants" || method === "either") return "transplant";
  if (method === "cloves" || method === "slips" || method === "seed-potato" || method === "crowns") return "clove";
  return "sow";
}
function springCols(crop, regionId, lastFrost, firstFrost) {
  var win = crop.spring[regionId];
  var indoor = indoorWindow(win, crop.indoorWeeks);
  var method = crop.springMethod;
  var transplant = "—";
  var sow = "—";
  if (!win && crop.frostRel && lastFrost) {
    win = frostWindow(crop.frostRel.spring, lastFrost);
  }
  if (win && win.type === "nr") {
    return { indoor: "—", transplant: "Not recommended", sow: "Not recommended", indoorWin: null, transWin: null, sowWin: null, springWin: win };
  }
  if (method === "transplant" || method === "plants" || method === "cloves" || method === "slips" || method === "seed-potato" || method === "crowns") {
    transplant = fmtWin(win);
  } else if (method === "either") {
    transplant = fmtWin(win);
    sow = fmtWin(win);
  } else {
    sow = fmtWin(win);
  }
  if (!indoor && crop.indoorWeeks && win && win.type === "range") {
    indoor = indoorWindow(win, crop.indoorWeeks);
  }
  return {
    indoor: indoor ? fmtWin(indoor) : "—",
    transplant: transplant,
    sow: sow,
    indoorWin: indoor,
    transWin: (method === "sow") ? null : win,
    sowWin: (method === "transplant" || method === "plants" || method === "cloves" || method === "slips" || method === "seed-potato" || method === "crowns") ? null : win,
    springWin: win
  };
}
function fallWin(crop, regionId, firstFrost) {
  var fall = crop.fall ? crop.fall[regionId] : null;
  if (fall) return fall;
  if (crop.frostRel && crop.frostRel.fall && firstFrost) {
    return frostWindow(crop.frostRel.fall, firstFrost);
  }
  return fall;
}
function actionsForMonth(crop, regionId, month, lastFrost, firstFrost) {
  var cols = springCols(crop, regionId, lastFrost, firstFrost);
  var fall = fallWin(crop, regionId, firstFrost);
  var actions = [];
  if (cols.indoorWin && inMonth(cols.indoorWin, month)) {
    actions.push({ kind: "indoor", label: "Start indoors", detail: fmtWin(cols.indoorWin) });
  }
  if (cols.transWin && cols.transWin.type !== "nr" && inMonth(cols.transWin, month)) {
    var tlabel = methodLabel(crop.springMethod);
    if (crop.springMethod === "either") tlabel = "Transplant (or sow)";
    actions.push({ kind: kindForMethod(crop.springMethod), label: tlabel, detail: "Spring " + fmtWin(cols.transWin) });
  } else if (cols.sowWin && cols.sowWin.type !== "nr" && inMonth(cols.sowWin, month) && crop.springMethod !== "either") {
    var slabel = "Direct sow";
    if (!crop.spring[regionId] && crop.frostRel) slabel = "Direct sow (from your frost date)";
    actions.push({ kind: "sow", label: slabel, detail: "Spring " + fmtWin(cols.sowWin) });
  }
  if (fall && fall.type !== "nr" && inMonth(fall, month)) {
    var flabel;
    if (crop.springMethod === "cloves") flabel = "Plant cloves";
    else if (crop.springMethod === "seed-potato") flabel = "Plant seed potatoes";
    else if (crop.name === "Onion") flabel = "Fall sow (seed)";
    else if (crop.springMethod === "transplant" || crop.springMethod === "plants" || crop.springMethod === "either") flabel = "Fall transplant or sow";
    else flabel = "Fall direct sow";
    if (!crop.fall[regionId] && crop.frostRel) flabel += " (from your frost date)";
    actions.push({ kind: kindForMethod(crop.springMethod === "cloves" || crop.springMethod === "seed-potato" || crop.springMethod === "crowns" ? crop.springMethod : (crop.springMethod === "transplant" || crop.springMethod === "either" || crop.springMethod === "plants" ? "transplant" : "sow")), label: flabel, detail: fmtWin(fall) });
  }
  return actions;
}
function weeksPhrase(lo, hi) {
  var w1 = Math.round(lo / 7);
  var w2 = Math.round(hi / 7);
  if (w1 === w2) return "about " + w1 + " week" + (w1 === 1 ? "" : "s");
  return "about " + w1 + "–" + w2 + " weeks";
}
function harvestText(crop) {
  if (crop.harvestLo == null) return "Not published";
  var days = crop.harvestLo === crop.harvestHi ? (String(crop.harvestLo) + " days") : (crop.harvestLo + "–" + crop.harvestHi + " days");
  return days + " (" + weeksPhrase(crop.harvestLo, crop.harvestHi) + ")";
}
function harvestFromDate(crop, date) {
  if (!date || crop.harvestLo == null) return "—";
  var a = addDaysToDate(date, crop.harvestLo);
  var b = addDaysToDate(date, crop.harvestHi);
  var s = fmtJSDate(a) + (crop.harvestLo === crop.harvestHi ? "" : "–" + fmtJSDate(b));
  if (crop.harvestNote) s += " (" + crop.harvestNote + ")";
  return s;
}
function harvestFromSpringStart(crop, regionId) {
  var win = crop.spring[regionId];
  if (!win || (win.type !== "range" && win.type !== "after")) {
    return "—";
  }
  var start = win.type === "after" ? win.date : win.start;
  var date = toDay(start);
  var prefix = win.type === "after" ? "After " : "If planted " + fmtDate(start) + ", ";
  return prefix + "harvest " + harvestFromDate(crop, date);
}
function scaleAmt(spec, n) {
  if (!spec) return "Not published";
  var lo = spec.lo * n;
  var hi = spec.hi * n;
  var unit = spec.kind === "ft" ? "ft" : (spec.kind === "hills" ? "hills" : "plants");
  var body = (lo === hi) ? (lo + " " + unit) : (lo + "–" + hi + " " + unit);
  return body;
}
function amountText(crop, n) {
  var fresh = scaleAmt(crop.perFresh, n);
  var can = crop.perCan ? scaleAmt(crop.perCan, n) : "Not published";
  var line = "Fresh: " + fresh;
  if (can !== "Not published") line += ". If also canning or freezing: " + can + ".";
  else if (!crop.perFresh) line = "Not published in Table 9.";
  else line += ". Canning amount not published.";
  return line;
}
function el(id) { return document.getElementById(id); }

function currentFrostDates() {
  return {
    last: parseInputDate(el("lastFrost").value),
    first: parseInputDate(el("firstFrost").value)
  };
}

function render() {
  var regionId = el("region").value;
  var month = parseInt(el("month").value, 10);
  var people = parseInt(el("people").value, 10);
  var region = REGIONS[regionId];
  var frost = currentFrostDates();

  el("regionHint").textContent = "AgriLife’s five gardening regions. " + region.cities + " are marked on the official EHT-056 map. Fayette County sits near the Region III / IV line." + (unlocked ? " Amounts below are AgriLife’s per-person figures multiplied by " + people + "." : "");

  el("frostGrid").innerHTML =
    frostCell("USDA zone", region.usda) +
    frostCell("Coldest night of a typical year (USDA zone)", region.minTemp) +
    frostCell("Average January low (NOAA 1991–2020)", region.janLow) +
    frostCell("Last spring frost", region.lastFrost) +
    frostCell("First fall frost", region.firstFrost);
  el("frostNote").textContent = region.note;
  if (window.TXUsdaZones && window.TXUsdaZones.afterRender) window.TXUsdaZones.afterRender();

  el("monthTitle").textContent = unlocked ? ("Plant in " + MONTHS[month - 1] + " for a household of " + people) : ("Plant in " + MONTHS[month - 1]);
  el("amtHead").textContent = unlocked ? ("Amount for " + people + (people === 1 ? " person" : " people")) : "Amount for your household 🔒";
  el("listHint").textContent = "Days to harvest are from planting or transplanting (EHT-077 Table 9). " + (unlocked ? "Amounts are Table 9 “approximate planting per person,” scaled by household size. " : "Household amounts (1–10 people) are part of the full unlock. ") + "Fall dates marked “around” are the official average planting date. Highlighted rows are in season this month.";

  var cards = el("cards");
  cards.innerHTML = "";
  var shown = 0;
  CROPS.forEach(function (crop) {
    var acts = actionsForMonth(crop, regionId, month, frost.last, frost.first);
    if (!acts.length) return;
    shown += 1;
    var card = document.createElement("article");
    card.className = "card";
    var pills = acts.map(function (a) {
      return '<span class="pill ' + a.kind + '">' + a.label + "</span>";
    }).join(" ");
    var details = acts.map(function (a) { return a.detail; }).join(" · ");
    var extra = [];
    extra.push(harvestText(crop));
    var hw = harvestFromSpringStart(crop, regionId);
    if (hw !== "—") extra.push(hw);
    if (unlocked) extra.push(amountText(crop, people));
    if (crop.note) extra.push(crop.note);
    if (crop.fallNote && acts.some(function (a) { return /Fall/.test(a.label); })) extra.push(crop.fallNote);
    card.innerHTML = "<h3></h3><div class='actions'></div><p></p>";
    card.querySelector("h3").textContent = crop.name;
    card.querySelector(".actions").innerHTML = pills;
    card.querySelector("p").textContent = details + " · " + extra.join(" · ");
    card.setAttribute("data-crop", crop.name);
    card.setAttribute("data-kind", "veg");
    cards.appendChild(card);
  });
  var lockedFruit = 0;
  FRUITS.forEach(function (f) {
    var fp = fruitPlant(f, regionId);
    if (fp.m.indexOf(month) < 0) return;
    shown += 1;
    if (!unlocked) { lockedFruit += 1; return; }
    var card = document.createElement("article");
    card.className = "card fruitcard";
    card.innerHTML = "<h3></h3><div class='actions'><span class='pill fruit'>Fruit planting</span></div><p></p>";
    card.querySelector("h3").textContent = f.name;
    card.querySelector("p").textContent = fp.t + " · Years to first fruit: " + (f.years || "—");
    card.setAttribute("data-crop", f.name);
    card.setAttribute("data-kind", "fruit");
    cards.appendChild(card);
  });
  if (lockedFruit) {
    var lc = document.createElement("article");
    lc.className = "card lockcard";
    lc.innerHTML = "<h3></h3><div class='actions'><span class='pill fruit'>Fruit planting</span></div><p></p>";
    lc.querySelector("h3").textContent = "🔒 " + lockedFruit + (lockedFruit === 1 ? " fruit or fruit tree" : " fruits and fruit trees") + " to plant";
    lc.querySelector("p").textContent = "Fruit planting times, varieties and years to first fruit for your region are in the full unlock. Tap to see how.";
    lc.setAttribute("data-kind", "fruit");
    lc.addEventListener("click", function () { var t = el("fruitSec"); if (t) t.scrollIntoView({ behavior: "smooth" }); });
    cards.appendChild(lc);
  }
  if (!shown) {
    var empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "The official AgriLife regional tables do not list a planting date in " + MONTHS[month - 1] + " for this region. If you enter your frost dates, frost-relative crops such as okra may appear. You can also check the crop list below.";
    cards.appendChild(empty);
  }

  var tbody = el("tbody");
  tbody.innerHTML = "";
  CROPS.forEach(function (crop) {
    var cols = springCols(crop, regionId, frost.last, frost.first);
    var fall = fallWin(crop, regionId, frost.first);
    var tr = document.createElement("tr");
    if (actionsForMonth(crop, regionId, month, frost.last, frost.first).length) tr.className = "this-month";
    var indoorTxt = cols.indoor;
    if (crop.indoorWeeks && cols.indoorWin) {
      indoorTxt = fmtWin(cols.indoorWin) + " (" + crop.indoorWeeks[0] + "–" + crop.indoorWeeks[1] + " weeks before set-out)";
    }
    var transLabel = cols.transplant;
    if (transLabel !== "—" && transLabel !== "Not recommended") {
      if (crop.springMethod === "cloves") transLabel = "Cloves: " + transLabel;
      if (crop.springMethod === "slips") transLabel = "Slips: " + transLabel;
      if (crop.springMethod === "seed-potato") transLabel = "Seed potatoes: " + transLabel;
      if (crop.springMethod === "plants") transLabel = "Plants: " + transLabel;
      if (crop.springMethod === "crowns") transLabel = "Crowns: " + transLabel;
    }
    var fallTxt = fmtWin(fall);
    if (!crop.fall[regionId] && crop.frostRel && crop.frostRel.fall) {
      if (frost.first) fallTxt = fmtWin(fall) + " (from your first frost)";
      else fallTxt = crop.frostRel.fall.lo + "–" + crop.frostRel.fall.hi + " weeks before first freeze (enter a frost date)";
    }
    var springSow = cols.sow;
    if (!crop.spring[regionId] && crop.frostRel && crop.frostRel.spring) {
      if (frost.last) springSow = fmtWin(cols.springWin) + " (from your last frost)";
      else {
        var md = crop.frostRel.spring.mode;
        springSow = crop.frostRel.spring.lo + "–" + crop.frostRel.spring.hi + " weeks " + md + " frost-free date (enter a frost date)";
      }
    }
    var td = [crop.name, indoorTxt, transLabel, springSow, fallTxt, harvestText(crop), harvestFromSpringStart(crop, regionId), unlocked ? amountText(crop, people) : "🔒 Full unlock"];
    for (var i = 0; i < td.length; i++) {
      var cell = document.createElement("td");
      if (i === 0) cell.className = "crop";
      cell.textContent = td[i];
      tr.appendChild(cell);
    }
    tbody.appendChild(tr);
  });
  renderFruit();
}

function frostCell(k, v) {
  return '<div class="frost-item"><div class="k">' + k + '</div><div class="v">' + v + "</div></div>";
}


var MN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function dayNum(m, d) { return m * 100 + d; }
function winSpan(w) {
  if (!w) return null;
  if (w.type === "range" || w.type === "aroundTo") return { a: dayNum(w.start.m, w.start.d), b: dayNum(w.end.m, w.end.d), label: MN[w.start.m-1] + " " + w.start.d + " – " + MN[w.end.m-1] + " " + w.end.d };
  if (w.type === "around") { return { a: dayNum(w.date.m, Math.max(1, w.date.d - 14)), b: dayNum(w.date.m, w.date.d + 14 > 28 ? 31 : w.date.d + 14), label: "around " + MN[w.date.m-1] + " " + w.date.d }; }
  if (w.type === "after") return { a: dayNum(w.date.m, w.date.d), b: dayNum(w.date.m + 1 > 12 ? 12 : w.date.m + 1, w.date.d), label: "after " + MN[w.date.m-1] + " " + w.date.d };
  if (w.type === "month") return { a: dayNum(w.m, 1), b: dayNum(w.m, 31), label: MN[w.m-1] };
  return null;
}
function seasonCheck(crop, region, date) {
  var spans = [];
  [crop.spring && crop.spring[region], crop.fall && crop.fall[region]].forEach(function (w) { var sp = winSpan(w); if (sp) spans.push(sp); });
  if (!spans.length) return { known: false };
  var t = dayNum(date.getMonth() + 1, date.getDate());
  for (var i = 0; i < spans.length; i++) {
    var sp = spans[i];
    var inside = sp.a <= sp.b ? (t >= sp.a && t <= sp.b) : (t >= sp.a || t <= sp.b);
    if (inside) return { known: true, ok: true, label: sp.label };
  }
  var best = null, bestGap = 9999;
  spans.forEach(function (sp) { var gap = sp.a - t; if (gap < 0) gap += 1300; if (gap < bestGap) { bestGap = gap; best = sp; } });
  return { known: true, ok: false, next: best.label };
}


function guideMonths(w) {
  if (!w) return [];
  if (w.type === "range" || w.type === "aroundTo") { var o = [], m = w.start.m; for (var k = 0; k < 12; k++) { o.push(m); if (m === w.end.m) break; m = m % 12 + 1; } return o; }
  if (w.type === "around" || w.type === "after") return [w.date.m];
  if (w.type === "month") return [w.m];
  return [];
}
function renderYearGuide() {
  var body = el("yearGuide"); if (!body) return;
  if (!unlocked) { lockedRows(body, 3, 4); var gn = el("yearGuideNote"); if (gn) gn.textContent = ""; return; }
  var region = el("region") ? el("region").value : "III";
  var NM = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var months = NM.map(function () { return []; }), none = [];
  CROPS.forEach(function (c) {
    var ms = guideMonths(c.spring && c.spring[region]).concat(guideMonths(c.fall && c.fall[region]));
    var seen = {};
    var ht = c.harvestLo == null ? "" : " (" + (c.harvestLo === c.harvestHi ? c.harvestLo : c.harvestLo + "–" + c.harvestHi) + ")";
    ms.forEach(function (m) { if (!seen[m]) { seen[m] = 1; months[m - 1].push(c.name + ht); } });
    if (!ms.length) none.push(c.name);
  });
  body.innerHTML = "";
  months.forEach(function (list, i) {
    var tr = document.createElement("tr");
    var th = document.createElement("td"); th.style.fontWeight = "700"; th.textContent = NM[i];
    var td = document.createElement("td"); td.textContent = list.length ? list.join(", ") : "Nothing new to plant; tend and harvest";
    var fm = [];
    if (typeof FRUITS !== "undefined") FRUITS.forEach(function (f) { if (fruitPlant(f, region).m.indexOf(i + 1) >= 0) fm.push(f.name); });
    var tf = document.createElement("td"); tf.textContent = fm.length ? fm.join(", ") : "—";
    tr.appendChild(th); tr.appendChild(td); tr.appendChild(tf); body.appendChild(tr);
  });
  var note = el("yearGuideNote");
  if (note) note.textContent = none.length ? ("Not shown because AgriLife times them from your frost dates or has no regional date here: " + none.join(", ") + ". Herbs are covered in their own section. Citrus outside the Valley, blueberries and loquats have no AgriLife planting month, so they are not in the fruit column.") : "Herbs are covered in their own section.";
}

/* Fruit & fruit trees — every value below is taken from the Texas A&M AgriLife sources listed in the fruit section.
   "—" means AgriLife did not give a value in those sources. Month lists (m) are only the months the source names. */
var GEN = "Dec–Feb: AgriLife’s timing for most fruit trees in Texas (Hartmann, AgriLife Today 2026). The crop’s own fact sheet gives no date.";
var FRUITS = [
  { name: "Peach", kind: "Tree",
    plant: { all: { t: "Bare-root, December through early March while trees are dormant (EHT-022).", m: [12, 1, 2, 3] } },
    vars: {
      III: "Travis County (Austin) is in AgriLife’s 700-hour chill belt (range 550–850). County list, chill hours: Texstar 450; TexPrince, Hawthorne 550; La Feliciana, TexRoyal 600; Goldprince, Junegold, Juneprince, Southern Pearl, Suwanee 650; Bicentennial, Flavorcrest, Regal 700; Dixiland, Gala, Harvester 750.",
      IV: "Harris County: about 350–450 chill hours on the south side, 450 downtown, 600 in Cypress. County list: Eva’s Pride 100–200; Tropic Beauty, Tropic Sweet 150; Tropic Snow 150–200; Maypride 175–200; Earligrande 200; Midpride 250; Red Baron 250–300; UFO 300; Tex King 400; Flordaking, Rio Grande 450.",
      all: "Pick varieties within 100 chill hours of your local average (EHT-022). Low-chill zones (150–400 h): FlordaPrince, TropicPrince, TropicBeauty 150; Gulfking 350; Gulfprince 400. Medium (450–650 h): Flordaking, TexKing, Texstar 450; TexPrince 550; TexRoyal, La Feliciana 600; Junegold, Juneprince, Southern Pearl, Suwanee 650. High (700–1,000 h): Regal, Flavorich 700; GaLa, Harvester, Dixiland 750; Sentinel, Fireprince 850; Ranger, Surecrop 1,000. Ask your county Extension office for local chill hours." },
    years: "3 (GC-320). A commercial crop in the 3rd or 4th year (EHT-022).",
    harvest: { all: "Depends on variety; EHT-022 rates varieties by days before or after ‘Elberta’.", IV: "Harris County list: Tropic Snow early May, Maypride May, Tex King May–June, Rio Grande June–July, Red Baron mid-June to mid-July." },
    fert: "Year 1: only if the tree makes 8–10 inches of growth by May, spread 1 cup of ammonium sulfate or nitrate at least 18 inches from the trunk. Year 2: 1 cup at the start of March, April, May and June (3-1-2 for the first one if soil pH is below 7.8, otherwise nitrogen only). Year 3: 2 cups each of those months. Stop if the tree is not actively growing (EHT-022).",
        spacing: "Spacing: 18 ft between trees (GC-320); EHT-022 suggests 18 ft between trees and 22–24 ft between rows when irrigated, or 24 ft each way without irrigation. Stock: healthy nursery trees, ideally 30–36 in. tall; plant while dormant, keep roots moist, and prune only damaged roots (EHT-022)." },
  { name: "Plum", kind: "Tree",
    plant: { all: { t: "Planting is very similar to peaches (E-612): bare-root, December through early March while dormant.", m: [12, 1, 2, 3] } },
    vars: {
      III: "Travis County list, chill hours: Methley 150, Santa Rosa 400, Bruce 500, Robusto 500, Allred 600. Most plums need a second variety for pollination (E-612).",
      IV: "Harris County list, chill hours: Gulf Beauty, Gulf Blaze, Inca, Methley 250; Gulf Rose 275; Segundo 450; Shirley 500; St. Luke 500–600; also Santa Rosa.",
      all: "E-612: Methley (self-fruitful, adapted across Texas), Santa Rosa (popular across the state), Bruce (needs a pollinator such as Methley), Ozark Premiere (self-fruitful). Morris only where there are 800+ hours below 45°F. Plant two varieties that bloom together." },
    years: "3 (GC-320).",
    harvest: { all: "Methley late May–early June; Bruce about June 1; Morris early June; Santa Rosa and Ozark Premiere late June (E-612)." },
    fert: "E-612 says plum culture is very similar to peaches, so follow the peach program.",
        spacing: "Spacing: 18 ft (GC-320). Stock and planting: E-612 says plums are grown essentially the same as peaches, so plant dormant nursery trees in the peach window." },
  { name: "Apple", kind: "Tree",
    plant: { all: { t: GEN, m: [12, 1, 2] } },
    vars: {
      II: "Texas’ most successful apple areas are the High Plains near Lubbock and the Davis Mountains (EHT-017). Over 400 chill hours: Fuji, Gala, Imperial Gala, Mollie’s Delicious, Mutsu, Pink Lady, Royal Gala.",
      III: "Travis County list, chill hours: Anna 400, Mollie’s Delicious 450, Pink Lady 500, Fuji 600, Gala 600, Mutsu (Crispin) 600.",
      IV: "Harris County list, chill hours: Dorsett Golden 100, Anna 200, Beni Shogun Fuji 500, Sundowner 500, Fuji, Gala, Irazu, Hudson’s Golden Gem 550, Granny Smith, Mutsu 600.",
      all: "Choose a variety within 150 chill hours of your area (EHT-017). Over 400 hours: Fuji, Gala, Imperial Gala, Mollie’s Delicious, Mutsu, Pink Lady, Royal Gala. 400 hours or fewer: Anna (400) and Dorsett Golden (350)." },
    years: "3–5, by rootstock: M9 3, MM106 or MM111 4, seedling 5 (GC-320).",
    harvest: { all: "July to October in Texas, by variety; Anna late June, Dorsett Golden early July (EHT-017)." },
    fert: "Soil-test first; lime if pH is low (apples want 6.5–7.0). Work in any needed phosphorus or potassium before planting. Small, frequent nitrogen every year, stopping by August 1. Plant two varieties with matching bloom (EHT-017).",
        spacing: "Spacing by rootstock (GC-320): seedling 25 ft, MM111 20 ft, MM106 14 ft, M9 10 ft on a trellis. EHT-017: M7 and MM111 suit home plantings; very dwarfing M9 needs trellis support; avoid MM106 on poorly drained soils. Needs a second variety for pollination." },
  { name: "Pear", kind: "Tree",
    plant: { all: { t: GEN, m: [12, 1, 2] } },
    vars: {
      III: "Travis County list, chill hours. Asian: Shinseiki 250, Nijisseiki (20th Century) 300, Hosui 300, Shin Li 400, Chojuro 450, Shinko 450. European: Ayers 200, LeConte 300, Magness 400, Moonglow 400, Warren 600. Hybrids: Kieffer 200, Monterrey 300, Orient 350, Fan-Stil 400, Maxine 400.",
      IV: "Harris County list, chill hours. Asian: Ya Lee 250, 20th Century 500. European: Baldwin 250, Southern Queen 300, Acres Home, Southern Bartlett, Tennessee 400, Ayers, Warren 600; also Hood.",
      all: "EHT-023 zones. Zone 1, Hill Country and West Texas: Ayers, Warren, LeConte, Magness, Maxine, Moonglow, Orient, Kieffer; Asian Shinseiki, Nijisseiki, Chojuro, Hosui, Shinko, Shin Li. Zone 2, East Texas (high fire blight): Kieffer, Orient, Moonglow, Magness; Asian Shinko, Shin Li. Zone 3, Deep South Texas: Baldwin, Hood, Floridahome (trial); Asian Ya Li and Tsu Li (about 300 hours)." },
    years: "5 (GC-320). Asian pears as early as the 4th season; some European hybrids 8–10 years (EHT-023).",
    harvest: { all: "Asian pears late summer; European hybrids late summer through mid-fall (EHT-023)." },
    fert: "No fertilizer in the planting hole. Small, frequent nitrogen, but don’t push growth; moderate vigor lowers fire blight (EHT-023).",
        spacing: "Spacing: 25 ft (GC-320); EHT-023 says pears can go as close as 16 ft, with pollinizer varieties at least 40 ft from companion varieties. Stock: usually sold bare-rooted, budded or grafted, 2–4 ft tall; soak roots 30 minutes before planting (EHT-023)." },
  { name: "Fig", kind: "Tree / bush",
    plant: { all: { t: "Late winter or early spring, as dormant rooted cuttings (EHT-019). Shown here as Feb–Mar.", m: [2, 3] } },
    vars: {
      III: "No chill requirement (Travis County chill page). Travis County list: Alma, Celeste, LSU Purple, Texas Everbearing (Brown Turkey).",
      IV: "Harris County list includes Banana, Celeste, Deanna, LSU Purple.",
      all: "EHT-019 standard varieties: Alma (very frost-sensitive), Celeste (most cold-hardy fig tested in Texas), Texas Everbearing (less hardy than Celeste). Pick closed-eye types to limit dried fruit beetle." },
    years: "2 (GC-320).",
    harvest: { all: "First crop in late spring; many varieties bear a bigger crop late summer through fall (EHT-019)." },
    fert: "Don’t fertilize at planting. Small, frequent nitrogen helps young and mature trees (EHT-019).",
        spacing: "Spacing: 12 ft (GC-320); EHT-019 says no closer than 16 ft because trees can reach 20 ft. Stock: dormant rooted cuttings, set 2–3 in. deeper than in the nursery; cut the dormant trunk back about a third (potted dormant plants too). Mulch the shallow roots (EHT-019)." },
  { name: "Persimmon (Oriental)", kind: "Tree",
    plant: { all: { t: "Usually bought in early winter as bare-root plants (E-611). " + GEN, m: [12, 1, 2] } },
    vars: {
      III: "No chill requirement (Travis County chill page). Travis list. Non-astringent: Fuyu, Ichikikei Jiro, Izu, Suruga. Astringent: Eureka, Tane-nashi, Hachiya, Honan Red, Saijo, Tamopan, Chocolate, Fankio.",
      IV: "Harris County list includes Eureka, Fuyu (200 chill hours), Giombo, Hiratanenashi, Ichikikijiro, Saijo, Suruga.",
      all: "E-611: Eureka has been the best commercial variety in Texas; Hachiya is an outstanding Texas variety. Eureka and Fuyu pollinate others, so keep them away from varieties you want seedless." },
    years: "—",
    harvest: { all: "Usually ripens around the first fall frost (E-611).", IV: "Harris County: Eureka ripens in October and continues into late December." },
    fert: "If needed, fertilize as new shoots emerge in early spring; fertilize less if shoots grow more than 3 feet. Too much fertilizer can make fruit drop (E-611).",
        spacing: "Spacing: every 15–18 ft in rows 20 ft apart (E-611). Stock: usually bought bare-root in early winter; container plants are also sold and their planting date is more flexible. Cut bare-root tops back by at least half (E-611)." },
  { name: "Pomegranate", kind: "Shrub / small tree",
    plant: { all: { t: GEN, m: [12, 1, 2] } },
    vars: {
      III: "No chill requirement (Travis County chill page). Travis list: Al-sirin-nar, Cloud, Fleschmans, Granada, Parfianka, Pink Satin, Russian 18, Salavatski, Spanish Sweet, Sumbar, Surh Anor, Wonderful.",
      IV: "Harris County list includes Balgal, Cloud, Eversweet.",
      all: "E-613: most fruiting types survive most winters in central, southern and southeastern Texas. For north central Texas, Al-sirin-nar, Salavatski and Russian 18 are under study. Wonderful is the main commercial variety but lacks cold hardiness." },
    years: "3–4 (E-613).",
    harvest: { all: "September for early varieties through October for late ones; about 6 months after bloom (E-613)." },
    fert: "After growth starts, 1–2 cups of ammonium sulfate the first year, split into 3–4 feedings. About twice that the second year and three times the third. Then just enough for 12–18 inches of new growth (E-613).",
        spacing: "Spacing: 12–15 ft apart in rows 15–20 ft apart, in full sun (E-613). If plants come in soilless potting media, rinse most of it from the root ball so roots touch the soil (E-613)." },
  { name: "Pecan", kind: "Tree (nut)",
    plant: { all: { t: "December, January or February; as late as March in some cases, but earlier is better (Galveston County GC-101).", m: [12, 1, 2] } },
    vars: {
      III: "Travis County list. Type I: Caddo, Desirable, Oconee, Pawnee, Prilop. Type II: Elliott, Forkert, Kanza, Sioux. Plant both types for pollination.",
      IV: "Harris County list includes Choctaw, Jackson, Moreland, Oconee, Pawnee, Sumner.",
      I: "E-609: in the Panhandle and northern Texas, plant early-harvest varieties so fall freezes don’t hit the maturing nuts. Caddo, Pawnee and Lakota (Lakota marked for trial) appear on every regional list in E-609.",
      all: "E-609 lists varieties by pecan region. Caddo, Pawnee and Lakota (Lakota marked for trial) appear on every regional list. Central and East Texas growers should watch scab risk on varieties flagged on the map. Plant Type I and Type II together." },
    years: "4–7 (GC-320). GC-101: Desirable about 9 years, Choctaw about 8.",
    harvest: { all: "Fall; E-609 notes the market season runs October to January." },
    fert: "No fertilizer in the planting hole (GC-101). Nitrogen at budbreak in April and again in May and June. Young trees need zinc foliar sprays every 14–21 days from April budbreak until July (E-609).",
        spacing: "Spacing: 40 ft (GC-320); E-609 says 50–60 ft delays crowding and 75–100 ft or more prevents it. No fertilizer in the planting hole (GC-101). Needs a pollinizer of the other flowering type." },
  { name: "Blackberry", kind: "Small fruit",
    plant: { all: { t: "Dormant bare-root plants and rooted cuttings: mid to late winter. Tissue-culture plants: spring or fall (E-602). Shown here as Jan–Feb.", m: [1, 2] } },
    vars: {
      III: "Travis County list. Thorny: Brazos, Brison, Kiowa, Rosborough. Thornless: Apache, Arapaho, Natchez.",
      IV: "Harris County list includes Apache, Arapahoe, Brison, Kiowa, Navaho, Ouachita, Rosborough, Shawnee.",
      all: "Most need 300+ hours below 45°F; higher-chill varieties only in northern Texas. Varieties developed in Texas, such as Brazos and Brison, live longest (20+ years with care); Arkansas varieties such as Apache 5–10 years (E-602)." },
    years: "1 (GC-320). Floricane types give a sizeable crop the 2nd year (E-602).",
    harvest: { all: "Varies by variety; Brazos is usually the first to ripen in Texas. Growing thorny, thornless and primocane types extends the season (E-602)." },
    fert: "Nitrogen in two splits: spring as buds break, and summer after harvest. Soil-test every 3 years; pH 4.5–7.5 is best, and above 8.0 causes iron chlorosis (E-602).",
        spacing: "Spacing: 3 ft (GC-320); E-602 says 2–3 ft apart in rows 8–12 ft apart. Stock: dormant bare-root plants and rooted cuttings go in mid to late winter; tissue-culture plants in spring or fall; container plants can be set in fall, winter or spring with good watering (E-602)." },
  { name: "Blueberry (rabbiteye)", kind: "Small fruit",
    plant: { all: { t: "— E-603 gives no planting month; see local nursery.", m: [] } },
    vars: {
      III: "Travis County lists blueberries among fruits limited by heat or soil pH in Austin. They need soil pH 4.0–5.5 (E-603).",
      all: "Needs acid soil, pH 4.0–5.5; grown commercially in East Texas (E-603). E-603 varieties, chill hours: Prince, Woodard 350; Brightwell 400; Climax 450; Alapaha, Austin 500; Premier, Vernon 550; Powderblue 600; Tifblue 650; Ochlockonee 700. Plant pollenizers and pick within 150 hours of your area." },
    years: "1–2 (GC-320).",
    harvest: { all: "May through July in most of Texas, by variety (E-603)." },
    fert: "No nitrogen until established. If thriving, ½–1 oz of 21-0-0 per plant in the first summer. From year 2: 1 oz per year of age, up to 8 oz. Use ammonium or urea forms, not nitrate. Feed in late winter to early budbreak and again after harvest (E-603).",
        spacing: "Spacing: at least 6 ft apart in rows at least 12 ft apart (E-603, GC-320). Stock: bare-root or container-grown, set at nursery depth; cut bare-root tops back by half. Needs acid soil, pH 4.0–5.5, with pine bark or peat worked in (E-603)." },
  { name: "Grapes (bunch and muscadine)", kind: "Vine",
    plant: { all: { t: "Bunch grapes: February or March (Grape Arbors fact sheet). Muscadines: late winter after the danger of hard freezes (Muscadine fact sheet).", m: [2, 3] } },
    vars: {
      III: "Travis County list: Black Spanish (Le Noir), Champanel, Favorite, Southern Home (muscadine), Venus, Herbemont, Victoria Red, Blanc du Bois, Lake Emerald, Verdelet. Pierce’s disease is the main limit, so plant resistant varieties.",
      IV: "Harris County list. Muscadines: Black Beauty, Darlene, Fry, Granny Val, Ison, Supreme, Sweet Jenny. Table grapes: Himrod, Flame Seedless.",
      all: "Black Spanish and Champanel are the two bunch grapes adapted to all of Texas (Grape Arbors). Muscadines are native to East Texas, like slightly acid soil (about pH 6.0) and can’t be grown north of zone 7A (Muscadine fact sheet)." },
    years: "2–3 (GC-320).",
    harvest: { all: "Muscadines early August through September (Muscadine fact sheet)." },
    fert: "Muscadines: 4-1-2 or 3-1-2, about 1 lb per year of vine age up to 4 lb. In years 1–2, give ¼ lb every two weeks in April–June. Keep it 18 inches from the trunk, and none in the planting hole (Muscadine fact sheet).",
        spacing: "Spacing: bunch grapes 4–8 ft, muscadines 10–20 ft (GC-320); the muscadine fact sheet sets posts and plants 10 ft apart in 10-ft rows (vines every 20 ft on a single curtain). Bunch grapes go in during February or March; muscadines in late winter after hard-freeze danger is past." },
  { name: "Strawberry", kind: "Grown as an annual",
    plant: {
      II: { t: "Mid-September to late October, under low tunnels or row cover (High Plains Low Tunnel Guide). Spring planting gets too hot.", m: [9, 10] },
      I: { t: "Mid-September to late October, under low tunnels or row cover (High Plains Low Tunnel Guide). Spring planting gets too hot.", m: [9, 10] },
      III: { t: "Mid-September to early November, as an annual (Travis County).", m: [9, 10, 11] },
      IV: { t: "September and October are best; you can plant through early December (AgriLife Today 2026). In southeast and south Texas, wait until daytime highs average below 85°F (EHT-047).", m: [9, 10] },
      V: { t: "September and October are best; you can plant through early December (AgriLife Today 2026). In south Texas, wait until daytime highs average below 85°F (EHT-047).", m: [9, 10] },
      all: { t: "September and October are best; you can plant through early December (AgriLife Today 2026).", m: [9, 10] } },
    vars: {
      III: "Travis County list: Benicia, Camarosa, Camino Real, Chandler, Douglas, Festival, Oso Grande, Radiance, Seascape, Sequoia. Order plants by June or July for fall planting (EHT-047).",
      all: "AgriLife recommends June-bearing Chandler or Camarosa, or day-neutral Albion or San Andreas (AgriLife Today 2026). Order by June or July for fall planting (EHT-047)." },
    years: "The first spring after fall planting; GC-320 lists 3 months.",
    harvest: { all: "Can start in February in south Texas and runs until it gets too hot, usually late May or June (AgriLife Today 2026).", III: "Mostly late February through early May (Travis County)." },
    fert: "With no soil test, mix in 1 cup of an organic 4-1-2 or 3-1-2 (or ½ cup synthetic) per 25 sq ft before planting. Then small doses of liquid fertilizer every few weeks (Travis County).",
        spacing: "Spacing: 1 ft (GC-320). Grown as a fall-planted annual; fresh bare-root plants are generally available in Texas during September (EHT-047)." },
  { name: "Citrus", kind: "Subtropical tree",
    plant: {
      V: { t: "Fall to late winter, so roots establish before late-spring heat (Citrus fact sheet). Shown here as Sep–Feb.", m: [9, 10, 11, 12, 1, 2] },
      all: { t: "Subtropical: wait until the threat of frost has passed (Hartmann, AgriLife Today 2026). AgriLife gives no month; plant after your last spring frost (see the frost section above).", m: [] } },
    vars: {
      I: "AgriLife’s citrus fact sheet covers coastal and southern Texas. Elsewhere, smaller types (calamondin, limes, kumquats, lemons, limequats) suit containers moved in for freezes.",
      II: "AgriLife’s citrus fact sheet covers coastal and southern Texas. Elsewhere, smaller types (calamondin, limes, kumquats, lemons, limequats) suit containers moved in for freezes.",
      III: "Marginal in Central Texas; plant on a southeast exposure out of northwest winds. Travis in-ground list: Improved Meyer lemon; satsumas Miho, Seto, Owari, Arctic Frost, Orange Frost; kumquats Nagami, Meiwa, Marumi.",
      IV: "Freeze-prone areas should grow only cold-hardy types: kumquats, satsuma, tangerines, calamondin and some tangelos (Citrus fact sheet). The Harris County list includes satsumas Armstrong Early, Brown Select, Miho, Owari and Seto, plus Improved Meyer lemon and Meiwa and Nagami kumquats.",
      V: "The Lower Rio Grande Valley is Texas’ commercial citrus area. Table 1 seasons: Navel Oct–Dec, Marrs Oct–Jan, Valencia Mar–Jun, Rio Red and Ruby Red grapefruit Oct–May, Satsuma Oct–Dec, Meyer lemon Aug–Mar." },
    years: "Most budded trees bear a few fruit the 2nd year, but usually not until the 3rd (Citrus fact sheet); 2–3 (GC-320).",
    harvest: { all: "Most types mature in fall; lemons, limes, kumquats and calamondin can fruit nearly year-round (Citrus fact sheet Table 1)." },
    fert: "No fertilizer until new growth starts. Then monthly February–October. With an 8–13% nitrogen fertilizer, give 1 cup the 1st year, 2 the 2nd and 4 the 3rd; halve those amounts for 17–21% N. Mature trees: about 1 lb per inch of trunk diameter (under 15% N), ⅔ in February and the rest in May (Citrus fact sheet).",
        spacing: "Spacing: 20–25 ft (GC-320); the citrus fact sheet says plant most citrus 6–8 ft from buildings and fences and twice that from each other. Stock: most retail citrus is container-grown and can be planted anytime, but fall to late winter gives the best start (Citrus fact sheet). Protect young trees from freezes outside the Valley." },
  { name: "Jujube", kind: "Tree",
    plant: { all: { t: GEN, m: [12, 1, 2] } },
    vars: {
      III: "Travis County list: Chico, Honey Jar, Li, Lang, Shanxi Li, Sherwood, Sugar Cane, Winter Delight.",
      IV: "Harris County list includes Tiger Tooth, Li, So, Sherwood. Jujubes do better in arid areas than on the Gulf Coast (Jujube fact sheet).",
      all: "Li (largest, best flavored) and Lang (most widely grown). Buy grafted plants, since neither comes true from seed (Jujube fact sheet)." },
    years: "—",
    harvest: { all: "Usually July and August (Jujube fact sheet)." },
    fert: "Nitrogen only: 0.2 lb N per inch of trunk diameter, up to 1.0 lb, just before spring growth. In years 1–2, split it into thirds for April, May and June (Jujube fact sheet).",
        spacing: "—" },
  { name: "Loquat", kind: "Subtropical tree",
    plant: { all: { t: "— No planting month found in AgriLife sources; see local nursery.", m: [] } },
    vars: {
      III: "No chill requirement. Travis County list: Oliver, Advance (dwarf), Champagne, Early Red, Eulalia, Golden Red, Moy Grande. Mature trees take 10°F, but flowers and fruit die below about 27°F; plant on a southeast exposure.",
      all: "Travis County: loquats bloom late fall to early winter, so crops come only after mild winters. Most nursery trees are unnamed seedlings, so fruit quality varies." },
    years: "—",
    harvest: { all: "The fruit matures during the winter months (Travis County)." },
    fert: "—",
        spacing: "—" }
];
function pickR(obj, region) { if (!obj) return null; return obj[region] != null ? obj[region] : (obj.all != null ? obj.all : null); }
function fruitPlant(f, region) { return pickR(f.plant, region) || { t: "—", m: [] }; }
function renderFruit() {
  var body = el("fruitBody"); if (!body) return;
  var region = el("region") ? el("region").value : "III";
  var month = el("month") ? parseInt(el("month").value, 10) : 0;
  var hint = el("fruitHint");
  if (!unlocked) { if (hint) hint.textContent = "Fruit details for " + REGIONS[region].label + " are in the full unlock."; lockedRows(body, 7, 4); return; }
  if (hint) hint.textContent = "Showing " + REGIONS[region].label + ". Region III shows the Travis County (Austin) list and Region IV the Harris County (Houston) list, used here for Regions III and IV. For other regions, the statewide publications are shown. Highlighted rows are planting time in the month picked above.";
  body.innerHTML = "";
  FRUITS.forEach(function (f) {
    var p = fruitPlant(f, region);
    var tr = document.createElement("tr");
    if (p.m.indexOf(month) >= 0) tr.className = "this-month";
    var cells = [f.name, p.t, pickR(f.vars, region) || "—", f.spacing || "—", f.years || "—", pickR(f.harvest, region) || "—", f.fert || "—"];
    cells.forEach(function (txt, i) {
      var td = document.createElement("td");
      if (i === 0) { td.className = "crop"; td.innerHTML = ""; td.appendChild(document.createTextNode(txt)); var s = document.createElement("div"); s.style.fontWeight = "400"; s.style.fontSize = "0.78rem"; s.style.color = "#5c4e40"; s.textContent = f.kind; td.appendChild(s); }
      else td.textContent = txt;
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
}
function fruitSeason(f, region, date) {
  var p = fruitPlant(f, region);
  if (!p.m.length) return { known: false, text: p.t };
  var mo = date.getMonth() + 1;
  if (p.m.indexOf(mo) >= 0) return { known: true, ok: true, text: p.t };
  var next = null;
  for (var k = 1; k <= 12; k++) { var c = (mo - 1 + k) % 12 + 1; if (p.m.indexOf(c) >= 0) { next = c; break; } }
  return { known: true, ok: false, next: MONTHS[next - 1], text: p.t };
}

function calcHarvest() {
  var cropName = el("plantCrop").value;
  var date = parseInputDate(el("plantDate").value);
  if (cropName.indexOf("fruit:") === 0) {
    var fbox = el("harvestResult");
    var fruit = FRUITS.filter(function (f) { return "fruit:" + f.name === cropName; })[0];
    if (!unlocked) { fbox.textContent = "🔒 Fruit and fruit tree checks (years to first fruit, harvest season, planting time) are part of the full unlock."; return; }
    if (!fruit || !date) { fbox.textContent = "Pick a crop and a planting date."; return; }
    var freg = el("region") ? el("region").value : "III";
    var fy = fruit.years || "—"; if (!/\.$/.test(fy)) fy += ".";
    fbox.textContent = fruit.name + ": years to first fruit " + fy + " Harvest: " + (pickR(fruit.harvest, freg) || "—");
    var fs = fruitSeason(fruit, freg, date);
    var fw = document.createElement("div");
    fw.style.marginTop = "8px"; fw.style.fontWeight = "700";
    if (fs.known && !fs.ok) { fw.style.color = "#8a2f1f"; fw.textContent = "⚠ Not the right time to plant this in your region. Next good planting month: " + fs.next + ". (" + fs.text + ")"; }
    else if (fs.known && fs.ok) { fw.style.color = "#3d6b2a"; fw.textContent = "✓ Good time to plant in your region. " + fs.text; }
    else { fw.style.color = "#6b5a3a"; fw.textContent = "No AgriLife planting month for this fruit in your region. " + fs.text; }
    fbox.appendChild(fw);
    return;
  }
  var crop = CROPS.filter(function (c) { return c.name === cropName; })[0];
  var box = el("harvestResult");
  if (!crop || !date) {
    box.textContent = "Pick a crop and a planting date.";
    return;
  }
  if (unlocked) box.textContent = crop.name + ": " + harvestText(crop) + ". If you plant or transplant on " + fmtJSDate(date) + ", expect harvest " + harvestFromDate(crop, date) + ".";
  else box.textContent = "🔒 " + crop.name + ": the harvest date estimate is part of the full unlock. The planting-time check below is free.";
  var regionEl = el("region");
  var chk = seasonCheck(crop, regionEl ? regionEl.value : "III", date);
  var warn = document.createElement("div");
  warn.style.marginTop = "8px";
  warn.style.fontWeight = "700";
  if (chk.known && !chk.ok) { warn.style.color = "#8a2f1f"; warn.textContent = "⚠ Not the right time to plant this in your region. Next good planting window: " + chk.next + "."; box.appendChild(warn); }
  else if (chk.known && chk.ok) { warn.style.color = "#3d6b2a"; warn.textContent = "✓ Good time to plant in your region (" + chk.label + ")."; box.appendChild(warn); }
  else { warn.style.color = "#6b5a3a"; warn.textContent = "No regional planting window for this crop. If AgriLife times it from your frost dates, enter them above."; box.appendChild(warn); }
}

/* ---- Paywall: one-time $7.99 unlock via Stripe Payment Link. No backend: the code is checked
   against a SHA-256 hash and the unlock is remembered in localStorage on this device. ---- */
var UNLOCK_HASH = "ae9e6b5c67ded5b1a28a49d59460ad85f8ff6a5c0a27b22fffc51df357b847a4";
var STRIPE_URL = "https://buy.stripe.com/4gMbJ15Kl8yq3Hi20XcIE00";
var UNLOCK_KEY = "txGardenUnlock";
var unlocked = false;
try { unlocked = localStorage.getItem(UNLOCK_KEY) === UNLOCK_HASH; } catch (e) {}

function normCode(s) {
  var c = String(s || "").toUpperCase().replace(/[\s_]+/g, "").replace(/[‐-―]/g, "-");
  if (/^TXGARDEN[A-Z0-9]+$/.test(c)) c = "TXGARDEN-" + c.slice(8);
  return c;
}
function sha256Fallback(ascii) {
  function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
  var bytes = unescape(encodeURIComponent(ascii)), i, j, res = "";
  var words = [], bitLen = bytes.length * 8, H = [], K = [], primes = 0, cand = 2;
  var isComp = {};
  while (primes < 64) {
    if (!isComp[cand]) {
      for (i = cand * cand; i < 313; i += cand) isComp[i] = 1;
      if (primes < 8) H[primes] = (Math.pow(cand, 0.5) * 4294967296) | 0;
      K[primes++] = (Math.pow(cand, 1 / 3) * 4294967296) | 0;
    }
    cand++;
  }
  bytes += "\x80";
  while (bytes.length % 64 - 56) bytes += "\x00";
  for (i = 0; i < bytes.length; i++) words[i >> 2] |= bytes.charCodeAt(i) << ((3 - i) % 4) * 8;
  words[words.length] = (bitLen / 4294967296) | 0;
  words[words.length] = bitLen;
  for (j = 0; j < words.length;) {
    var w = words.slice(j, j += 16), old = H.slice(0);
    for (i = 0; i < 64; i++) {
      var w15 = w[i - 15], w2 = w[i - 2], a = H[0], e = H[4];
      var t1 = H[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & H[5]) ^ (~e & H[6])) + K[i] +
        (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & H[1]) ^ (a & H[2]) ^ (H[1] & H[2]));
      H = [(t1 + t2) | 0].concat(H);
      H[4] = (H[4] + t1) | 0;
      H.length = 8;
    }
    for (i = 0; i < 8; i++) H[i] = (H[i] + old[i]) | 0;
  }
  for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (H[i] >> (j * 8)) & 255; res += (b < 16 ? "0" : "") + b.toString(16); }
  return res;
}
function sha256Hex(str) {
  try {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      return window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return (b < 16 ? "0" : "") + b.toString(16); }).join("");
      }).catch(function () { return sha256Fallback(str); });
    }
  } catch (e) {}
  return Promise.resolve(sha256Fallback(str));
}
function checkCode(code) {
  var c = normCode(code);
  if (!c) return Promise.resolve(false);
  return sha256Hex(c).then(function (h) { return h === UNLOCK_HASH; });
}
function setUnlocked() {
  unlocked = true;
  try { localStorage.setItem(UNLOCK_KEY, UNLOCK_HASH); } catch (e) {}
  applyGate();
  rerenderAll();
}
function rerenderAll() {
  setTimeout(applyFinder, 0);
  render();
  calcHarvest();
  renderYearGuide();
}
function lockedRows(body, cols, rows) {
  body.innerHTML = "";
  for (var r = 0; r < rows; r++) {
    var tr = document.createElement("tr");
    for (var c = 0; c < cols; c++) {
      var td = document.createElement("td");
      td.textContent = c === 0 ? "▇▇▇▇▇▇" : "▇▇▇▇ ▇▇▇▇▇▇ ▇▇▇ ▇▇▇▇▇ ▇▇▇▇";
      tr.appendChild(td);
    }
    body.appendChild(tr);
  }
}
function showBanner(html, bad) {
  var b = el("unlockBanner"); if (!b) return;
  b.className = "unlock-banner" + (bad ? " bad" : "");
  b.innerHTML = "<div></div><button type='button' aria-label='Close'>×</button>";
  b.firstChild.innerHTML = html;
  b.querySelector("button").addEventListener("click", function () { b.hidden = true; });
  b.hidden = false;
  try { b.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
}
function esc(t) { return String(t).replace(/[&<>"']/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]; }); }
function makePaywall() {
  var box = document.createElement("div");
  box.className = "paywall";
  box.innerHTML =
    "<h3>Unlock the full Texas Garden Planner, $7.99, one time</h3>" +
    "<p>Plan exactly how much to grow for your family, see the complete month-by-month guide you can print, and get 15 fruits and fruit trees with Texas A&amp;M planting times for your region. No subscription, and it’s yours on this device for good.</p>" +
    "<div class='pw-actions'>" +
      "<a class='pw-btn primary' href='" + STRIPE_URL + "'>Unlock now</a>" +
      "<button type='button' class='pw-btn secondary pw-have'>I already have a code</button>" +
    "</div>" +
    "<form class='pw-code' hidden>" +
      "<input type='text' autocomplete='off' autocapitalize='characters' spellcheck='false' placeholder='TXGARDEN-XXXXXX' aria-label='Unlock code'>" +
      "<button type='submit' class='pw-btn primary'>Unlock</button>" +
      "<p class='pw-msg' aria-live='polite'></p>" +
    "</form>";
  var form = box.querySelector("form"), input = form.querySelector("input"), msg = form.querySelector(".pw-msg");
  box.querySelector(".pw-have").addEventListener("click", function () { form.hidden = !form.hidden; if (!form.hidden) input.focus(); });
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var val = input.value;
    msg.className = "pw-msg"; msg.textContent = "Checking…";
    checkCode(val).then(function (ok) {
      if (ok) {
        setUnlocked();
        showBanner("<strong>Unlocked!</strong> The full Texas Garden Planner is now open on this device. Keep your code <code>" + esc(normCode(val)) + "</code> to unlock your other devices.");
      } else {
        msg.className = "pw-msg bad";
        msg.textContent = "That code didn’t work. Check it against your Stripe receipt and try again.";
      }
    });
  });
  return box;
}
function applyGate() {
  document.body.classList.toggle("is-locked", !unlocked);
  document.body.classList.toggle("is-unlocked", unlocked);
  Array.prototype.forEach.call(document.querySelectorAll(".paywall-slot"), function (slot) {
    if (unlocked) slot.innerHTML = "";
    else if (!slot.firstChild) slot.appendChild(makePaywall());
  });
  Array.prototype.forEach.call(document.querySelectorAll(".gated-body"), function (g) {
    g.classList.toggle("locked-preview", !unlocked);
    if (unlocked) g.removeAttribute("aria-hidden"); else g.setAttribute("aria-hidden", "true");
  });
  var ps = el("people"); if (ps) ps.disabled = !unlocked;
  var pl = el("peopleLock"); if (pl) pl.hidden = unlocked;
}
function handleUnlockParam() {
  var params;
  try { params = new URLSearchParams(window.location.search); } catch (e) { return; }
  if (!params.has("unlock")) return;
  var code = params.get("unlock");
  params.delete("unlock");
  var qs = params.toString();
  try { history.replaceState(null, "", window.location.pathname + (qs ? "?" + qs : "") + window.location.hash); } catch (e) {}
  checkCode(code).then(function (ok) {
    if (ok) {
      setUnlocked();
      showBanner("<strong>Thank you for your purchase!</strong> The full Texas Garden Planner is unlocked on this device. <br>Save your code: <code>" + esc(normCode(code)) + "</code> — enter it under “I already have a code” to unlock your phone, tablet or computer.");
    } else if (!unlocked) {
      showBanner("<strong>That unlock link didn’t work.</strong> If you paid, use “I already have a code” below with the code from your Stripe receipt.", true);
    }
  });
}

function init() {
  var regionSel = el("region");
  ["I", "II", "III", "IV", "V"].forEach(function (id) {
    var opt = document.createElement("option");
    opt.value = id;
    opt.textContent = REGIONS[id].label;
    regionSel.appendChild(opt);
  });
  var monthSel = el("month");
  MONTHS.forEach(function (name, i) {
    var opt = document.createElement("option");
    opt.value = String(i + 1);
    opt.textContent = name;
    monthSel.appendChild(opt);
  });
  var peopleSel = el("people");
  for (var n = 1; n <= 10; n++) {
    var opt = document.createElement("option");
    opt.value = String(n);
    opt.textContent = n === 1 ? "1 person" : (n + " people");
    peopleSel.appendChild(opt);
  }
  var cropSel = el("plantCrop");
  CROPS.forEach(function (c) {
    var opt = document.createElement("option");
    opt.value = c.name;
    opt.textContent = c.name;
    cropSel.appendChild(opt);
  });
  var fg = document.createElement("optgroup");
  fg.label = "Fruit and fruit trees (planting-time check)";
  FRUITS.forEach(function (f) {
    var opt = document.createElement("option");
    opt.value = "fruit:" + f.name;
    opt.textContent = f.name;
    fg.appendChild(opt);
  });
  cropSel.appendChild(fg);
  var now = new Date();
  var saved = null;
  var savedPeople = null;
  try {
    saved = localStorage.getItem("txPlantRegion");
    savedPeople = localStorage.getItem("txPlantPeople");
  } catch (e) {}
  regionSel.value = (saved && REGIONS[saved]) ? saved : "III";
  monthSel.value = String(now.getMonth() + 1);
  peopleSel.value = savedPeople && +savedPeople >= 1 && +savedPeople <= 10 ? savedPeople : "2";
  var y = now.getFullYear();
  var mm = String(now.getMonth() + 1).padStart(2, "0");
  var dd = String(now.getDate()).padStart(2, "0");
  el("plantDate").value = y + "-" + mm + "-" + dd;
  cropSel.value = "Tomato";

  function onChange() {
    try {
      localStorage.setItem("txPlantRegion", regionSel.value);
      localStorage.setItem("txPlantPeople", peopleSel.value);
    } catch (e) {}
    render();
    calcHarvest();
    renderYearGuide();
    applyFinder();
  }
  regionSel.addEventListener("change", onChange);
  monthSel.addEventListener("change", function () { render(); applyFinder(); });
  peopleSel.addEventListener("change", onChange);
  el("lastFrost").addEventListener("change", function () { render(); applyFinder(); });
  el("firstFrost").addEventListener("change", function () { render(); applyFinder(); });
  el("calcHarvest").addEventListener("click", calcHarvest);
  el("plantDate").addEventListener("change", calcHarvest);
  el("plantCrop").addEventListener("change", calcHarvest);
  var pg = el("printGuide");
  if (pg) pg.addEventListener("click", function () {
    if (!unlocked) return;
    document.body.classList.add("printing-guide");
    window.print();
    setTimeout(function () { document.body.classList.remove("printing-guide"); }, 500);
  });
  window.addEventListener("afterprint", function () { document.body.classList.remove("printing-guide"); });
  applyGate();
  render();
  calcHarvest();
  renderYearGuide();
  initFinder();
  applyFinder();
  handleUnlockParam();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();


/* ---- Crop finder: search + type chips across vegetables, herbs and fruit (added for the PWA) ---- */
var finderTypes = { veg: true, herb: true, fruit: true };
function finderQuery() {
  var q = el("cropSearch");
  return q ? q.value.trim().toLowerCase() : "";
}
function finderActive() {
  return finderQuery() !== "" || !finderTypes.veg || !finderTypes.herb || !finderTypes.fruit;
}
function labelTable(table) {
  if (!table) return;
  var heads = Array.prototype.map.call(table.querySelectorAll("thead th"), function (th) { return th.textContent.trim(); });
  Array.prototype.forEach.call(table.querySelectorAll("tbody tr"), function (tr) {
    Array.prototype.forEach.call(tr.children, function (td, i) {
      if (heads[i]) td.setAttribute("data-label", heads[i]);
    });
  });
}
function rowMatches(tr, q) {
  if (!q) return true;
  return tr.textContent.toLowerCase().indexOf(q) >= 0;
}
function applyFinder() {
  var q = finderQuery();
  var counts = { veg: 0, herb: 0, fruit: 0 };
  var totals = { veg: 0, herb: 0, fruit: 0 };
  function filterRows(tbody, kind) {
    if (!tbody) return;
    Array.prototype.forEach.call(tbody.querySelectorAll("tr"), function (tr) {
      if (tr.textContent.indexOf("▇") >= 0) return;
      totals[kind] += 1;
      var ok = finderTypes[kind] && rowMatches(tr, q);
      tr.hidden = !ok;
      if (ok) counts[kind] += 1;
    });
  }
  filterRows(el("tbody"), "veg");
  var herbs = document.querySelector("#herbsSec tbody");
  filterRows(herbs, "herb");
  filterRows(el("fruitBody"), "fruit");
  var cards = el("cards");
  if (cards) {
    Array.prototype.forEach.call(cards.querySelectorAll(".card"), function (c) {
      var kind = c.getAttribute("data-kind") || "veg";
      var name = (c.getAttribute("data-crop") || c.textContent).toLowerCase();
      c.hidden = !(finderTypes[kind] && (!q || name.indexOf(q) >= 0));
    });
  }
  [["cropListSec", "veg"], ["herbsSec", "herb"], ["fruitSec", "fruit"]].forEach(function (pair) {
    var sec = el(pair[0]);
    if (sec) sec.classList.toggle("finder-off", !finderTypes[pair[1]]);
  });
  ["tbody", "fruitBody"].forEach(function (id) { var b = el(id); if (b && b.parentNode) labelTable(b.parentNode); });
  if (herbs && herbs.parentNode) labelTable(herbs.parentNode);
  var yg = el("yearGuide"); if (yg && yg.parentNode) labelTable(yg.parentNode);
  var out = el("finderCount");
  if (out) {
    if (!finderActive()) out.textContent = "";
    else out.textContent = "Showing " + counts.veg + " of " + totals.veg + " vegetables, " + counts.herb + " of " + totals.herb + " herbs, and " +
      (document.body.classList.contains("is-locked") ? "the fruit section (in the full unlock)" : counts.fruit + " of " + totals.fruit + " fruits and fruit trees") +
      (q ? " matching “" + q + "”" : "") + ".";
  }
}
function initFinder() {
  var q = el("cropSearch");
  if (q) q.addEventListener("input", applyFinder);
  Array.prototype.forEach.call(document.querySelectorAll(".finder-types .chip"), function (b) {
    b.addEventListener("click", function () {
      var t = b.getAttribute("data-type");
      finderTypes[t] = !finderTypes[t];
      b.classList.toggle("on", finderTypes[t]);
      b.setAttribute("aria-pressed", finderTypes[t] ? "true" : "false");
      applyFinder();
    });
  });
}

window.TXPlant = {
  applyFinder: applyFinder,
  REGIONS: REGIONS,
  CROPS: CROPS,
  indoorWindow: indoorWindow,
  actionsForMonth: actionsForMonth,
  fmtWin: fmtWin,
  scaleAmt: scaleAmt,
  amountText: amountText,
  harvestText: harvestText,
  harvestFromDate: harvestFromDate,
  frostWindow: frostWindow,
  springCols: springCols,
  D: D
};
  })();

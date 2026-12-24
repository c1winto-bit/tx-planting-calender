/* Square-Foot Garden Bed Planner for the Texas Garden Planting Calendar PWA (v1.3.1).
   Vanilla JS, no build step, works offline. Saves beds in localStorage ("txGardenBeds").
   Plants-per-square counts follow square-foot spacing, with onion, tomato, pepper,
   squash, and cucumber aligned to Texas A&M AgriLife Extension spacing
   (1, 4, 9 or 16 plants per 1 ft x 1 ft square; tomatoes take 2 squares;
   squash takes 4 squares; 0.5 = 1 plant per 2 squares, 0.25 = 1 plant per 4 squares).
   Planting-season badges come from the app's AgriLife planting windows (window.TXPlant). */
(function () {
"use strict";

var STORE_KEY = "txGardenBeds";
var UNLOCK_KEY = "txGardenUnlock";
var UNLOCK_HASH = "ae9e6b5c67ded5b1a28a49d59460ad85f8ff6a5c0a27b22fffc51df357b847a4";
var STRIPE_URL = "https://buy.stripe.com/4gMbJ15Kl8yq3Hi20XcIE00";
var PRESETS = [[4, 4], [4, 8], [4, 12], [3, 6]];
var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

/* id, name, short label, icon, plants per square (0.5 = one plant per 2 squares; 0.25 = one plant per 4 squares), color, kind, note */
var PALETTE = [
  ["asparagus", "Asparagus", "Asparag.", "🌱", 1, "#7a9a5a", "veg", "Perennial crowns; give it a permanent spot."],
  ["beans-bush", "Beans, snap bush", "Bush bean", "🫘", 9, "#8fbf6a", "veg", "Sow seed 1 in. deep; no trellis needed."],
  ["beans-pole", "Beans, snap pole", "Pole bean", "🫘", 8, "#6fae55", "veg", "Needs a trellis; plant on the north side."],
  ["lima-bush", "Beans, lima bush", "Lima bush", "🫘", 4, "#a3c46b", "veg", "Warm soil; give limas a little more room."],
  ["lima-pole", "Beans, lima pole", "Lima pole", "🫘", 8, "#93b85e", "veg", "Needs a trellis; plant on the north side."],
  ["beets", "Beets", "Beets", "🟣", 9, "#b5566b", "veg", "Each seed cluster can sprout several plants; thin."],
  ["broccoli", "Broccoli", "Broccoli", "🥦", 1, "#4f8a45", "veg", "One transplant per sq ft."],
  ["brussels", "Brussels sprouts", "Brussels", "🥬", 1, "#5d9a4e", "veg", "One transplant per sq ft; long season."],
  ["cabbage", "Cabbage", "Cabbage", "🥬", 1, "#7fb36a", "veg", "One transplant per sq ft."],
  ["cabbage-cn", "Cabbage, Chinese", "Napa", "🥬", 1, "#a6c97a", "veg", "One plant per sq ft."],
  ["carrots", "Carrots", "Carrots", "🥕", 16, "#e08a3c", "veg", "Loose, rock-free soil; keep evenly moist."],
  ["cauliflower", "Cauliflower", "Caulifl.", "🥦", 1, "#c9c39a", "veg", "One transplant per sq ft."],
  ["chard", "Swiss chard", "Chard", "🥬", 4, "#c0504d", "veg", "Cut outer leaves for a long harvest."],
  ["collards", "Collards", "Collards", "🥬", 1, "#3f7040", "veg", "One plant per sq ft."],
  ["corn", "Corn, sweet", "Corn", "🌽", 4, "#e3c04a", "veg", "Plant in a block, not a single row, for pollination."],
  ["cucumber", "Cucumber", "Cucumber", "🥒", 1, "#5aa36b", "veg", "1–2 per sq ft on a trellis; sprawling vines take 1 plant per 2 sq ft."],
  ["eggplant", "Eggplant", "Eggplant", "🍆", 1, "#7a5a9a", "veg", "One transplant per sq ft."],
  ["garlic", "Garlic (cloves)", "Garlic", "🧄", 9, "#d8cbb0", "veg", "Plant cloves point up, about 2 in. deep."],
  ["kohlrabi", "Kohlrabi", "Kohlrabi", "🥬", 4, "#9fbf8a", "veg", "Harvest when bulbs are about 2–3 in."],
  ["lettuce", "Lettuce", "Lettuce", "🥬", 4, "#8fc46a", "veg", "Leaf types; cut-and-come-again."],
  ["cantaloupe", "Cantaloupe (muskmelon)", "Melon", "🍈", 0.5, "#d8a85a", "veg", "Vines spread: 1 plant per 2 sq ft (or train on a trellis)."],
  ["mustard", "Mustard", "Mustard", "🥬", 9, "#7fae4a", "veg", "Cool-season greens; harvest young leaves."],
  ["okra", "Okra", "Okra", "🌿", 1, "#6b9a3a", "veg", "One plant per sq ft; warm soil."],
  ["onion", "Onion", "Onion", "🧅", 9, "#c9a25a", "veg", "9 per sq ft for big Texas bulb onions (16 per sq ft for green/bunching onions)."],
  ["parsley-v", "Parsley", "Parsley", "🌿", 4, "#4f9a4a", "veg", "Slow to sprout; keep seed bed moist."],
  ["peas", "Peas, English", "Peas", "🫛", 8, "#6fb35a", "veg", "Give peas a trellis or netting."],
  ["peas-south", "Peas, Southern", "S. peas", "🫛", 4, "#86a84a", "veg", "Bush types; warm soil."],
  ["pepper", "Pepper", "Pepper", "🫑", 1, "#d0553a", "veg", "AgriLife spacing: 1 plant per 1–2 sq ft (~15 in apart)."],
  ["potato", "Potato, Irish", "Potato", "🥔", 4, "#b08a5a", "veg", "Hill soil as plants grow."],
  ["sweet-potato", "Potato, sweet (slips)", "Sw. potato", "🍠", 1, "#c4704a", "veg", "Vines spread; one slip per sq ft."],
  ["pumpkin", "Pumpkin", "Pumpkin", "🎃", 0.5, "#e08a2c", "veg", "Vines spread: 1 plant per 2 sq ft (or grow on a strong trellis)."],
  ["radish", "Radish", "Radish", "🔴", 16, "#d0465a", "veg", "Fast crop; sow a few squares every couple of weeks."],
  ["spinach", "Spinach", "Spinach", "🥬", 9, "#3f7a3a", "veg", "Cool-season; harvest outer leaves."],
  ["squash-sum", "Squash, summer", "Sum. squash", "🥒", 0.25, "#d9c23c", "veg", "AgriLife spacing: 1 plant per 4–9 sq ft; large bush plants."],
  ["squash-win", "Squash, winter", "Win. squash", "🎃", 0.25, "#c99a3a", "veg", "AgriLife spacing: 1 plant per 4–9 sq ft (or train vines on a trellis)."],
  ["tomato", "Tomato", "Tomato", "🍅", 0.5, "#d0402c", "veg", "AgriLife spacing: 1 plant per 2–4 sq ft (24 in–4 ft apart); caged or staked."],
  ["turnip-gr", "Turnip greens", "Turnip gr.", "🥬", 9, "#6fa04a", "veg", "Harvest greens young."],
  ["turnip-rt", "Turnip roots", "Turnip", "🥬", 9, "#9ab06a", "veg", "Thin for good roots."],
  ["watermelon", "Watermelon", "Watermel.", "🍉", 0.5, "#4f9a55", "veg", "Vines spread: 1 plant per 2 sq ft."],
  ["basil", "Basil", "Basil", "🌿", 4, "#5aa050", "herb", "Tender; plant after frost danger."],
  ["cilantro", "Cilantro (coriander)", "Cilantro", "🌿", 4, "#6fb060", "herb", "Cool-season; sow every few weeks."],
  ["dill", "Dill", "Dill", "🌿", 4, "#8fbf5a", "herb", "Tall; put on the north side."],
  ["parsley", "Parsley (herb)", "Parsley", "🌿", 4, "#4f9a4a", "herb", "Slow to sprout; keep moist."],
  ["chives", "Chives", "Chives", "🌿", 9, "#7fae6a", "herb", "Clumps; perennial."],
  ["mint", "Mint", "Mint", "🌿", 4, "#4fa080", "herb", "Spreads aggressively — many gardeners grow mint in a pot."],
  ["oregano", "Oregano & marjoram", "Oregano", "🌿", 1, "#8a9a5a", "herb", "Perennial; one plant per sq ft."],
  ["rosemary", "Rosemary", "Rosemary", "🌿", 1, "#5a7a6a", "herb", "Shrubby perennial; one plant per sq ft."],
  ["sage", "Sage", "Sage", "🌿", 1, "#8a9a8a", "herb", "Perennial; one plant per sq ft."],
  ["thyme", "Thyme", "Thyme", "🌿", 4, "#9a8a6a", "herb", "Low perennial."]
];
var BY_ID = {};
PALETTE.forEach(function (p) { BY_ID[p[0]] = { id: p[0], name: p[1], short: p[2], icon: p[3], per: p[4], color: p[5], kind: p[6], note: p[7] }; });

/* Map palette entries to the app's AgriLife crop data (window.TXPlant.CROPS) for season badges. */
var CROP_MAP = {
  "asparagus": "Asparagus", "beans-bush": "Beans, snap bush", "beans-pole": "Beans, snap pole", "lima-bush": "Beans, lima bush",
  "lima-pole": "Beans, lima pole", "beets": "Beets", "broccoli": "Broccoli", "brussels": "Brussels sprouts", "cabbage": "Cabbage",
  "cabbage-cn": "Cabbage, Chinese", "carrots": "Carrots", "cauliflower": "Cauliflower", "chard": "Swiss chard", "collards": "Collards",
  "corn": "Corn, sweet", "cucumber": "Cucumber", "eggplant": "Eggplant", "garlic": "Garlic (cloves)", "kohlrabi": "Kohlrabi",
  "lettuce": "Lettuce", "cantaloupe": "Cantaloupe (muskmelon)", "mustard": "Mustard", "okra": "Okra", "onion": "Onion", "parsley-v": "Parsley", "peas": "Peas, English",
  "peas-south": "Peas, Southern", "pepper": "Pepper", "potato": "Potato, Irish", "sweet-potato": "Potato, sweet (slips)",
  "pumpkin": "Pumpkin", "radish": "Radish", "spinach": "Spinach", "squash-sum": "Squash, summer", "squash-win": "Squash, winter",
  "tomato": "Tomato", "turnip-gr": "Turnip greens", "turnip-rt": "Turnip roots", "watermelon": "Watermelon", "parsley": "Parsley"
};
/* Herbs: only months the app's herb table publishes (AgriLife). Others have no published calendar. */
var HERB_MONTHS = { basil: [3, 4], cilantro: [1, 2, 3, 4, 9, 10] };

function $(id) { return document.getElementById(id); }
function esc(t) { return String(t).replace(/[&<>"']/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]; }); }
/* Clear wording: "9 plants per sq ft", "1 plant per sq ft", "1 plant per 2 sq ft", "1 plant per 4 sq ft". */
function perLabel(per) {
  if (per > 0 && per < 1) return "1 plant per " + Math.round(1 / per) + " sq ft";
  if (per === 1) return "1 plant per sq ft";
  return per + " plants per sq ft";
}
/* Short form for the small 1x1 ft grid cells (the legend under the grid says counts are plants per 1x1 ft square). */
function perCellLabel(per) {
  if (per > 0 && per < 1) return "1 per " + Math.round(1 / per) + " sq ft";
  if (per === 1) return "1 plant";
  return per + " plants";
}
/* Whole plants/seeds only. Crops that span multiple squares round up so a leftover square still counts as one plant. */
function plantsNeeded(per, n) {
  if (!n) return 0;
  var raw = n * per;
  if (per > 0 && per < 1) return Math.max(1, Math.ceil(raw - 1e-9));
  var rounded = Math.round(raw);
  if (Math.abs(raw - rounded) < 1e-9) return rounded;
  return Math.round(raw);
}
function uid() { return "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function clamp(n, lo, hi) { n = Math.round(+n || lo); return Math.max(lo, Math.min(hi, n)); }

function isUnlocked() {
  if (document.body.classList.contains("is-unlocked")) return true;
  try { return localStorage.getItem(UNLOCK_KEY) === UNLOCK_HASH; } catch (e) { return false; }
}

/* ---------- State ---------- */
function newBed(name, w, l) {
  var cells = [];
  for (var i = 0; i < w * l; i++) cells.push(null);
  return { id: uid(), name: name, w: w, l: l, cells: cells };
}
function normalizeBed(b) {
  if (!b || typeof b !== "object") return null;
  var w = clamp(b.w, 2, 8), l = clamp(b.l, 2, 16);
  var cells = [];
  for (var i = 0; i < w * l; i++) {
    var c = Array.isArray(b.cells) ? b.cells[i] : null;
    cells.push(c && BY_ID[c] ? c : null);
  }
  return { id: typeof b.id === "string" ? b.id : uid(), name: String(b.name || "Garden bed").slice(0, 40), w: w, l: l, cells: cells };
}
var state = { beds: [], activeId: null };
function load() {
  var raw = null;
  try { raw = localStorage.getItem(STORE_KEY); } catch (e) {}
  if (raw) {
    try {
      var d = JSON.parse(raw);
      (d.beds || []).forEach(function (b) { var n = normalizeBed(b); if (n) state.beds.push(n); });
      state.activeId = d.activeId;
    } catch (e) {}
  }
  if (!state.beds.length) state.beds.push(newBed("Bed 1", 4, 4));
  if (!state.beds.some(function (b) { return b.id === state.activeId; })) state.activeId = state.beds[0].id;
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, beds: state.beds, activeId: state.activeId })); } catch (e) {}
}
function activeBed() {
  for (var i = 0; i < state.beds.length; i++) if (state.beds[i].id === state.activeId) return state.beds[i];
  return state.beds[0];
}
function bedLocked(bed) {
  /* Locked visitors can use the first saved bed only, and only as a 4×4. */
  return !isUnlocked() && (bed !== state.beds[0]);
}

var selected = null;      /* crop id or "erase" */
var undoStack = [];       /* {bedId, cells, w, l} */
var filterText = "";
var seasonOnly = false;
var kindFilter = { veg: true, herb: true };

/* ---------- Season ---------- */
function regionMonth() {
  var r = $("region") ? $("region").value : "III";
  var m = $("month") ? parseInt($("month").value, 10) : (new Date().getMonth() + 1);
  return { region: r || "III", month: m || 1 };
}
function frostDates() {
  function p(id) { var e = $(id); if (!e || !e.value) return null; var d = new Date(e.value + "T12:00:00"); return isNaN(d) ? null : d; }
  return { last: p("lastFrost"), first: p("firstFrost") };
}
function inSeason(cropId) {
  var T = window.TXPlant;
  var rm = regionMonth();
  if (CROP_MAP[cropId] && T && T.CROPS && T.actionsForMonth) {
    var crop = null;
    for (var i = 0; i < T.CROPS.length; i++) if (T.CROPS[i].name === CROP_MAP[cropId]) crop = T.CROPS[i];
    if (!crop) return null;
    var f = frostDates();
    try { return T.actionsForMonth(crop, rm.region, rm.month, f.last, f.first).length > 0; } catch (e) { return null; }
  }
  if (HERB_MONTHS[cropId]) return HERB_MONTHS[cropId].indexOf(rm.month) >= 0;
  return null; /* no published calendar */
}

/* ---------- Rendering ---------- */
function renderBedsBar() {
  var sel = $("bpBedSelect");
  var unlocked = isUnlocked();
  sel.innerHTML = "";
  state.beds.forEach(function (b, i) {
    var o = document.createElement("option");
    o.value = b.id;
    o.textContent = b.name + " (" + b.w + "×" + b.l + ")" + (!unlocked && i > 0 ? " 🔒" : "");
    sel.appendChild(o);
  });
  sel.value = state.activeId;
  $("bpDeleteBed").disabled = state.beds.length < 2;
  $("bpAddBed").textContent = unlocked ? "+ New bed" : "🔒 + New bed";
  $("bpRenameBed").textContent = "Rename";
}

function renderSize() {
  var bed = activeBed();
  var unlocked = isUnlocked();
  var lockedView = bedLocked(bed);
  var w = lockedView ? 4 : bed.w, l = lockedView ? 4 : bed.l;
  Array.prototype.forEach.call(document.querySelectorAll(".bp-preset"), function (btn) {
    var pw = +btn.getAttribute("data-w"), pl = +btn.getAttribute("data-l");
    var free = pw === 4 && pl === 4;
    btn.classList.toggle("on", pw === w && pl === l);
    btn.classList.toggle("locked", !unlocked && !free);
    btn.setAttribute("aria-pressed", pw === w && pl === l ? "true" : "false");
    btn.textContent = pw + "×" + pl + (!unlocked && !free ? " 🔒" : "");
  });
  var isPreset = PRESETS.some(function (p) { return p[0] === w && p[1] === l; });
  $("bpCustom").hidden = !unlocked;
  $("bpCustomW").value = String(w);
  $("bpCustomL").value = String(l);
  $("bpSizeLabel").textContent = bed.name + ": " + w + " ft wide × " + l + " ft long = " + (w * l) + " squares" + (isPreset ? "" : " (custom)");
  var note = $("bpLockNote");
  if (unlocked) { note.hidden = true; }
  else {
    note.hidden = false;
    note.innerHTML = (lockedView ? "This extra bed is saved, but viewing and editing more than one bed is part of the full unlock. " : "") +
      "🔒 The starter 4×4 bed is free. Larger and custom bed sizes, multiple saved beds, and Print / Save PDF are in the <a href='#bpPaywall'>full unlock ($9.99)</a>.";
  }
}

function renderPalette() {
  var box = $("bpPalette");
  var rm = regionMonth();
  var q = filterText.trim().toLowerCase();
  var shown = 0, inSeasonCount = 0;
  box.innerHTML = "";
  PALETTE.forEach(function (p) {
    var c = BY_ID[p[0]];
    var s = inSeason(c.id);
    if (s) inSeasonCount++;
    var ok = kindFilter[c.kind] && (!q || c.name.toLowerCase().indexOf(q) >= 0) && (!seasonOnly || s === true);
    if (!ok) return;
    shown++;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "bp-crop" + (selected === c.id ? " on" : "");
    b.setAttribute("data-crop", c.id);
    b.setAttribute("aria-pressed", selected === c.id ? "true" : "false");
    b.innerHTML = "<span class='bp-swatch' style='background:" + c.color + "55'>" + c.icon + "</span>" +
      "<span class='bp-crop-name'>" + esc(c.name) + "<span class='bp-crop-count'>" + perLabel(c.per) + "</span>" +
      (s === true ? "<span class='bp-season'>In season</span>" : "") + "</span>";
    box.appendChild(b);
  });
  var note = $("bpSeasonNote");
  var rlabel = window.TXPlant && window.TXPlant.REGIONS && window.TXPlant.REGIONS[rm.region] ? window.TXPlant.REGIONS[rm.region].label : "Region " + rm.region;
  note.textContent = inSeasonCount + " crops are in planting season in " + MONTHS[rm.month - 1] + " for " + rlabel +
    " (from the Region & month pickers at the top). Showing " + shown + " crop" + (shown === 1 ? "" : "s") + ". Herbs without a published AgriLife calendar never get an “In season” badge.";
  renderSelected();
}

function renderSelected() {
  var out = $("bpSelected");
  var erase = $("bpErase");
  erase.classList.toggle("on", selected === "erase");
  erase.setAttribute("aria-pressed", selected === "erase" ? "true" : "false");
  if (selected === "erase") out.innerHTML = "<strong>Eraser</strong> selected — tap squares to clear them.";
  else if (selected && BY_ID[selected]) {
    var c = BY_ID[selected];
    out.innerHTML = "Selected: <strong>" + c.icon + " " + esc(c.name) + "</strong> (" + perLabel(c.per) + "). Tap squares to plant; tap a square that already has it to clear it.";
  } else out.innerHTML = "Pick a crop above, then tap squares in the bed.";
}

function cellPx(w) {
  var avail = ($("bpGridScroll").clientWidth || 360) - 20;
  var px = Math.floor((avail - (w - 1) * 3) / w);
  return Math.max(34, Math.min(72, px));
}

function renderGrid() {
  var bed = activeBed();
  var lockedView = bedLocked(bed);
  var w = lockedView ? 4 : bed.w, l = lockedView ? 4 : bed.l;
  var grid = $("bpGrid");
  grid.style.gridTemplateColumns = "repeat(" + w + ", var(--bp-cell))";
  grid.style.setProperty("--bp-cell", cellPx(w) + "px");
  grid.setAttribute("aria-label", bed.name + ", " + w + " by " + l + " square-foot grid");
  grid.innerHTML = "";
  for (var r = 0; r < l; r++) {
    for (var c = 0; c < w; c++) {
      var i = r * w + c;
      var id = lockedView ? null : bed.cells[i];
      var crop = id && BY_ID[id];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bp-cell" + (crop ? " filled" : "");
      btn.setAttribute("data-i", String(i));
      if (crop) {
        btn.style.setProperty("--bp-tint", crop.color + "66");
        btn.innerHTML = "<span class='bp-ico' aria-hidden='true'>" + crop.icon + "</span><span class='bp-lbl'>" + esc(crop.short) + "</span><span class='bp-cnt'>" + perCellLabel(crop.per) + "</span>";
      }
      btn.setAttribute("aria-label", "Row " + (r + 1) + ", column " + (c + 1) + ": " + (crop ? crop.name + ", " + perLabel(crop.per) : "empty"));
      if (lockedView) btn.disabled = true;
      grid.appendChild(btn);
    }
  }
  $("bpUndo").disabled = !undoStack.length || lockedView;
  $("bpClear").disabled = lockedView;
  var printBtn = $("bpPrint");
  printBtn.textContent = isUnlocked() ? "🖨 Print / Save PDF" : "🔒 Print / Save PDF";
}

function renderSummary() {
  var bed = activeBed();
  var lockedView = bedLocked(bed);
  var body = $("bpSummaryBody");
  var counts = {}, order = [];
  var used = 0;
  if (!lockedView) bed.cells.forEach(function (id) {
    if (!id || !BY_ID[id]) return;
    used++;
    if (!counts[id]) { counts[id] = 0; order.push(id); }
    counts[id]++;
  });
  order.sort(function (a, b) { return BY_ID[a].name.localeCompare(BY_ID[b].name); });
  body.innerHTML = "";
  if (!order.length) {
    body.innerHTML = "<tr><td colspan='5' class='bp-summary-empty'>" + (lockedView ? "Unlock to view this bed." : "No crops placed yet. Pick a crop and tap squares above.") + "</td></tr>";
  }
  var totalPlants = 0;
  order.forEach(function (id) {
    var c = BY_ID[id], n = counts[id];
    var plants = plantsNeeded(c.per, n);
    totalPlants += plants;
    var s = inSeason(id);
    var tr = document.createElement("tr");
    tr.innerHTML = "<td class='bp-name'><span class='bp-dot' style='background:" + c.color + "88'></span>" + c.icon + " " + esc(c.name) + (s === true ? " <span class='bp-season' style='font-size:.66rem;background:var(--green);color:#fff;border-radius:999px;padding:1px 6px;font-family:Segoe UI,system-ui,sans-serif;font-weight:700'>In season</span>" : "") + "</td>" +
      "<td class='num' data-label='Squares used'>" + n + "</td>" +
      "<td class='num' data-label='Plants per sq ft'>" + perLabel(c.per) + "</td>" +
      "<td class='num' data-label='Plants / seeds needed'>" + plants + "</td>" +
      "<td data-label='Spacing & planting note'>" + esc(c.note) + "</td>";
    body.appendChild(tr);
  });
  var w = lockedView ? 4 : bed.w, l = lockedView ? 4 : bed.l;
  $("bpTotals").textContent = order.length ? (used + " of " + (w * l) + " squares planted · " + (w * l - used) + " empty · about " + totalPlants + " plants or seeds") : "";
  var rm = regionMonth();
  $("bpPrintHead").innerHTML = "<h2>" + esc(bed.name) + " — " + w + " ft × " + l + " ft square-foot bed</h2><p>Texas Garden Planting Calendar · Bed Planner · Planning for " + MONTHS[rm.month - 1] + ", Region " + esc(rm.region) + "</p>";
}

function renderPaywall() {
  var slot = $("bpPaywall");
  if (isUnlocked()) { slot.innerHTML = ""; return; }
  if (slot.firstChild) return;
  slot.innerHTML = "<div class='paywall'><h3>Unlock bigger beds, more beds, and printing, $9.99, one time</h3>" +
    "<p>The starter 4×4 bed is free. The full unlock adds 4×8, 4×12, 3×6 and custom bed sizes, as many saved beds as you like, and Print / Save PDF, along with the household planner, fruit guide, harvest estimates and year-round guide.</p>" +
    "<div class='pw-actions'><a class='pw-btn primary' href='" + STRIPE_URL + "'>Unlock now</a>" +
    "<button type='button' class='pw-btn secondary bp-have'>I already have a code</button></div>" +
    "<form class='pw-code' hidden><input type='text' autocomplete='off' autocapitalize='characters' spellcheck='false' placeholder='TXGARDEN-XXXXXX' aria-label='Unlock code'>" +
    "<button type='submit' class='pw-btn primary'>Unlock</button><p class='pw-msg' aria-live='polite'></p></form></div>";
  var form = slot.querySelector("form"), input = form.querySelector("input"), msg = form.querySelector(".pw-msg");
  slot.querySelector(".bp-have").addEventListener("click", function () { form.hidden = !form.hidden; if (!form.hidden) input.focus(); });
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    /* Use the main app's existing "I already have a code" form so unlock behavior stays identical. */
    var main = document.querySelector(".paywall-slot form.pw-code");
    if (main) {
      main.hidden = false;
      main.querySelector("input").value = input.value;
      msg.textContent = "Checking…";
      if (typeof main.requestSubmit === "function") main.requestSubmit(); else main.querySelector("button[type=submit]").click();
      setTimeout(function () {
        if (!isUnlocked()) { msg.className = "pw-msg bad"; msg.textContent = "That code didn’t work. Check it against your Stripe receipt and try again."; }
      }, 600);
    }
  });
}

function renderAll() {
  renderBedsBar();
  renderSize();
  renderPalette();
  renderGrid();
  renderSummary();
  renderPaywall();
}

/* ---------- Actions ---------- */
function pushUndo(bed) { undoStack.push({ bedId: bed.id, cells: bed.cells.slice(), w: bed.w, l: bed.l }); if (undoStack.length > 50) undoStack.shift(); }

function tapCell(i) {
  var bed = activeBed();
  if (bedLocked(bed)) return;
  if (!selected) { flash("Pick a crop from the palette first, or choose the Eraser."); return; }
  pushUndo(bed);
  if (selected === "erase") bed.cells[i] = null;
  else bed.cells[i] = bed.cells[i] === selected ? null : selected;
  save();
  renderGrid();
  renderSummary();
}
function flash(text) { $("bpSelected").innerHTML = esc(text); }

function resizeBed(w, l) {
  var bed = activeBed();
  if (bedLocked(bed)) { showLock(); return; }
  if (!isUnlocked() && !(w === 4 && l === 4)) { showLock(); return; }
  if (w === bed.w && l === bed.l) return;
  pushUndo(bed);
  var cells = [];
  for (var r = 0; r < l; r++) for (var c = 0; c < w; c++) {
    cells.push(r < bed.l && c < bed.w ? bed.cells[r * bed.w + c] : null);
  }
  bed.w = w; bed.l = l; bed.cells = cells;
  save();
  renderAll();
}
function showLock() {
  var slot = $("bpPaywall");
  if (slot) { try { slot.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {} }
}

function buildSection() {
  var sec = document.createElement("section");
  sec.className = "bed-planner";
  sec.id = "bedPlannerSec";
  var presetBtns = PRESETS.map(function (p) { return "<button type='button' class='bp-preset' data-w='" + p[0] + "' data-l='" + p[1] + "'>" + p[0] + "×" + p[1] + "</button>"; }).join("");
  var wOpts = "", lOpts = "";
  for (var w = 2; w <= 8; w++) wOpts += "<option value='" + w + "'>" + w + " ft</option>";
  for (var l = 2; l <= 16; l++) lOpts += "<option value='" + l + "'>" + l + " ft</option>";
  sec.innerHTML =
    "<h2>Square-Foot Bed Planner</h2>" +
    "<p class='bp-intro'>Lay out a raised bed one square foot at a time. Pick a crop, tap squares to plant it, and the summary below adds up how many plants or seeds you need.</p>" +
    "<div class='bp-print-head' id='bpPrintHead'></div>" +
    "<div class='bp-controls'>" +
      "<div class='bp-row'>" +
        "<div class='bp-field'><label for='bpBedSelect'>Garden bed</label><select id='bpBedSelect'></select></div>" +
        "<button type='button' class='bp-btn primary' id='bpAddBed'>+ New bed</button>" +
        "<button type='button' class='bp-btn' id='bpRenameBed'>Rename</button>" +
        "<button type='button' class='bp-btn danger' id='bpDeleteBed'>Delete</button>" +
      "</div>" +
      "<div class='bp-row bp-rename' id='bpRenameRow' hidden>" +
        "<div class='bp-field'><label for='bpNameInput'>Bed name</label><input type='text' id='bpNameInput' maxlength='40'></div>" +
        "<button type='button' class='bp-btn primary' id='bpNameSave'>Save name</button>" +
      "</div>" +
      "<label>Bed size</label>" +
      "<div class='bp-row'><div class='bp-presets' id='bpPresets' role='group' aria-label='Bed size presets'>" + presetBtns + "</div>" +
        "<div class='bp-custom' id='bpCustom'><div class='bp-field small'><label for='bpCustomW'>Width</label><select id='bpCustomW'>" + wOpts + "</select></div>" +
        "<div class='bp-field small'><label for='bpCustomL'>Length</label><select id='bpCustomL'>" + lOpts + "</select></div></div>" +
      "</div>" +
      "<p class='bp-size-label' id='bpSizeLabel'></p>" +
      "<p class='bp-lock-note' id='bpLockNote' hidden></p>" +
    "</div>" +
    "<div class='bp-palette-block'>" +
      "<h3>Crop palette</h3>" +
      "<div class='bp-palette-tools'>" +
        "<div class='bp-field'><label for='bpSearch'>Search crops</label><input type='search' id='bpSearch' placeholder='e.g. tomato, basil' autocomplete='off'></div>" +
        "<button type='button' class='bp-btn' id='bpSeasonOnly' aria-pressed='false'>🌱 In season now</button>" +
        "<button type='button' class='bp-btn on' id='bpKindVeg' aria-pressed='true'>Vegetables</button>" +
        "<button type='button' class='bp-btn on' id='bpKindHerb' aria-pressed='true'>Herbs</button>" +
      "</div>" +
      "<p class='bp-season-note' id='bpSeasonNote'></p>" +
      "<div class='bp-palette' id='bpPalette' role='group' aria-label='Crops'></div>" +
      "<p class='bp-selected' id='bpSelected' aria-live='polite'></p>" +
    "</div>" +
    "<div class='bp-grid-scroll' id='bpGridScroll'><div class='bp-grid' id='bpGrid' role='grid'></div></div>" +
    "<p class='bp-season-note bp-grid-legend' id='bpGridLegend'>Counts in each square show plants per 1×1 ft square (“1 per 2 sq ft” = 1 plant needs 2 squares; “1 per 4 sq ft” = 1 plant needs 4 squares).</p>" +
    "<div class='bp-tools'>" +
      "<button type='button' class='bp-btn' id='bpErase' aria-pressed='false'>⌫ Erase</button>" +
      "<button type='button' class='bp-btn' id='bpUndo'>↶ Undo</button>" +
      "<button type='button' class='bp-btn danger' id='bpClear'>Clear bed</button>" +
      "<button type='button' class='bp-btn primary' id='bpPrint'>🖨 Print / Save PDF</button>" +
    "</div>" +
    "<h3>Planting summary</h3>" +
    "<div class='table-wrap bp-summary-wrap'><table class='bp-summary'><thead><tr><th>Crop</th><th class='num'>Squares used</th><th class='num'>Plants per sq ft</th><th class='num'>Plants / seeds needed</th><th>Spacing &amp; planting note</th></tr></thead><tbody id='bpSummaryBody'></tbody></table></div>" +
    "<p class='bp-totals' id='bpTotals'></p>" +
    "<p class='bp-season-note'>Plants-per-sq-ft counts follow square-foot spacing, with onion, tomato, pepper, squash, and cucumber aligned to Texas A&amp;M AgriLife Extension spacing. “1 plant per 2 sq ft” means one plant needs two squares; “1 plant per 4 sq ft” means one plant needs four squares. Spacing varies by variety (bush vs. vining/trellised; bulb onions 9/sq ft vs. bunching 16/sq ft).</p>" +
    "<div class='bp-paywall' id='bpPaywall'></div>";
  var soil = $("soilSec");
  if (soil && soil.parentNode) soil.parentNode.insertBefore(sec, soil.nextSibling);
  else document.querySelector(".wrap").appendChild(sec);

  var nav = document.querySelector("nav.jump");
  if (nav) {
    var a = document.createElement("a");
    a.href = "#bedPlannerSec";
    a.className = "bp-jump";
    a.textContent = "Bed Planner";
    var after = nav.querySelector("a[href='#monthSec']");
    if (after && after.nextSibling) nav.insertBefore(a, after.nextSibling); else nav.appendChild(a);
  }
}

function wire() {
  $("bpPalette").addEventListener("click", function (ev) {
    var b = ev.target.closest(".bp-crop");
    if (!b) return;
    var id = b.getAttribute("data-crop");
    selected = selected === id ? null : id;
    renderPalette();
  });
  $("bpGrid").addEventListener("click", function (ev) {
    var b = ev.target.closest(".bp-cell");
    if (!b || b.disabled) return;
    tapCell(+b.getAttribute("data-i"));
  });
  $("bpErase").addEventListener("click", function () { selected = selected === "erase" ? null : "erase"; renderPalette(); });
  $("bpUndo").addEventListener("click", function () {
    var u = undoStack.pop();
    if (!u) return;
    state.beds.forEach(function (b) { if (b.id === u.bedId) { b.cells = u.cells.slice(); b.w = u.w; b.l = u.l; } });
    save(); renderAll();
  });
  $("bpClear").addEventListener("click", function () {
    var bed = activeBed();
    if (bedLocked(bed)) return;
    if (!bed.cells.some(function (c) { return c; })) return;
    if (!window.confirm("Clear every square in “" + bed.name + "”? You can Undo afterward.")) return;
    pushUndo(bed);
    bed.cells = bed.cells.map(function () { return null; });
    save(); renderGrid(); renderSummary();
  });
  $("bpPresets").addEventListener("click", function (ev) {
    var b = ev.target.closest(".bp-preset");
    if (!b) return;
    resizeBed(+b.getAttribute("data-w"), +b.getAttribute("data-l"));
  });
  function customChange() { resizeBed(clamp($("bpCustomW").value, 2, 8), clamp($("bpCustomL").value, 2, 16)); renderSize(); }
  $("bpCustomW").addEventListener("change", customChange);
  $("bpCustomL").addEventListener("change", customChange);

  $("bpBedSelect").addEventListener("change", function () {
    state.activeId = this.value;
    $("bpRenameRow").hidden = true;
    save(); renderAll();
    if (bedLocked(activeBed())) showLock();
  });
  $("bpAddBed").addEventListener("click", function () {
    if (!isUnlocked()) { showLock(); return; }
    var n = state.beds.length + 1;
    var b = newBed("Bed " + n, 4, 4);
    state.beds.push(b);
    state.activeId = b.id;
    save(); renderAll();
    $("bpRenameRow").hidden = false;
    $("bpNameInput").value = b.name;
    $("bpNameInput").focus();
    $("bpNameInput").select();
  });
  $("bpRenameBed").addEventListener("click", function () {
    var row = $("bpRenameRow");
    row.hidden = !row.hidden;
    if (!row.hidden) { $("bpNameInput").value = activeBed().name; $("bpNameInput").focus(); }
  });
  function saveName() {
    var v = $("bpNameInput").value.trim().slice(0, 40);
    if (v) activeBed().name = v;
    $("bpRenameRow").hidden = true;
    save(); renderAll();
  }
  $("bpNameSave").addEventListener("click", saveName);
  $("bpNameInput").addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); saveName(); } });
  $("bpDeleteBed").addEventListener("click", function () {
    if (state.beds.length < 2) return;
    var bed = activeBed();
    if (!window.confirm("Delete “" + bed.name + "”? This can’t be undone.")) return;
    state.beds = state.beds.filter(function (b) { return b.id !== bed.id; });
    state.activeId = state.beds[0].id;
    save(); renderAll();
  });

  $("bpSearch").addEventListener("input", function () { filterText = this.value; renderPalette(); });
  $("bpSeasonOnly").addEventListener("click", function () {
    seasonOnly = !seasonOnly;
    this.classList.toggle("on", seasonOnly);
    this.setAttribute("aria-pressed", seasonOnly ? "true" : "false");
    renderPalette();
  });
  [["bpKindVeg", "veg"], ["bpKindHerb", "herb"]].forEach(function (pair) {
    $(pair[0]).addEventListener("click", function () {
      kindFilter[pair[1]] = !kindFilter[pair[1]];
      this.classList.toggle("on", kindFilter[pair[1]]);
      this.setAttribute("aria-pressed", kindFilter[pair[1]] ? "true" : "false");
      renderPalette();
    });
  });

  $("bpPrint").addEventListener("click", function () {
    if (!isUnlocked()) { showLock(); return; }
    document.body.classList.add("printing-bed");
    window.print();
    setTimeout(function () { document.body.classList.remove("printing-bed"); }, 800);
  });
  window.addEventListener("afterprint", function () { document.body.classList.remove("printing-bed"); });

  ["region", "month", "lastFrost", "firstFrost"].forEach(function (id) {
    var e = $(id);
    if (e) e.addEventListener("change", function () { renderPalette(); renderSummary(); });
  });
  window.addEventListener("resize", function () { renderGrid(); });

  /* React when the main app unlocks (code form or ?unlock= link, which is checked asynchronously). */
  var lastUnlocked = isUnlocked();
  new MutationObserver(function () {
    var now = isUnlocked();
    if (now !== lastUnlocked) { lastUnlocked = now; if (now) state.activeId = state.activeId; renderAll(); }
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
}

function start() {
  if (!$("bedPlannerSec")) buildSection();
  load();
  wire();
  renderAll();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
else start();

window.TXBedPlanner = { getState: function () { return JSON.parse(JSON.stringify(state)); }, paletteSize: PALETTE.length };
})();

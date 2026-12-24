/* Texas Garden Planting Calendar — 2023 USDA Plant Hardiness Zones + Texas ZIP / county lookup.
   Adds to the top location bar:
     - a Texas ZIP code box and a County picker (2,564 Texas ZIPs, 254 counties)
     - a 2023 USDA zone selector (6b, 7a, 7b, 8a, 8b, 9a, 9b, 10a, plus 10b for South Padre Island)
   Looking up a ZIP or county sets the matching AgriLife region (from the EHT-056 region map),
   the exact 2023 USDA zone, and local median frost dates (NOAA 1991–2020). Picking a region by
   hand never forces a USDA zone. Everything is stored in localStorage and works offline.
   Data: usda-zones-data.js. Styles: usda-zones.css. */
(function () {
  "use strict";
  var D = window.TXUsdaData;
  if (!D) return;

  var STORE_KEY = "txUsdaLocation";
  var ZONES = D.zones;
  var REGIONS = D.regions;
  var TEMPS = {
    "6b": "−5°F to 0°F", "7a": "0°F to 5°F", "7b": "5°F to 10°F", "8a": "10°F to 15°F",
    "8b": "15°F to 20°F", "9a": "20°F to 25°F", "9b": "25°F to 30°F", "10a": "30°F to 35°F", "10b": "35°F to 40°F"
  };
  /* Older USDA zones that AgriLife's EHT-056 Table 3 pairs with each gardening region. */
  var REGION_OLD_ZONE = { I: "6", II: "7", III: "8", IV: "9a", V: "9b" };
  var REGION_OLD_RANGE = { I: [0, 0], II: [1, 2], III: [3, 4], IV: [5, 5], V: [6, 6] };
  var HARDINESS = {
    "6b": "Coldest part of Texas. Tender perennials and citrus do not survive winters outdoors; figs and pomegranates need heavy protection or container culture.",
    "7a": "Cold winters. Citrus is not hardy outdoors; figs, pomegranates and rosemary usually need protection or die back to the ground.",
    "7b": "Cold winters. Citrus is not hardy outdoors; figs often die back but can regrow from the roots if protected.",
    "8a": "Figs and pomegranates usually survive, sometimes with winter dieback. Citrus needs serious freeze protection.",
    "8b": "Figs and pomegranates are generally reliable. Citrus (Meyer lemon, satsuma) survives only with freeze protection in hard winters.",
    "9a": "Figs, pomegranates and loquats do well. Cold-hardy citrus such as satsumas, kumquats and Meyer lemon can be grown in the ground with protection during hard freezes.",
    "9b": "Mild winters. Citrus is more reliable, though a hard freeze can still damage it; protect young trees.",
    "10a": "Very mild winters with only occasional light freezes. Citrus and other subtropicals are generally reliable.",
    "10b": "Warmest spot in Texas (South Padre Island). Freezes are rare; subtropical fruit is reliable."
  };
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  /* ---------- data indexes ---------- */
  var zips = {};
  D.zips.split("\n").forEach(function (line) {
    if (!line) return;
    var p = line.split("|");
    zips[p[0]] = { zip: p[0], zone: ZONES[+p[1]], county: D.counties[+p[2]], place: D.places[+p[3]], last: p[4], first: p[5] };
  });
  var counties = {};
  var countyByLower = {};
  D.countyRows.split("\n").forEach(function (line) {
    if (!line) return;
    var p = line.split("|");
    var c = { name: p[0], region: REGIONS[+p[1]], zone: ZONES[+p[2]], zones: p[3].split("").map(function (i) { return ZONES[+i]; }), last: p[4], first: p[5] };
    counties[p[0]] = c;
    countyByLower[p[0].toLowerCase()] = c;
  });

  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function zoneIndex(z) { return ZONES.indexOf(z); }
  function fmtMD(mmdd) {
    if (!mmdd || mmdd.length !== 4) return "—";
    return MONTHS[parseInt(mmdd.slice(0, 2), 10) - 1] + " " + parseInt(mmdd.slice(2), 10);
  }
  function isoDate(mmdd) {
    var m = parseInt(mmdd.slice(0, 2), 10);
    var y = new Date().getFullYear();
    if (m === 1 && new Date().getMonth() >= 6) y += 1; // January first-frost belongs to next winter
    return y + "-" + mmdd.slice(0, 2) + "-" + mmdd.slice(2);
  }
  function dateToMD(v) {
    if (!v) return "";
    var p = v.split("-");
    if (p.length !== 3) return "";
    return MONTHS[parseInt(p[1], 10) - 1] + " " + parseInt(p[2], 10);
  }
  /* January first-fall frost is the next winter, after last spring frost of the same year. */
  function firstFallMD(v) {
    var s = dateToMD(v);
    if (!s) return s;
    var p = String(v).split("-");
    if (p.length === 3 && parseInt(p[1], 10) === 1) return s + " (following Jan)";
    return s;
  }
  function fire(elm) {
    if (!elm) return;
    var ev;
    try { ev = new Event("change", { bubbles: true }); } catch (e) { ev = document.createEvent("Event"); ev.initEvent("change", true, false); }
    elm.dispatchEvent(ev);
  }

  /* state: { zip, county, zone, source: "zip"|"county"|"zone"|"", place, autoLast, autoFirst, frostEdited } */
  var state = { zip: "", county: "", zone: "", source: "", place: "", autoLast: "", autoFirst: "", frostEdited: false };

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      localStorage.setItem("txFrostLast", el("lastFrost").value || "");
      localStorage.setItem("txFrostFirst", el("firstFrost").value || "");
    } catch (e) {}
  }
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && typeof s === "object") {
          state.zip = s.zip || ""; state.county = counties[s.county] ? s.county : "";
          state.zone = zoneIndex(s.zone) >= 0 ? s.zone : ""; state.source = s.source || "";
          state.place = s.place || ""; state.autoLast = s.autoLast || ""; state.autoFirst = s.autoFirst || "";
          state.frostEdited = !!s.frostEdited;
        }
      }
      return { last: localStorage.getItem("txFrostLast"), first: localStorage.getItem("txFrostFirst") };
    } catch (e) { return { last: null, first: null }; }
  }

  /* ---------- lookups ---------- */
  function lookupZip(input) {
    var z = String(input || "").trim().replace(/[^0-9]/g, "").slice(0, 5);
    if (z.length !== 5) return { error: "Enter a 5-digit Texas ZIP code, like 78932." };
    var key = z, alias = false;
    if (!zips[key] && D.pobox[key]) { key = D.pobox[key]; alias = true; }
    var row = zips[key];
    if (!row) {
      var county = countyByLower[String(input).toLowerCase().replace(/\s+county$/, "").trim()];
      if (county) return { county: county };
      return { error: z + " is not a Texas ZIP code in the 2023 USDA zone data. Try your county from the list instead." };
    }
    return { zip: z, row: row, alias: alias };
  }
  function lookupCounty(name) {
    if (!name) return null;
    var n = String(name).toLowerCase().replace(/\s+county$/, "").trim();
    return countyByLower[n] || null;
  }

  function setRegion(regionId) {
    var sel = el("region");
    if (sel && regionId && sel.value !== regionId) {
      sel.value = regionId;
      fire(sel); // app.js saves txPlantRegion and re-renders; bed planner refreshes too
    }
  }
  function setFrost(last, first, force) {
    var lf = el("lastFrost"), ff = el("firstFrost");
    if (!lf || !ff) return;
    if (state.frostEdited && !force) return;
    lf.value = last ? isoDate(last) : "";
    ff.value = first ? isoDate(first) : "";
    state.autoLast = lf.value; state.autoFirst = ff.value;
    state.frostEdited = false;
    fire(lf); fire(ff);
  }

  function applyZip(input) {
    var res = lookupZip(input);
    if (res.error) { showStatus(res.error, true); return false; }
    if (res.county) return applyCounty(res.county.name);
    var row = res.row, c = counties[row.county];
    state.zip = res.zip; state.county = row.county; state.zone = row.zone; state.place = row.place; state.source = "zip";
    setRegion(c ? c.region : "");
    setFrost(row.last, row.first, false);
    syncControls();
    save();
    renderAll();
    showStatus(res.zip + " · " + row.place + ", " + row.county + " County → 2023 USDA Zone " + row.zone + " · AgriLife Region " + (c ? c.region : "—") +
      (res.alias ? " (PO-box ZIP; matched to nearby " + row.zip + ")" : ""));
    return true;
  }
  function applyCounty(name) {
    var c = lookupCounty(name);
    if (!c) { showStatus("Pick a Texas county from the list.", true); return false; }
    state.zip = ""; state.county = c.name; state.zone = c.zone; state.place = ""; state.source = "county";
    setRegion(c.region);
    setFrost(c.last, c.first, false);
    syncControls();
    save();
    renderAll();
    showStatus(c.name + " County → 2023 USDA Zone " + c.zone + (c.zones.length > 1 ? " (county spans " + c.zones.join(", ") + "; enter your ZIP for the exact zone)" : "") + " · AgriLife Region " + c.region);
    return true;
  }
  function applyZone(zone) {
    if (zoneIndex(zone) < 0) {
      state.zone = ""; state.source = state.zip || state.county ? state.source : "";
      syncControls(); save(); renderAll();
      showStatus("USDA zone cleared. The broad AgriLife region is still used for planting dates.");
      return;
    }
    state.zone = zone;
    var region = el("region") ? el("region").value : "III";
    var def = D.zoneDefaults[zone] || {};
    var note = "";
    if (state.source === "zip" || state.source === "county") {
      // Keep the user's location, just change the zone (and use that zone's typical frost dates only if no location frost).
      note = "Zone set to " + zone + " for " + (state.zip ? state.zip + " · " : "") + (state.county ? state.county + " County" : "") + ".";
    } else {
      state.source = "zone";
      var regs = def.regions || {};
      if (!regs[region]) {
        var best = null;
        Object.keys(regs).forEach(function (r) { if (best === null || regs[r] > regs[best]) best = r; });
        if (best) { setRegion(best); note = "Zone " + zone + " is mostly in AgriLife Region " + best + ", so the region was set to " + best + ". "; }
      }
      setFrost(def.last, def.first, false);
      note += "Zone " + zone + " selected. Enter your ZIP or county for local frost dates.";
    }
    syncControls(); save(); renderAll();
    showStatus(note);
  }
  function clearLocation() {
    state = { zip: "", county: "", zone: "", source: "", place: "", autoLast: "", autoFirst: "", frostEdited: false };
    var lf = el("lastFrost"), ff = el("firstFrost");
    if (lf && ff && (lf.value || ff.value)) { lf.value = ""; ff.value = ""; fire(lf); fire(ff); }
    syncControls(); save(); renderAll();
    showStatus("Location cleared.");
  }

  /* ---------- UI ---------- */
  function buildUI() {
    var bar = el("controls");
    if (!bar || el("usdaZip")) return;
    var box = document.createElement("div");
    box.className = "usda-controls";
    box.id = "usdaControls";
    box.innerHTML =
      '<div class="usda-field usda-zip">' +
        '<label for="usdaZip">Texas ZIP code</label>' +
        '<div class="usda-zip-row"><input type="text" id="usdaZip" inputmode="numeric" pattern="[0-9]*" maxlength="10" placeholder="e.g. 78932" autocomplete="postal-code" enterkeyhint="search">' +
        '<button type="button" id="usdaZipBtn" class="usda-btn">Look up</button></div>' +
      '</div>' +
      '<div class="usda-field">' +
        '<label for="usdaCounty">County</label>' +
        '<select id="usdaCounty"><option value="">Pick a county…</option></select>' +
      '</div>' +
      '<div class="usda-field">' +
        '<label for="usdaZone">2023 USDA zone</label>' +
        '<select id="usdaZone"><option value="">Any / not set</option></select>' +
      '</div>';
    bar.appendChild(box);
    var status = document.createElement("p");
    status.className = "usda-status";
    status.id = "usdaStatus";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    bar.appendChild(status);

    var cs = el("usdaCounty");
    D.counties.forEach(function (name) {
      var o = document.createElement("option");
      o.value = name; o.textContent = name + " County";
      cs.appendChild(o);
    });
    var zs = el("usdaZone");
    ZONES.forEach(function (z) {
      var o = document.createElement("option");
      o.value = z; o.textContent = "Zone " + z;
      zs.appendChild(o);
    });

    var zipInput = el("usdaZip");
    el("usdaZipBtn").addEventListener("click", function () { applyZip(zipInput.value); });
    zipInput.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); applyZip(zipInput.value); } });
    zipInput.addEventListener("change", function () { if (zipInput.value.trim()) applyZip(zipInput.value); });
    cs.addEventListener("change", function () { if (cs.value) applyCounty(cs.value); else clearLocation(); });
    zs.addEventListener("change", function () { applyZone(zs.value); });

    var regionSel = el("region");
    if (regionSel) regionSel.addEventListener("change", function () { renderAll(); });
    ["lastFrost", "firstFrost"].forEach(function (id) {
      var f = el(id);
      if (!f) return;
      f.addEventListener("change", function () {
        var lf = el("lastFrost").value, ff = el("firstFrost").value;
        state.frostEdited = !!state.zone && (lf !== state.autoLast || ff !== state.autoFirst);
        if (!lf && !ff) state.frostEdited = false;
        save();
        renderAll();
      });
    });

    var frost = document.querySelector("section.frost");
    if (frost && !el("usdaZonePanel")) {
      var panel = document.createElement("div");
      panel.id = "usdaZonePanel";
      panel.className = "usda-panel";
      frost.appendChild(panel);
    }
  }

  function syncControls() {
    var z = el("usdaZip"), c = el("usdaCounty"), s = el("usdaZone");
    if (z) z.value = state.zip || "";
    if (c) c.value = state.county || "";
    if (s) s.value = state.zone || "";
  }
  function showStatus(msg, isError) {
    var s = el("usdaStatus");
    if (!s) return;
    s.textContent = msg || "";
    s.classList.toggle("error", !!isError);
  }

  function zoneLabel(z) { return "Zone " + z + " · " + TEMPS[z] + " (2023 USDA)"; }

  function renderGrid() {
    var grid = el("frostGrid");
    if (!grid || !state.zone) return;
    var regionId = el("region") ? el("region").value : "III";
    var z = state.zone;
    var items = grid.querySelectorAll(".frost-item");
    if (items.length >= 2) {
      items[0].querySelector(".k").textContent = "2023 USDA hardiness zone";
      items[0].querySelector(".v").textContent = "Zone " + z;
      items[0].classList.add("usda-highlight");
      items[1].querySelector(".k").textContent = "Coldest night of a typical year (2023 USDA Zone " + z + ")";
      items[1].querySelector(".v").textContent = TEMPS[z];
    }
    if (items.length >= 5) {
      items[3].querySelector(".k").textContent = "Region " + regionId + " last spring frost (AgriLife statewide map)";
      items[4].querySelector(".k").textContent = "Region " + regionId + " first fall frost (AgriLife statewide map)";
    }
    var loc = state.zip ? (state.zip + " · " + state.place + ", " + state.county + " County") : (state.county ? state.county + " County" : "Zone " + z + " statewide median");
    var last = state.source === "zip" && zips[state.zip] ? zips[state.zip].last : null;
    var extra = grid.querySelector(".usda-frost-cells");
    if (!extra) {
      extra = document.createElement("div");
      extra.className = "usda-frost-cells";
      extra.style.display = "contents";
      grid.appendChild(extra);
    }
    var lf = el("lastFrost").value, ff = el("firstFrost").value;
    extra.innerHTML =
      '<div class="frost-item usda-highlight"><div class="k">Your location</div><div class="v">' + esc(loc) + "</div></div>" +
      '<div class="frost-item"><div class="k">Local last spring frost (NOAA 1991–2020 median, 32°F)</div><div class="v">' + esc(lf ? dateToMD(lf) : "—") + (state.frostEdited ? " (your date)" : "") + "</div></div>" +
      '<div class="frost-item"><div class="k">Local first fall frost (NOAA 1991–2020 median, 32°F)</div><div class="v">' + esc(ff ? firstFallMD(ff) : "—") + (state.frostEdited ? " (your date)" : "") + "</div></div>";
    void last; void regionId;
  }

  function compareText() {
    var regionId = el("region") ? el("region").value : "III";
    var z = state.zone;
    var old = REGION_OLD_ZONE[regionId];
    var zi = zoneIndex(z);
    var oldRange = REGION_OLD_RANGE[regionId] || [0, 8];
    var txt = "AgriLife’s Region " + regionId + " was paired with the older USDA Zone " + old + " in EHT-056 Table 3. ";
    if (zi > oldRange[1]) txt += "Your 2023 USDA Zone " + z + " is warmer than that, so winters here are milder than the broad region label suggests: spring planting can start a little earlier and tender plants face less winter cold. ";
    else if (zi < oldRange[0]) txt += "Your 2023 USDA Zone " + z + " is colder than that, so expect later spring frosts and earlier fall frosts than the broad region label suggests. ";
    else txt += "Your 2023 USDA Zone " + z + " matches that older pairing. ";
    var lf = el("lastFrost").value, ff = el("firstFrost").value;
    if (lf || ff) {
      txt += "Planting windows for frost-relative crops (such as okra and Chinese cabbage) are timed from your local frost dates" +
        (lf ? ": last spring frost " + dateToMD(lf) : "") + (lf && ff ? ", " : "") + (ff ? "first fall frost " + firstFallMD(ff) : "") + ". ";
    }
    return txt;
  }

  function renderPanel() {
    var panel = el("usdaZonePanel");
    if (!panel) return;
    var regionId = el("region") ? el("region").value : "III";
    var pairing = '<p class="usda-pairing"><strong>AgriLife regions and 2023 USDA zones.</strong> AgriLife’s five gardening regions (EHT-056) are broad, and the Region III / IV line runs through Central Texas. ' +
      'The 2023 USDA Plant Hardiness Zone Map is finer: Texas runs from Zone 6b in the far northern Panhandle to 10a in the Rio Grande Valley (10b on South Padre Island). ' +
      'Typical pairings: Region I ≈ 6b–7b, Region II ≈ 7b–8b, Region III ≈ 8a–9b, Region IV ≈ 9a–10a, Region V ≈ 9b–10a. ' +
      'Picking a region never locks your USDA zone — choose any zone, ZIP or county that fits your place.</p>';
    if (!state.zone) {
      panel.innerHTML = '<p class="usda-empty">Want a closer match than Region ' + esc(regionId) + '? Enter your Texas ZIP code or pick your county above to set your 2023 USDA zone and local frost dates.</p>' + pairing;
      return;
    }
    var c = state.county ? counties[state.county] : null;
    var html = '<div class="usda-badge">' + esc(zoneLabel(state.zone)) + "</div>";
    html += "<p>" + esc(compareText()) + "</p>";
    html += '<p class="usda-hardy"><strong>Cold-hardiness for perennials and fruit:</strong> ' + esc(HARDINESS[state.zone] || "") + "</p>";
    if (c && c.zones.length > 1) html += '<p class="hint">' + esc(c.name) + " County includes 2023 USDA zones " + esc(c.zones.join(", ")) + ".</p>";
    if (state.frostEdited) html += '<p class="hint">You changed the frost dates. <button type="button" class="usda-link" id="usdaResetFrost">Restore the local average dates</button></p>';
    html += '<p class="hint"><button type="button" class="usda-link" id="usdaClear">Clear ZIP / county / zone</button> · Frost dates are NOAA 1991–2020 medians (50% probability) for 32°F and can be edited above.</p>';
    html += pairing;
    panel.innerHTML = html;
    var rb = el("usdaResetFrost");
    if (rb) rb.addEventListener("click", function () {
      var last = "", first = "";
      if (state.source === "zip" && zips[state.zip]) { last = zips[state.zip].last; first = zips[state.zip].first; }
      else if (state.source === "county" && counties[state.county]) { last = counties[state.county].last; first = counties[state.county].first; }
      else if (D.zoneDefaults[state.zone]) { last = D.zoneDefaults[state.zone].last; first = D.zoneDefaults[state.zone].first; }
      state.frostEdited = false;
      setFrost(last, first, true);
      save(); renderAll();
    });
    var cb = el("usdaClear");
    if (cb) cb.addEventListener("click", clearLocation);
  }

  function renderAll() {
    renderGrid();
    renderPanel();
  }

  function init() {
    buildUI();
    var savedFrost = load();
    if (state.zone || state.zip || state.county) {
      var lf = el("lastFrost"), ff = el("firstFrost");
      if (savedFrost.last !== null || savedFrost.first !== null) {
        lf.value = savedFrost.last || "";
        ff.value = savedFrost.first || "";
        fire(lf); fire(ff);
      }
      syncControls();
      if (state.zip) showStatus(state.zip + " · " + state.place + ", " + state.county + " County → 2023 USDA Zone " + state.zone);
      else if (state.county) showStatus(state.county + " County → 2023 USDA Zone " + state.zone);
    }
    renderAll();
  }

  window.TXUsdaZones = {
    lookupZip: lookupZip,
    lookupCounty: lookupCounty,
    applyZip: applyZip,
    applyCounty: applyCounty,
    applyZone: applyZone,
    afterRender: renderGrid,
    getState: function () { return JSON.parse(JSON.stringify(state)); }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

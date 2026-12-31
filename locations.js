document.addEventListener("DOMContentLoaded", async () => {
  const citSel = document.getElementById("citizenshipSelect");
  const origCountry = document.getElementById("originCountrySelect");
  const origCity = document.getElementById("originCitySelect");
  const destCountry = document.getElementById("destCountrySelect");
  const destCity = document.getElementById("destCitySelect");
  if (!citSel || !origCountry || !destCountry) return;

  const ALIASES = {
    "hrvatska": "Croatia",
    "amerika": "United States",
    "sad": "United States",
    "usa": "United States",
    "us": "United States",
    "united states of america": "United States",
    "njemacka": "Germany",
    "njemačka": "Germany",
    "deutschland": "Germany",
    "italija": "Italy",
    "italia": "Italy",
    "spanjolska": "Spain",
    "španjolska": "Spain",
    "espana": "Spain",
    "francuska": "France",
    "uk": "United Kingdom",
    "velika britanija": "United Kingdom",
    "engleska": "United Kingdom",
    "england": "United Kingdom",
    "srbija": "Serbia",
    "bosna": "Bosnia and Herzegovina",
    "bosna i hercegovina": "Bosnia and Herzegovina",
    "bih": "Bosnia and Herzegovina",
    "crna gora": "Montenegro",
    "slovenija": "Slovenia",
    "austrija": "Austria",
    "svicarska": "Switzerland",
    "švicarska": "Switzerland",
    "nizozemska": "Netherlands",
    "holandija": "Netherlands",
    "holland": "Netherlands",
    "norveska": "Norway",
    "norveška": "Norway",
    "svedska": "Sweden",
    "švedska": "Sweden",
    "grcka": "Greece",
    "grčka": "Greece",
    "turska": "Turkey",
    "uae": "United Arab Emirates",
    "emirati": "United Arab Emirates",
    "dubai": "United Arab Emirates",
    "filipini": "Philippines",
    "indija": "India",
    "kina": "China",
    "japan": "Japan",
    "australija": "Australia",
    "kanada": "Canada",
    "brazil": "Brazil",
    "meksiko": "Mexico",
    "egipat": "Egypt",
    "tajland": "Thailand"
  };

  const resolveCountry = (val) => {
    const clean = (val || "").trim().toLowerCase();
    return ALIASES[clean] || (val || "").trim();
  };

  let worldData = [];
  try {
    const res = await fetch("https://" + "countriesnow.space/api/v0.1/countries");
    const json = await res.json();
    if (json && Array.isArray(json.data)) {
      worldData = json.data.sort((a, b) => a.country.localeCompare(b.country));
    }
  } catch (e) {}

  const fallbackCountries = [
    "Argentina", "Australia", "Austria", "Belgium", "Bosnia and Herzegovina", "Brazil", "Bulgaria",
    "Canada", "Chile", "China", "Colombia", "Croatia", "Cyprus", "Czech Republic", "Denmark",
    "Egypt", "Estonia", "Finland", "France", "Germany", "Greece", "Hungary", "Iceland", "India",
    "Indonesia", "Ireland", "Israel", "Italy", "Japan", "Latvia", "Lithuania", "Luxembourg",
    "Malaysia", "Malta", "Mexico", "Montenegro", "Morocco", "Netherlands", "New Zealand", "Norway",
    "Panama", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Saudi Arabia",
    "Serbia", "Singapore", "Slovakia", "Slovenia", "South Africa", "South Korea", "Spain",
    "Sweden", "Switzerland", "Thailand", "Turkey", "Ukraine", "United Arab Emirates",
    "United Kingdom", "United States", "Vietnam"
  ];

  const countries = worldData.length ? worldData.map((d) => d.country) : fallbackCountries;

  function setupComboBox(inputEl, getItems, onSelect, isCountry) {
    inputEl.removeAttribute("list");
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;";
    inputEl.parentNode.insertBefore(wrap, inputEl);
    wrap.appendChild(inputEl);

    const arrow = document.createElement("span");
    arrow.textContent = "▼";
    arrow.style.cssText = "position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:11px;color:#64748b;pointer-events:none;";
    wrap.appendChild(arrow);

    const menu = document.createElement("div");
    menu.style.cssText = "display:none;position:absolute;left:0;right:0;top:100%;max-height:220px;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#ffffff;border:1px solid #cbd5e1;border-top:none;border-radius:0 0 10px 10px;box-shadow:0 10px 25px rgba(15,23,42,0.15);z-index:9999;";
    wrap.appendChild(menu);

    let isScrollingMenu = false;
    let startY = 0;

    menu.addEventListener("touchstart", (e) => {
      isScrollingMenu = false;
      if (e.touches && e.touches[0]) startY = e.touches[0].clientY;
    }, { passive: true });

    menu.addEventListener("touchmove", (e) => {
      if (e.touches && e.touches[0] && Math.abs(e.touches[0].clientY - startY) > 6) {
        isScrollingMenu = true;
      }
    }, { passive: true });

    const renderList = (filterText) => {
      const raw = (filterText || "").trim().toLowerCase();
      const aliased = isCountry && ALIASES[raw] ? ALIASES[raw].toLowerCase() : raw;
      const all = getItems() || [];

      const starts = aliased ? all.filter((item) => item.toLowerCase().startsWith(aliased) || (raw && item.toLowerCase().startsWith(raw))) : all;
      const contains = aliased ? all.filter((item) => !starts.includes(item) && (item.toLowerCase().includes(aliased) || (raw && item.toLowerCase().includes(raw)))) : [];
      const matches = [...starts, ...contains].slice(0, 120);

      if (!matches.length) {
        menu.style.display = "none";
        return;
      }

      menu.innerHTML = "";
      matches.forEach((item) => {
        const row = document.createElement("div");
        row.textContent = item;
        row.style.cssText = "padding:12px 14px;cursor:pointer;border-bottom:1px solid #f1f5f9;font-size:0.95rem;color:#0f172a;background:#fff;user-select:none;";
        
        const pickItem = (e) => {
          if (isScrollingMenu) return;
          e.preventDefault();
          inputEl.value = item;
          menu.style.display = "none";
          if (onSelect) onSelect(item);
        };

        row.addEventListener("touchend", pickItem);
        row.addEventListener("mousedown", pickItem);
        menu.appendChild(row);
      });
      menu.style.display = "block";
    };

    inputEl.addEventListener("focus", () => renderList(inputEl.value));
    inputEl.addEventListener("click", () => renderList(inputEl.value));
    inputEl.addEventListener("input", () => {
      renderList(inputEl.value);
      if (onSelect) onSelect(inputEl.value);
    });

    document.addEventListener("click", (e) => {
      if (!wrap.contains(e.target)) {
        menu.style.display = "none";
      }
    });
  }

  const getCitiesFor = (countryName) => {
    const resolved = resolveCountry(countryName).toLowerCase();
    const found = worldData.find((d) => d.country.toLowerCase() === resolved);
    if (found && Array.isArray(found.cities) && found.cities.length) {
      return [...found.cities].sort((a, b) => a.localeCompare(b));
    }
    return [];
  };

  setupComboBox(citSel, () => countries, null, true);
  setupComboBox(origCountry, () => countries, () => { if (origCity) origCity.value = ""; }, true);
  setupComboBox(origCity, () => getCitiesFor(origCountry.value), null, false);
  setupComboBox(destCountry, () => countries, () => { if (destCity) destCity.value = ""; }, true);
  setupComboBox(destCity, () => getCitiesFor(destCountry.value), null, false);

  const form = document.getElementById("entryForm");
  if (form) {
    form.addEventListener("submit", () => {
      let hOrig = document.getElementById("originInput");
      if (!hOrig) {
        hOrig = document.createElement("input");
        hOrig.type = "hidden";
        hOrig.id = "originInput";
        form.appendChild(hOrig);
      }
      let hDest = document.getElementById("destInput");
      if (!hDest) {
        hDest = document.createElement("input");
        hDest.type = "hidden";
        hDest.id = "destInput";
        form.appendChild(hDest);
      }
      const cName = resolveCountry(citSel.value);
      const oName = resolveCountry(origCountry.value);
      const dName = resolveCountry(destCountry.value);
      hOrig.value = "Citizenship: " + cName + " | From: " + oName + (origCity && origCity.value ? " (" + origCity.value + ")" : "");
      hDest.value = dName + (destCity && destCity.value ? " (" + destCity.value + ")" : "");
    }, true);
  }
});

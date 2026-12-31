document.addEventListener("DOMContentLoaded", async () => {
  const citSel = document.getElementById("citizenshipSelect");
  const origCountry = document.getElementById("originCountrySelect");
  const origCity = document.getElementById("originCitySelect");
  const destCountry = document.getElementById("destCountrySelect");
  const destCity = document.getElementById("destCitySelect");
  if (!citSel || !origCountry || !destCountry) return;

  let worldData = [];
  try {
    const res = await fetch("https://" + "countriesnow.space/api/v0.1/countries");
    const json = await res.json();
    if (json && Array.isArray(json.data)) {
      worldData = json.data.sort((a, b) => a.country.localeCompare(b.country));
    }
  } catch (e) {}

  const countries = worldData.length
    ? worldData.map((d) => d.country)
    : ["Croatia", "Germany", "United States", "United Kingdom", "Singapore", "United Arab Emirates", "Philippines", "India", "Italy", "Spain", "France", "Netherlands", "Norway", "Brazil", "Australia", "Japan"];

  function setupComboBox(inputEl, getItems, onSelect) {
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
    menu.style.cssText = "display:none;position:absolute;left:0;right:0;top:100%;max-height:210px;overflow-y:auto;background:#ffffff;border:1px solid #cbd5e1;border-top:none;border-radius:0 0 10px 10px;box-shadow:0 10px 25px rgba(15,23,42,0.15);z-index:9999;";
    wrap.appendChild(menu);

    const renderList = (filterText) => {
      const q = (filterText || "").trim().toLowerCase();
      const all = getItems() || [];
      const starts = q ? all.filter((item) => item.toLowerCase().startsWith(q)) : all;
      const contains = q ? all.filter((item) => !item.toLowerCase().startsWith(q) && item.toLowerCase().includes(q)) : [];
      const matches = [...starts, ...contains].slice(0, 80);

      if (!matches.length) {
        menu.style.display = "none";
        return;
      }

      menu.innerHTML = "";
      matches.forEach((item) => {
        const row = document.createElement("div");
        row.textContent = item;
        row.style.cssText = "padding:10px 14px;cursor:pointer;border-bottom:1px solid #f1f5f9;font-size:0.95rem;color:#0f172a;background:#fff;";
        row.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          inputEl.value = item;
          menu.style.display = "none";
          if (onSelect) onSelect(item);
        });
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
    inputEl.addEventListener("blur", () => {
      setTimeout(() => { menu.style.display = "none"; }, 150);
    });
  }

  const getCitiesFor = (countryName) => {
    const typed = (countryName || "").trim().toLowerCase();
    const found = worldData.find((d) => d.country.toLowerCase() === typed);
    if (found && Array.isArray(found.cities) && found.cities.length) {
      return [...found.cities].sort((a, b) => a.localeCompare(b));
    }
    return [];
  };

  setupComboBox(citSel, () => countries);
  setupComboBox(origCountry, () => countries, () => { if (origCity) origCity.value = ""; });
  setupComboBox(origCity, () => getCitiesFor(origCountry.value));
  setupComboBox(destCountry, () => countries, () => { if (destCity) destCity.value = ""; });
  setupComboBox(destCity, () => getCitiesFor(destCountry.value));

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
      hOrig.value = "Citizenship: " + citSel.value + " | From: " + origCountry.value + (origCity && origCity.value ? " (" + origCity.value + ")" : "");
      hDest.value = destCountry.value + (destCity && destCity.value ? " (" + destCity.value + ")" : "");
    }, true);
  }
});

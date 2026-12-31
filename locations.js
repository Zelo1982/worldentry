document.addEventListener("DOMContentLoaded", async () => {
  const citSel = document.getElementById("citizenshipSelect");
  const origCountry = document.getElementById("originCountrySelect");
  const origCity = document.getElementById("originCitySelect");
  const destCountry = document.getElementById("destCountrySelect");
  const destCity = document.getElementById("destCitySelect");
  if (!citSel || !origCountry || !destCountry) return;

  const LABELS = {
    "Croatia": "Croatia (Hrvatska)",
    "Serbia": "Serbia (Srbija)",
    "Bosnia and Herzegovina": "Bosnia and Herzegovina (BiH)",
    "Montenegro": "Montenegro (Crna Gora)",
    "Slovenia": "Slovenia (Slovenija)",
    "North Macedonia": "North Macedonia (Sjeverna Makedonija)",
    "Germany": "Germany (Njemačka)",
    "Austria": "Austria (Austrija)",
    "Switzerland": "Switzerland (Švicarska)",
    "Italy": "Italy (Italija)",
    "United States": "United States (America / SAD)",
    "United Kingdom": "United Kingdom (UK / Engleska)",
    "Spain": "Spain (Španjolska)",
    "France": "France (Francuska)",
    "Netherlands": "Netherlands (Nizozemska)",
    "Norway": "Norway (Norveška)",
    "Sweden": "Sweden (Švedska)",
    "Greece": "Greece (Grčka)",
    "Turkey": "Turkey (Turska)",
    "United Arab Emirates": "United Arab Emirates (UAE / Dubai)",
    "Philippines": "Philippines (Filipini)",
    "India": "India (Indija)",
    "China": "China (Kina)",
    "Australia": "Australia (Australija)",
    "Canada": "Canada (Kanada)",
    "Brazil": "Brazil",
    "Japan": "Japan"
  };

  const LOCAL_CITIES = {
    "serbia": ["Beograd (Belgrade)", "Niš", "Novi Sad", "Kragujevac", "Subotica", "Čačak", "Kraljevo", "Zrenjanin", "Pančevo", "Leskovac", "Užice", "Vranje", "Kruševac", "Šabac", "Valjevo", "Novi Pazar", "Pirot", "Smederevo"],
    "croatia": ["Zagreb", "Split", "Rijeka", "Osijek", "Zadar", "Pula", "Slavonski Brod", "Karlovac", "Varaždin", "Šibenik", "Dubrovnik", "Sisak", "Velika Gorica", "Vinkovci", "Vukovar", "Bjelovar", "Koprivnica"],
    "bosnia and herzegovina": ["Sarajevo", "Banja Luka", "Tuzla", "Zenica", "Mostar", "Bijeljina", "Brčko", "Bihać", "Prijedor", "Doboj", "Trebinje", "Travnik"],
    "montenegro": ["Podgorica", "Nikšić", "Herceg Novi", "Bar", "Budva", "Kotor", "Tivat", "Ulcinj", "Cetinje", "Pljevlja", "Bijelo Polje"],
    "slovenia": ["Ljubljana", "Maribor", "Celje", "Kranj", "Koper", "Velenje", "Novo Mesto", "Ptuj", "Nova Gorica"],
    "north macedonia": ["Skopje", "Bitola", "Kumanovo", "Prilep", "Tetovo", "Ohrid", "Veles", "Štip"],
    "germany": ["Berlin", "Munich (München)", "Frankfurt", "Hamburg", "Cologne (Köln)", "Stuttgart", "Düsseldorf", "Dortmund", "Essen", "Leipzig", "Bremen", "Nuremberg (Nürnberg)", "Hannover"],
    "austria": ["Vienna (Wien)", "Graz", "Linz", "Salzburg", "Innsbruck", "Klagenfurt", "Villach"],
    "switzerland": ["Zurich", "Geneva", "Basel", "Lausanne", "Bern", "Lucerne", "Lugano"],
    "italy": ["Rome", "Milan", "Naples", "Turin", "Venice", "Florence", "Bologna", "Genoa", "Trieste", "Bari", "Verona"],
    "united states": ["New York", "Los Angeles", "Chicago", "Houston", "Miami", "San Francisco", "Seattle", "Boston", "Washington D.C.", "Las Vegas", "Atlanta", "Dallas"],
    "united kingdom": ["London", "Manchester", "Birmingham", "Liverpool", "Glasgow", "Edinburgh", "Bristol", "Southampton"],
    "united arab emirates": ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah"]
  };

  const toEnglish = (val) => (val || "").replace(/\s*\(.*?\)\s*/g, "").trim();

  let worldData = [];
  const baseCountries = Array.from(new Set([...Object.keys(LABELS), "Argentina", "Belgium", "Bulgaria", "Chile", "Colombia", "Cyprus", "Czech Republic", "Denmark", "Egypt", "Estonia", "Finland", "Hungary", "Iceland", "Indonesia", "Ireland", "Israel", "Latvia", "Lithuania", "Luxembourg", "Malaysia", "Malta", "Mexico", "Morocco", "New Zealand", "Panama", "Peru", "Poland", "Portugal", "Qatar", "Romania", "Saudi Arabia", "Singapore", "Slovakia", "South Africa", "South Korea", "Thailand", "Ukraine", "Vietnam"])).sort();

  let displayCountries = baseCountries.map((c) => LABELS[c] || c);

  fetch("https://" + "countriesnow.space/api/v0.1/countries")
    .then((r) => r.json())
    .then((json) => {
      if (json && Array.isArray(json.data)) {
        worldData = json.data.sort((a, b) => a.country.localeCompare(b.country));
        const merged = Array.from(new Set([...baseCountries, ...worldData.map((d) => d.country)])).sort();
        displayCountries = merged.map((c) => LABELS[c] || c);
      }
    })
    .catch(() => {});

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
    menu.style.cssText = "display:none;position:absolute;left:0;right:0;top:100%;max-height:220px;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#ffffff;border:1px solid #cbd5e1;border-top:none;border-radius:0 0 10px 10px;box-shadow:0 10px 25px rgba(15,23,42,0.15);z-index:9999;";
    wrap.appendChild(menu);

    let moved = false;
    let startY = 0;
    menu.addEventListener("touchstart", (e) => { moved = false; startY = e.touches[0].clientY; }, { passive: true });
    menu.addEventListener("touchmove", (e) => { if (Math.abs(e.touches[0].clientY - startY) > 6) moved = true; }, { passive: true });

    const normalize = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    const renderList = (q) => {
      const text = normalize(q).trim();
      const all = getItems() || [];
      const matches = text
        ? all.filter((item) => normalize(item).includes(text)).slice(0, 120)
        : all;

      if (!matches.length) {
        menu.style.display = "none";
        return;
      }

      menu.innerHTML = "";
      matches.forEach((item) => {
        const row = document.createElement("div");
        row.textContent = item;
        row.style.cssText = "padding:12px 14px;cursor:pointer;border-bottom:1px solid #f1f5f9;font-size:0.95rem;color:#0f172a;background:#fff;user-select:none;";
        const choose = (e) => {
          if (moved) return;
          e.preventDefault();
          inputEl.value = item;
          menu.style.display = "none";
          if (onSelect) onSelect(item);
        };
        row.addEventListener("touchend", choose);
        row.addEventListener("mousedown", choose);
        menu.appendChild(row);
      });
      menu.style.display = "block";
    };

    inputEl.addEventListener("focus", () => renderList(inputEl.value));
    inputEl.addEventListener("click", () => renderList(inputEl.value));
    inputEl.addEventListener("input", () => { renderList(inputEl.value); if (onSelect) onSelect(inputEl.value); });
    document.addEventListener("click", (e) => { if (!wrap.contains(e.target)) menu.style.display = "none"; });
  }

  const getCitiesFor = (countryVal) => {
    const eng = toEnglish(countryVal).toLowerCase();
    const local = LOCAL_CITIES[eng] || [];
    const found = worldData.find((d) => d.country.toLowerCase() === eng);
    const apiCities = found && Array.isArray(found.cities) ? found.cities : [];
    return Array.from(new Set([...local, ...apiCities]));
  };

  setupComboBox(citSel, () => displayCountries);
  setupComboBox(origCountry, () => displayCountries, () => { if (origCity) origCity.value = ""; });
  setupComboBox(origCity, () => getCitiesFor(origCountry.value));
  setupComboBox(destCountry, () => displayCountries, () => { if (destCity) destCity.value = ""; });
  setupComboBox(destCity, () => getCitiesFor(destCountry.value));

  const form = document.getElementById("entryForm");
  if (form) {
    form.addEventListener("submit", () => {
      let hOrig = document.getElementById("originInput") || Object.assign(document.createElement("input"), { type: "hidden", id: "originInput" });
      let hDest = document.getElementById("destInput") || Object.assign(document.createElement("input"), { type: "hidden", id: "destInput" });
      if (!hOrig.parentNode) form.appendChild(hOrig);
      if (!hDest.parentNode) form.appendChild(hDest);

      const cName = toEnglish(citSel.value);
      const oName = toEnglish(origCountry.value);
      const dName = toEnglish(destCountry.value);
      hOrig.value = "Citizenship: " + cName + " | From: " + oName + (origCity && origCity.value ? " (" + toEnglish(origCity.value) + ")" : "");
      hDest.value = dName + (destCity && destCity.value ? " (" + toEnglish(destCity.value) + ")" : "");
    }, true);
  }
});

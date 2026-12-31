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

  const fillCountries = (listId) => {
    const dl = document.getElementById(listId);
    if (!dl) return;
    dl.innerHTML = countries.map((c) => '<option value="' + c + '"></option>').join("");
  };

  fillCountries("citizenshipList");
  fillCountries("originCountryList");
  fillCountries("destCountryList");

  function bindCityDropdown(countryInp, cityInp, cityListId) {
    const updateCities = () => {
      const typed = (countryInp.value || "").trim().toLowerCase();
      const found = worldData.find((d) => d.country.toLowerCase() === typed);
      const dl = document.getElementById(cityListId);
      if (!dl) return;
      if (found && Array.isArray(found.cities) && found.cities.length) {
        const sortedCities = [...found.cities].sort((a, b) => a.localeCompare(b));
        dl.innerHTML = sortedCities.map((city) => '<option value="' + city + '"></option>').join("");
      } else {
        dl.innerHTML = "";
      }
    };
    countryInp.addEventListener("input", updateCities);
    countryInp.addEventListener("change", updateCities);
  }

  bindCityDropdown(origCountry, origCity, "originCityList");
  bindCityDropdown(destCountry, destCity, "destCityList");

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

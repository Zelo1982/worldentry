document.addEventListener("DOMContentLoaded", async () => {
  const citSel = document.getElementById("citizenshipSelect");
  const origCountry = document.getElementById("originCountrySelect");
  const origCity = document.getElementById("originCitySelect");
  const destCountry = document.getElementById("destCountrySelect");
  const destCity = document.getElementById("destCitySelect");
  if (!citSel || !origCountry || !destCountry) return;

  let worldData = [];

  try {
    const res = await fetch("https://" + "countriesnow.space" + "/api/v0.1/countries");
    const json = await res.json();
    if (json && Array.isArray(json.data)) {
      worldData = json.data.sort((a, b) => a.country.localeCompare(b.country));
    }
  } catch (e) {}

  const countries = worldData.length
    ? worldData.map((d) => d.country)
    : ["Croatia", "Germany", "United States", "United Kingdom", "Singapore", "United Arab Emirates", "Italy", "Austria", "France", "Spain", "Netherlands", "Norway", "Philippines", "India", "China", "Japan", "Australia", "Canada", "Brazil", "Mexico", "Ukraine"];

  const fillCountries = (sel, firstLabel) => {
    sel.innerHTML = '<option value="">' + firstLabel + "</option>" +
      countries.map((c) => '<option value="' + c + '">' + c + "</option>").join("");
  };

  fillCountries(citSel, "Select Your Citizenship / Passport...");
  fillCountries(origCountry, "Select Departure Country...");
  fillCountries(destCountry, "Select Destination Country...");

  function bindCityDropdown(countrySel, citySel, cityLabel) {
    countrySel.addEventListener("change", () => {
      const selected = countrySel.value;
      const found = worldData.find((d) => d.country === selected);
      if (found && Array.isArray(found.cities) && found.cities.length > 0) {
        const sortedCities = [...found.cities].sort((a, b) => a.localeCompare(b));
        citySel.innerHTML = '<option value="">' + cityLabel + " (Optional)</option>" +
          sortedCities.map((city) => '<option value="' + city + '">' + city + "</option>").join("");
        citySel.style.display = "block";
      } else {
        citySel.innerHTML = '<option value="">All cities / ports</option>';
        citySel.style.display = "none";
      }
    });
  }

  bindCityDropdown(origCountry, origCity, "Select Departure City");
  bindCityDropdown(destCountry, destCity, "Select Destination City");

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
      hOrig.value = "Citizenship: " + citSel.value + " | Departing from: " + origCountry.value + (origCity.value ? ", " + origCity.value : "");
      hDest.value = destCountry.value + (destCity.value ? " (" + destCity.value + ")" : "");
    }, true);
  }
});

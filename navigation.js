document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("entryForm");
  const resultsArea = document.getElementById("resultsArea");
  if (!form || !resultsArea) return;

  const cleanName = (val) => (val || "").replace(/\s*\(.*?\)\s*/g, "").trim();

  form.addEventListener("submit", () => {
    const oCountry = cleanName(document.getElementById("originCountrySelect")?.value);
    const oCity = (document.getElementById("originCitySelect")?.value || "").trim();
    const dCountry = cleanName(document.getElementById("destCountrySelect")?.value);
    const dCity = (document.getElementById("destCitySelect")?.value || "").trim();

    const origin = [oCity, oCountry].filter(Boolean).join(", ");
    const destination = [dCity, dCountry].filter(Boolean).join(", ");
    if (!destination) return;

    let navCard = document.getElementById("navigationCard");
    if (!navCard) {
      navCard = document.createElement("section");
      navCard.id = "navigationCard";
      navCard.className = "card";
      navCard.style.marginTop = "16px";
      const attractions = document.getElementById("attractionsCard");
      const paywall = document.getElementById("paywallCard");
      const anchor = attractions || paywall;
      if (anchor && anchor.parentNode) {
        anchor.parentNode.insertBefore(navCard, anchor);
      } else {
        resultsArea.appendChild(navCard);
      }
    }

    const gBase = "https://www.google" + ".com/maps/dir/?api=1";
    const originParam = origin ? "&origin=" + encodeURIComponent(origin) : "";
    const destParam = "&destination=" + encodeURIComponent(destination);

    const carUrl = gBase + originParam + destParam + "&travelmode=driving";
    const truckUrl = gBase + originParam + destParam + "&travelmode=driving&avoid=ferries";
    const walkUrl = gBase + originParam + destParam + "&travelmode=walking";
    const transitUrl = gBase + originParam + destParam + "&travelmode=transit";
    const wazeUrl = "https://waze" + ".com/ul?q=" + encodeURIComponent(destination) + "&navigate=yes";

    const btnStyle = "display:flex;align-items:center;justify-content:center;gap:6px;padding:11px 12px;border-radius:10px;text-decoration:none;font-weight:600;font-size:0.88rem;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;";

    navCard.style.display = "block";
    navCard.innerHTML = `
      <div class="section-head" style="margin-bottom:10px;">
        <h2 style="margin:0;">🧭 Turn-by-Turn Route & Navigation</h2>
        <span style="font-size:0.8rem;color:#64748b;">${origin ? origin + " → " : ""}${destination}</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;">
        <a href="${carUrl}" target="_blank" rel="noopener" style="${btnStyle}">🚗 Car / Van</a>
        <a href="${truckUrl}" target="_blank" rel="noopener" style="${btnStyle}">🚛 Truck / HGV</a>
        <a href="${walkUrl}" target="_blank" rel="noopener" style="${btnStyle}">🚶 Walking</a>
        <a href="${transitUrl}" target="_blank" rel="noopener" style="${btnStyle}">🚌 Bus / Train</a>
        <a href="${wazeUrl}" target="_blank" rel="noopener" style="${btnStyle}background:#eff6ff;border-color:#93c5fd;color:#1d4ed8;">📡 Open in Waze</a>
      </div>
      <p style="margin:10px 0 0;font-size:0.8rem;color:#64748b;">
        🚛 <strong>Truck / HGV Note:</strong> Verify bridge height, axle weight limits, tolls/vignettes, and weekend driving bans along border crossings before departure.
      </p>
    `;
  });
});

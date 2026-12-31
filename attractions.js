document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("entryForm");
  const resultsArea = document.getElementById("resultsArea");
  if (!form || !resultsArea) return;

  form.addEventListener("submit", async () => {
        const country = (document.getElementById("destCountrySelect")?.value || "").replace(/\s*\(.*?\)\s*/g, "").trim();

    const city = (document.getElementById("destCitySelect")?.value || "").trim();
    const purpose = document.getElementById("purposeSelect")?.value || "";
    const placeLabel = city ? `${city}, ${country}` : country;
    if (!placeLabel) return;

    let card = document.getElementById("attractionsCard");
    if (!card) {
      card = document.createElement("section");
      card.id = "attractionsCard";
      card.className = "card";
      card.style.marginTop = "16px";
      const paywall = document.getElementById("paywallCard");
      if (paywall && paywall.parentNode) {
        paywall.parentNode.insertBefore(card, paywall);
      } else {
        resultsArea.appendChild(card);
      }
    }

    const badge = purpose === "tourism" ? " • Must-See Highlights" : " • Top Local Sights";
    card.style.display = "block";
    card.innerHTML = `<div class="section-head"><h2>📸 Discover ${city || country}</h2><span style="font-size:0.8rem;color:#64748b;">Landmarks & Culture${badge}</span></div><p style="color:#64748b;font-size:0.9rem;">Loading photos & detailed descriptions for ${placeLabel}...</p>`;

    const queryWiki = async (searchQuery) => {
      const base = "https://en.wikipedia" + ".org/w/api.php?action=query&generator=search&gsrsearch=";
      const params = "&gsrlimit=12&prop=pageimages|extracts&exintro=1&explaintext=1&exsentences=3&piprop=thumbnail&pithumbsize=640&format=json&origin=*";
      const res = await fetch(base + encodeURIComponent(searchQuery) + params);
      const data = await res.json();
      const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
      return pages.filter((p) => {
        if (!p.thumbnail || !p.thumbnail.source || !p.extract) return false;
        if (/flag of|coat of arms|emblem of|map of|list of|demographics|economy of|history of|transport in|timeline/i.test(p.title)) return false;
        return p.extract.trim().length > 45;
      });
    };

    try {
      const seen = new Set();
      let sights = [];
      const addUnique = (items) => {
        for (const item of items) {
          if (!seen.has(item.pageid) && sights.length < 4) {
            seen.add(item.pageid);
            sights.push(item);
          }
        }
      };

      if (city) {
        addUnique(await queryWiki(`${city} ${country} tourist attraction OR landmark OR museum OR cathedral OR palace OR park`));
        if (sights.length < 4) addUnique(await queryWiki(`${city} ${country}`));
      }
      if (sights.length < 4 && country) {
        addUnique(await queryWiki(`${country} famous landmark OR tourist attraction OR national park OR historic site`));
      }
      if (sights.length < 4 && country) {
        addUnique(await queryWiki(`${country} monument OR palace OR museum`));
      }

      if (!sights.length) {
        card.style.display = "none";
        return;
      }

      const cardsHtml = sights.map((s) => {
        const mapBase = "https://www.google" + ".com/maps/search/?api=1&query=";
        const mapUrl = mapBase + encodeURIComponent(s.title + " " + (city || country));
        let cleanDesc = s.extract.replace(/\s+/g, " ").trim();
        if (cleanDesc.length > 260) {
          cleanDesc = cleanDesc.slice(0, 257).replace(/\s+\S*$/, "") + "...";
        }
        return `
          <a href="${mapUrl}" target="_blank" rel="noopener" style="display:flex;flex-direction:column;justify-content:space-between;text-decoration:none;color:inherit;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;background:#ffffff;box-shadow:0 4px 12px rgba(15,23,42,0.06);">
            <div>
              <img src="${s.thumbnail.source}" alt="${s.title}" loading="lazy" style="width:100%;height:165px;object-fit:cover;display:block;background:#f1f5f9;" />
              <div style="padding:12px 14px 8px;">
                <strong style="display:block;font-size:1rem;color:#0f172a;margin-bottom:6px;line-height:1.3;">${s.title}</strong>
                <p style="margin:0;font-size:0.85rem;color:#475569;line-height:1.45;">${cleanDesc}</p>
              </div>
            </div>
            <div style="padding:8px 14px 12px;">
              <span style="display:inline-block;font-size:0.8rem;font-weight:600;color:#2563eb;">📍 Open in Google Maps →</span>
            </div>
          </a>`;
      }).join("");

      card.innerHTML = `
        <div class="section-head" style="margin-bottom:14px;">
          <h2 style="margin:0;">📸 Must-Visit Places in ${city || country}</h2>
          <span style="font-size:0.8rem;color:#64748b;">Top Sights${badge}</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;">
          ${cardsHtml}
        </div>`;
    } catch (e) {
      card.style.display = "none";
    }
  });
});

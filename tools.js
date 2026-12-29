document.addEventListener("DOMContentLoaded", () => {
  startWorldClocks();
  loadDailyRates();
  setupUiLanguageSwitch();
});

function startWorldClocks() {
  const zones = [
    { id: "clock-utc", tz: "UTC" },
    { id: "clock-eu", tz: "Europe/Zagreb" },
    { id: "clock-sg", tz: "Asia/Singapore" },
    { id: "clock-ny", tz: "America/New_York" },
    { id: "clock-dxb", tz: "Asia/Dubai" },
    { id: "clock-tyo", tz: "Asia/Tokyo" }
  ];

  function updateClocks() {
    const now = new Date();
    zones.forEach((z) => {
      const el = document.getElementById(z.id);
      if (el) {
        el.textContent = now.toLocaleTimeString("en-GB", {
          timeZone: z.tz,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        });
      }
    });
  }

  updateClocks();
  setInterval(updateClocks, 1000);
}

let exchangeRates = {
  EUR: 1,
  USD: 1.08,
  SGD: 1.45,
  GBP: 0.85,
  CHF: 0.94,
  AED: 3.97,
  JPY: 162.5,
  PHP: 62.4
};

async function loadDailyRates() {
  const noteEl = document.getElementById("rateUpdatedNote");
  const amountInput = document.getElementById("amountInput");
  const fromSel = document.getElementById("fromCurrency");
  const toSel = document.getElementById("toCurrency");
  const outEl = document.getElementById("conversionResult");

  function calculateConversion() {
    if (!amountInput || !fromSel || !toSel || !outEl) return;
    const amount = parseFloat(amountInput.value) || 0;
    const from = fromSel.value;
    const to = toSel.value;
    const inEur = amount / (exchangeRates[from] || 1);
    const result = inEur * (exchangeRates[to] || 1);
    outEl.textContent = "= " + result.toFixed(2) + " " + to;
  }

  if (amountInput && fromSel && toSel) {
    amountInput.addEventListener("input", calculateConversion);
    fromSel.addEventListener("change", calculateConversion);
    toSel.addEventListener("change", calculateConversion);
    calculateConversion();
  }

  try {
    const res = await fetch("https://" + "open.er-api" + ".com/v6/latest/EUR");
    if (res.ok) {
      const data = await res.json();
      if (data && data.rates) {
        exchangeRates = data.rates;
        if (noteEl) {
          noteEl.textContent = "Live daily rate updated: " + new Date().toLocaleDateString("en-GB");
        }
        calculateConversion();
      }
    }
  } catch (e) {
    if (noteEl) noteEl.textContent = "Standard reference rates active";
  }
}

function setupUiLanguageSwitch() {
  const langSelect = document.getElementById("languageSelect");
  if (!langSelect) return;

  const uiTranslations = {
    hr: {
      title: "Točni dokumenti, vize i korak-po-korak vodič za ulazak",
      sub: "Upišite ili odaberite bilo koju državu, grad ili luku. Dobijte točan popis potrebnih papira, plan letova, ustanove, hitne brojeve i obrasce.",
      btn: "Prikaži točne dokumente i plan puta",
      unlock: "Otključaj cijeli vodič, obrasce i PDF preuzimanje"
    },
    de: {
      title: "Genaue Dokumente, Visa & Schritt-für-Schritt-Einreiseleitfaden",
      sub: "Wählen oder tippen Sie ein beliebiges Land, eine Stadt oder einen Hafen ein. Erhalten Sie genaue Unterlagen, Flugverbindungen, Behörden und Formulare.",
      btn: "Genaue Dokumente & Reiseplan anzeigen",
      unlock: "Vollständigen Leitfaden, Formulare & PDF freischalten"
    },
    es: {
      title: "Documentos exactos, visas y guía de entrada paso a paso",
      sub: "Escriba o seleccione cualquier país, ciudad o puerto. Obtenga los papeles exactos, conexiones de vuelo, oficinas y formularios descargables.",
      btn: "Mostrar documentos exactos y plan de viaje",
      unlock: "Desbloquear guía completa, formularios y PDF"
    }
  };

  langSelect.addEventListener("change", () => {
    const code = langSelect.value;
    const t = uiTranslations[code];
    const h1 = document.querySelector(".hero h1");
    const p = document.querySelector(".hero p");
    const searchBtn = document.getElementById("searchBtn");
    const unlockBtn = document.getElementById("unlockFullBtn");

    if (t) {
      if (h1) h1.textContent = t.title;
      if (p) p.textContent = t.sub;
      if (searchBtn) searchBtn.textContent = t.btn;
      if (unlockBtn) unlockBtn.textContent = t.unlock;
    } else {
      if (h1) h1.textContent = "Exact Documents, Visas & Step-by-Step Entry Guide";
      if (p) p.textContent = "Select any country, city, or port. Get exact required papers, flight connections (with or without a ticket), government offices, emergency contacts, and downloadable forms.";
      if (searchBtn) searchBtn.textContent = "Show Exact Documents & Step-by-Step Plan";
      if (unlockBtn) unlockBtn.textContent = "Unlock Full Guide, Forms & PDF Download";
    }
  });
}

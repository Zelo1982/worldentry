// 1. Puni linkovi na tvoje 3 postojeće aplikacije
document.addEventListener("DOMContentLoaded", () => {
  const cbtLink = document.getElementById("linkCbt");
  const cvLink = document.getElementById("linkCv");
  const rfLink = document.getElementById("linkRedFlag");

  if (cbtLink) cbtLink.href = "https://" + "maritime-cbt-ai" + ".pages.dev";
  if (cvLink) cvLink.href = "https://" + "seafarer-cv" + ".pages.dev";
  if (rfLink) rfLink.href = "https://" + "redflag-detector" + ".pages.dev";

  startWorldClocks();
  loadDailyRates();
  setupSponsorModal();
});

// 2. Svjetski satovi uživo (svake sekunde)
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

// 3. Automatska dnevna tečajna lista i konverter valuta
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
  try {
    const res = await fetch("https://er-api.com");
    if (res.ok) {
      const data = await res.json();
      if (data && data.rates) {
        exchangeRates = data.rates;
        if (noteEl) {
          noteEl.textContent = "Live daily rate updated: " + new Date().toLocaleDateString("en-GB");
        }
      }
    }
  } catch (e) {
    if (noteEl) noteEl.textContent = "Offline fallback rates active";
  }

  const amountInput = document.getElementById("amountInput");
  const fromSel = document.getElementById("fromCurrency");
  const toSel = document.getElementById("toCurrency");

  function calculateConversion() {
    const amount = parseFloat(amountInput.value) || 0;
    const from = fromSel.value;
    const to = toSel.value;
    const inEur = amount / (exchangeRates[from] || 1);
    const result = inEur * (exchangeRates[to] || 1);
    const outEl = document.getElementById("conversionOutput");
    if (outEl) {
      outEl.textContent = "= " + result.toFixed(2) + " " + to;
    }
  }

  if (amountInput && fromSel && toSel) {
    amountInput.addEventListener("input", calculateConversion);
    fromSel.addEventListener("change", calculateConversion);
    toSel.addEventListener("change", calculateConversion);
    calculateConversion();
  }
}

// 4. Informacije za sponzore i oglašavanje
function setupSponsorModal() {
  const adLink = document.getElementById("advertiseLink");
  if (adLink) {
    adLink.addEventListener("click", (e) => {
      e.preventDefault();
      alert(
        "WorldEntry Partner & Sponsor Slots:\n\n" +
        "Reach global travelers, expats, students, and seafarers daily.\n" +
        "• Header / Route Banner Slot: €149/month\n" +
        "• Seafarer & Port Customs Partner Slot: €199/month\n\n" +
        "Contact us via our official portal or Stripe Partner Checkout (coming live in Step 5)."
      );
    });
  }
}

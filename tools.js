document.addEventListener("DOMContentLoaded", () => {
  startWorldClocks();
  loadDailyRates();
  setupUiLanguageSwitch();
  protectAiFromDoubleTranslate();
});

function protectAiFromDoubleTranslate() {
  ["freeProtocolOutput", "fullProtocolOutput", "aiQaMessages", "chatMessagesBox"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add("notranslate");
  });
}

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

let exchangeRates = { EUR: 1, USD: 1.08, SGD: 1.45, GBP: 0.85, CHF: 0.94, AED: 3.97, JPY: 162.5, PHP: 62.4, AUD: 1.65, CAD: 1.48 };

async function loadDailyRates() {
  const noteEl = document.getElementById("rateUpdatedNote");
  const amountInput = document.getElementById("amountInput");
  const fromSel = document.getElementById("fromCurrency");
  const toSel = document.getElementById("toCurrency");
  const outEl = document.getElementById("conversionResult");

  function renderRateBoard() {
    const card = document.querySelector(".currency-card");
    if (!card) return;
    let board = document.getElementById("liveRateBoard");
    if (!board) {
      board = document.createElement("div");
      board.id = "liveRateBoard";
      board.className = "notranslate";
      board.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid #e2e8f0;font-size:0.84rem;";
      card.appendChild(board);
    }
    const list = ["USD", "GBP", "CHF", "SGD", "AED", "JPY", "PHP", "AUD"];
    board.innerHTML = list.map((c) =>
      '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:7px 9px;">' +
      '<strong>1 EUR =</strong><br><span style="color:#0066ff;font-weight:700;">' + (exchangeRates[c] ? exchangeRates[c].toFixed(2) : "-") + ' ' + c + '</span></div>'
    ).join("");
  }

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
  renderRateBoard();

  try {
    const res = await fetch("https://" + "open.er-api" + ".com/v6/latest/EUR");
    if (res.ok) {
      const data = await res.json();
      if (data && data.rates) {
        exchangeRates = data.rates;
        if (noteEl) noteEl.textContent = "Live daily rate updated: " + new Date().toLocaleDateString("en-GB");
        calculateConversion();
        renderRateBoard();
      }
    }
  } catch (e) {
    if (noteEl) noteEl.textContent = "Standard reference rates active";
  }
}

function setupUiLanguageSwitch() {
  const oldSelect = document.getElementById("languageSelect");
  if (!oldSelect) return;

  const gtHolder = document.createElement("div");
  gtHolder.id = "google_translate_element";
  oldSelect.parentNode.replaceChild(gtHolder, oldSelect);

  window.googleTranslateElementInit = function () {
    new window.google.translate.TranslateElement(
      { pageLanguage: "en", layout: window.google.translate.TranslateElement.InlineLayout.HORIZONTAL, autoDisplay: false },
      "google_translate_element"
    );
  };

  const gtScript = document.createElement("script");
  gtScript.src = "https://" + "translate.google" + ".com/translate_a/element.js?cb=googleTranslateElementInit";
  document.body.appendChild(gtScript);

  const style = document.createElement("style");
  style.textContent =
    ".goog-te-banner-frame.skiptranslate, .goog-tooltip, #goog-gt-tt, .goog-te-balloon-frame, .VIpgJd-ZVi9od-aZ2wEe-wOHMyf, .VIpgJd-yAWNEb-L7lbkb { display: none !important; visibility: hidden !important; opacity: 0 !important; pointer-events: none !important; } " +
    "body { top: 0px !important; position: static !important; } " +
    ".goog-text-highlight { background: none !important; box-shadow: none !important; } " +
    ".goog-te-combo, .goog-te-combo option, .goog-te-gadget-simple span { text-transform: capitalize !important; } " +
    ".goog-te-gadget-simple { background: #1e293b !important; border: 1px solid rgba(255,255,255,0.25) !important; padding: 5px 10px !important; border-radius: 8px !important; } " +
    ".goog-te-gadget-simple span { color: #ffffff !important; font-size: 0.85rem !important; }";
  document.head.appendChild(style);
}

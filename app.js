const WORKER_URL = "https://" + "super-king-118d.zelo-oggy" + ".workers.dev";
const STRIPE_PAYMENT_LINK = ""; // Ovdje cemo zalijepiti tvoj Stripe Payment Link u iducem koraku

document.addEventListener("DOMContentLoaded", () => {
  updateVisitorCounter();
  checkStripeReturn();

  const entryForm = document.getElementById("entryForm");
  if (entryForm) {
    entryForm.addEventListener("submit", handleProtocolSearch);
  }

  const unlockBtn = document.getElementById("unlockFullBtn");
  if (unlockBtn) {
    unlockBtn.addEventListener("click", handleStripeUnlock);
  }

  const pdfBtn = document.getElementById("downloadPdfBtn");
  if (pdfBtn) {
    pdfBtn.addEventListener("click", downloadCleanPdf);
  }
});

// 1. Brojac posjeta (povezan s Workerom + lokalni prikaz)
async function updateVisitorCounter() {
  const counterEl = document.getElementById("visitorCounter");
  try {
    const res = await fetch(WORKER_URL + "/visit", { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      if (counterEl && data.total) {
        counterEl.textContent = "Visitors: " + data.total.toLocaleString() + " | Today: " + (data.today || 1);
        return;
      }
    }
  } catch (e) {
    // Fallback dok Worker ne bude spojen
  }
  if (counterEl) {
    let localVisits = parseInt(localStorage.getItem("we_visits") || "1240", 10) + 1;
    localStorage.setItem("we_visits", localVisits);
    counterEl.textContent = "Visitors: " + localVisits.toLocaleString() + " | Live";
  }
}

// 2. Glavna pretraga rute, pomoraca, viza i aerodroma
async function handleProtocolSearch(e) {
  e.preventDefault();

  const origin = document.getElementById("originInput").value.trim();
  const destination = document.getElementById("destInput").value.trim();
  const purpose = document.getElementById("purposeSelect").value;
  const flight = document.getElementById("flightInput").value.trim();
  const language = document.getElementById("languageSelect").value;
  const btn = document.getElementById("searchBtn");

  btn.disabled = true;
  btn.textContent = "Analyzing Official Rules, Customs & Security...";

  const resultsArea = document.getElementById("resultsArea");
  const securityBanner = document.getElementById("securityBanner");
  const securityText = document.getElementById("securityText");
  const freeOutput = document.getElementById("freeProtocolOutput");
  const fullOutput = document.getElementById("fullProtocolOutput");

  resultsArea.classList.remove("hidden");
  securityBanner.className = "security-banner";
  securityText.textContent = "Verifying war zones, maritime piracy alerts & entry restrictions...";
  freeOutput.textContent = "Generating step-by-step protocol in " + language.toUpperCase() + "...";

  try {
    const response = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        origin,
        destination,
        purpose,
        flight,
        language
      })
    });

    if (!response.ok) {
      throw new Error("Server status " + response.status);
    }

    const data = await response.json();

    // Sigurnosni status (Zeleno / Zuto / Crveno)
    securityBanner.className = "security-banner " + (data.riskLevel || "");
    securityText.textContent = data.securityAlert || "Standard entry rules apply. Check official port/airport advisories.";

    // Besplatni dio (Faza 1 + Aerodrom/Smoking zone)
    freeOutput.textContent = data.freePreview || "No preview returned.";

    // Puni izvjestaj (spremljen za otkljucavanje i PDF)
    fullOutput.textContent = data.fullProtocol || "";
    sessionStorage.setItem("we_last_full", data.fullProtocol || "");
    sessionStorage.setItem("we_last_title", origin + " to " + destination + " (" + purpose + ")");

  } catch (err) {
    securityBanner.className = "security-banner warn";
    securityText.textContent = "Connection pending: Worker backend is ready to be updated in the next step.";
    freeOutput.textContent =
      "Route: " + origin + " -> " + destination + " (" + purpose + ")\n" +
      (flight ? "Flight/Airport: " + flight + "\n\n" : "\n") +
      "Frontend is live! Next step: paste the worker.js code into Cloudflare Worker to activate live AI protocols.";
  } finally {
    btn.disabled = false;
    btn.textContent = "Get Complete Step-by-Step Protocol";
  }
}

// 3. Otkljucavanje preko Stripea
function handleStripeUnlock() {
  if (STRIPE_PAYMENT_LINK && STRIPE_PAYMENT_LINK.startsWith("http")) {
    window.location.href = STRIPE_PAYMENT_LINK;
    return;
  }
  // Demo otkljucavanje dok ne zalijepis svoj Stripe link
  document.getElementById("paywallCard").classList.add("hidden");
  document.getElementById("unlockedCard").classList.remove("hidden");
}

function checkStripeReturn() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("unlocked") === "true") {
    const savedFull = sessionStorage.getItem("we_last_full");
    if (savedFull) {
      document.getElementById("resultsArea").classList.remove("hidden");
      document.getElementById("paywallCard").classList.add("hidden");
      document.getElementById("unlockedCard").classList.remove("hidden");
      document.getElementById("fullProtocolOutput").textContent = savedFull;
    }
  }
}

// 4. Generiranje cistog PDF-a za printanje i offline spremanje
function downloadCleanPdf() {
  const title = sessionStorage.getItem("we_last_title") || "WorldEntry Official Protocol";
  const freeText = document.getElementById("freeProtocolOutput").textContent;
  const fullText = document.getElementById("fullProtocolOutput").textContent;

  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    alert("Please allow pop-ups to download your PDF dossier.");
    return;
  }

  printWindow.document.write(
    "<html><head><title>" + title + " - WorldEntry PDF</title>" +
    "<style>body{font-family:Arial,sans-serif;padding:30px;line-height:1.6;color:#111;}" +
    "h1{color:#0f172a;border-bottom:2px solid #0066ff;padding-bottom:8px;}" +
    "pre{white-space:pre-wrap;font-family:inherit;font-size:14px;}" +
    ".disc{margin-top:30px;font-size:11px;color:#555;border-top:1px solid #ccc;padding-top:10px;}</style></head><body>" +
    "<h1>WorldEntry — " + title + "</h1>" +
    "<h3>Phase 1: Preparation & Transit</h3><pre>" + freeText + "</pre>" +
    "<h3>Phase 2–4: Institutions, Official Forms & Checklists</h3><pre>" + fullText + "</pre>" +
    "<div class='disc'>Disclaimer: WorldEntry is an independent informational navigator. Always verify official forms directly with government authorities.</div>" +
    "</body></html>"
  );
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

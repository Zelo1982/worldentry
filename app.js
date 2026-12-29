const WORKER_URL = "https://" + "super-king-118d.zelo-oggy" + ".workers.dev";
const STRIPE_PAYMENT_LINK = ""; // Ovdje cemo zalijepiti tvoj Stripe Payment Link

document.addEventListener("DOMContentLoaded", () => {
  renderBottomSections();
  initChatForm();
  updateRealVisitorCounter();
  checkStripeReturn();
  loadCommunityChat();

    document.querySelectorAll(".advertise-trigger").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      openSponsorModal();
    });
  });


  const entryForm = document.getElementById("entryForm");
  if (entryForm) entryForm.addEventListener("submit", handleProtocolSearch);

  const unlockBtn = document.getElementById("unlockFullBtn");
  if (unlockBtn) unlockBtn.addEventListener("click", handleStripeUnlock);

  const pdfBtn = document.getElementById("downloadPdfBtn");
  if (pdfBtn) pdfBtn.addEventListener("click", downloadCleanPdf);
});

function renderBottomSections() {
  const bottom = document.getElementById("bottomSections");
  const footer = document.getElementById("footerContainer");
  const cbtUrl = "https://" + "maritime-cbt-ai" + ".pages.dev";
  const cvUrl = "https://" + "seafarer-cv" + ".pages.dev";
  const rfUrl = "https://" + "redflag-detector" + ".pages.dev";

  if (bottom) {
    bottom.innerHTML =
      '<section class="sponsor-box">' +
      '<div class="sponsor-label">ADVERTISEMENT • SLOT #3</div>' +
      '<p><strong>Your Ad Could Be Here / Ovo može biti vaša reklama</strong> — Promote your brand to international travelers and maritime crew. <a href="#advertise" class="advertise-trigger">Book this space →</a></p>' +
      '</section>' +
      '<section class="tools-section" id="toolsSection">' +
      '<h2>More Smart Tools from Our Studio</h2>' +
      '<div class="tools-grid">' +
      '<a href="' + cbtUrl + '" target="_blank" rel="noopener" class="tool-card"><div class="tool-icon">⚓</div><h3>Maritime CBT &amp; STCW AI</h3><p>Instant answers &amp; offline study bank for CES, Seagull CBT, Marlins &amp; STCW exams.</p><span class="tool-cta">Open Maritime CBT →</span></a>' +
      '<a href="' + cvUrl + '" target="_blank" rel="noopener" class="tool-card"><div class="tool-icon">📄</div><h3>Seafarer &amp; Pro CV Maker</h3><p>Build an international, recruiter-ready maritime or corporate CV in seconds.</p><span class="tool-cta">Open CV Maker →</span></a>' +
      '<a href="' + rfUrl + '" target="_blank" rel="noopener" class="tool-card"><div class="tool-icon">🚩</div><h3>Red Flag Message Detector</h3><p>Paste any message from a partner, boss, or seller to expose hidden manipulation &amp; scams.</p><span class="tool-cta">Open Red Flag AI →</span></a>' +
      '</div></section>';
  }

  if (footer) {
    footer.innerHTML =
      '<div class="container"><p><strong>Legal Disclaimer:</strong> WorldEntry is an independent informational portal and document preparation assistant. We are not affiliated with any government, embassy, port authority, or airline, and we do not provide legal advice. Always verify and submit official forms directly through authorized government portals.</p></div>';
  }
}

function initChatForm() {
  const container = document.getElementById("chatFormContainer");
  if (!container) return;
  container.innerHTML =
    '<form id="chatForm" style="display:flex;gap:8px;flex-wrap:wrap;">' +
    '<input type="text" id="chatNick" placeholder="Your Name / Rank" style="flex:1;min-width:130px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;" />' +
    '<input type="text" id="chatInput" placeholder="Write a message or port tip..." required style="flex:3;min-width:200px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;" />' +
    '<button type="submit" class="btn-primary" style="width:auto;padding:10px 18px;">Send</button>' +
    '</form>';
  const chatForm = document.getElementById("chatForm");
  if (chatForm) chatForm.addEventListener("submit", handleSendChat);
}
async function updateRealVisitorCounter() {
  const counterEl = document.getElementById("visitorCounter");
  try {
    const res = await fetch("https://" + "api.counterapi" + ".dev/v1/worldentry-guide/visits/up");
    if (res.ok) {
      const data = await res.json();
      if (counterEl && typeof data.count === "number") {
        counterEl.textContent = "Visitors: " + data.count.toLocaleString();
        return;
      }
    }
  } catch (e) {}
  if (counterEl) {
    let v = parseInt(localStorage.getItem("we_real_v") || "0", 10) + 1;
    localStorage.setItem("we_real_v", v);
    counterEl.textContent = "Visitors: " + v;
  }
}

async function loadCommunityChat() {
  const box = document.getElementById("chatMessagesBox");
  if (!box) return;
  try {
    const res = await fetch(WORKER_URL + "/chat");
    const data = await res.json();
    const list = data.messages || [];
    if (list.length === 0) {
      box.innerHTML = "<div style='color:#64748b;'>No messages yet. Be the first traveler or seafarer to write!</div>";
      return;
    }
    box.innerHTML = "";
    list.forEach((m) => {
      const row = document.createElement("div");
      row.style.padding = "6px 0";
      row.style.borderBottom = "1px solid #e2e8f0";
      const d = new Date(m.time);
      const timeStr = d.toLocaleDateString() + " " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      row.innerHTML = "<strong>" + escapeHtml(m.nick) + "</strong> <span style='color:#94a3b8;font-size:0.78rem;'>(" + timeStr + ")</span>: " + escapeHtml(m.text);
      box.appendChild(row);
    });
    box.scrollTop = box.scrollHeight;
  } catch (e) {
    box.innerHTML = "<div style='color:#64748b;'>Chat ready. Write a message below!</div>";
  }
}

async function handleSendChat(e) {
  e.preventDefault();
  const nickInput = document.getElementById("chatNick");
  const msgInput = document.getElementById("chatInput");
  const nick = nickInput.value.trim() || "Guest";
  const text = msgInput.value.trim();
  if (!text) return;

  msgInput.value = "";
  try {
    await fetch(WORKER_URL + "/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nick, text })
    });
    await loadCommunityChat();
  } catch (err) {
    alert("Could not send message right now.");
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

async function handleProtocolSearch(e) {
  e.preventDefault();

  const origin = document.getElementById("originInput").value.trim();
  const destination = document.getElementById("destInput").value.trim();
  const purpose = document.getElementById("purposeSelect").value;
  const flight = document.getElementById("flightInput").value.trim();
    const language = document.documentElement.lang || "en";

  const btn = document.getElementById("searchBtn");

  btn.disabled = true;
  btn.textContent = "Preparing Exact Papers, Route & Forms...";

  const resultsArea = document.getElementById("resultsArea");
  const securityBanner = document.getElementById("securityBanner");
  const securityText = document.getElementById("securityText");
  const freeOutput = document.getElementById("freeProtocolOutput");
  const fullOutput = document.getElementById("fullProtocolOutput");
  const formsBox = document.getElementById("formsDownloadBox");
  const emergencyBox = document.getElementById("emergencyCardBox");

  resultsArea.classList.remove("hidden");
  securityBanner.className = "security-banner";
  securityText.textContent = "Checking war zones, maritime piracy alerts & entry restrictions...";
  freeOutput.textContent = "Loading exact checklist...";

  try {
    const response = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ origin, destination, purpose, flight, language })
    });

    const data = await response.json();

    securityBanner.className = "security-banner " + (data.riskLevel || "");
    securityText.textContent = data.securityAlert || "Standard entry rules apply.";
    freeOutput.textContent = data.freePreview || "";
    fullOutput.textContent = data.fullProtocol || "";

    if (emergencyBox) {
      emergencyBox.textContent = "🆘 EMERGENCY & EMBASSY CARD: " + (data.emergencyCard || "Local Police/Ambulance & nearest Embassy.");
    }

    if (formsBox) {
      formsBox.innerHTML = "";
      if (Array.isArray(data.downloadForms)) {
        data.downloadForms.forEach((item) => {
          const a = document.createElement("a");
          a.href = item.url || "#";
          a.target = "_blank";
          a.rel = "noopener";
          a.className = "btn-download";
          a.style.textDecoration = "none";
          a.textContent = "⬇ " + (item.name || "Official Form");
          formsBox.appendChild(a);
        });
      }
    }

    sessionStorage.setItem("we_last_full", data.fullProtocol || "");
    sessionStorage.setItem("we_last_emergency", data.emergencyCard || "");
    sessionStorage.setItem("we_last_title", origin + " to " + destination + " (" + purpose + ")");
  } catch (err) {
    securityBanner.className = "security-banner warn";
    securityText.textContent = "Please try again in a moment.";
  } finally {
    btn.disabled = false;
    btn.textContent = "Show Exact Documents & Step-by-Step Plan";
  }
}

function handleStripeUnlock() {
  if (STRIPE_PAYMENT_LINK && STRIPE_PAYMENT_LINK.startsWith("http")) {
    window.location.href = STRIPE_PAYMENT_LINK;
    return;
  }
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

function downloadCleanPdf() {
  const title = sessionStorage.getItem("we_last_title") || "WorldEntry Official Protocol";
  const freeText = document.getElementById("freeProtocolOutput").textContent;
  const fullText = document.getElementById("fullProtocolOutput").textContent;
  const emerg = sessionStorage.getItem("we_last_emergency") || "";

  const win = window.open("", "_blank");
  if (!win) return alert("Allow pop-ups to download PDF.");
  win.document.write(
    "<html><head><title>" + title + "</title><style>body{font-family:Arial,sans-serif;padding:28px;line-height:1.6;}h1{border-bottom:2px solid #0066ff;padding-bottom:8px;}pre{white-space:pre-wrap;font-family:inherit;}</style></head><body>" +
    "<h1>WorldEntry — " + title + "</h1>" +
    "<p><strong>Emergency & Embassy Contacts:</strong> " + emerg + "</p>" +
    "<h3>Phase 1: Required Papers, Flights & Customs</h3><pre>" + freeText + "</pre>" +
    "<h3>Phase 2–4: Institutions, Forms & Declarations</h3><pre>" + fullText + "</pre>" +
    "</body></html>"
  );
  win.document.close();
  win.print();
}
// Pametni padajuci izbornik sa zasebnim gradovima, aerodromima i lukama
(function setupQuickPickers() {
  const popularPlaces = [
    "Croatia - Zagreb (ZAG)",
    "Croatia - Split (SPU)",
    "Croatia - Dubrovnik (DBV)",
    "Croatia - Rijeka (RJK / Port)",
    "Croatia - Zadar (ZAD)",
    "Bosnia and Herzegovina - Sarajevo (SJJ)",
    "Serbia - Belgrade (BEG)",
    "Slovenia - Ljubljana (LJU)",
    "Montenegro - Podgorica / Tivat",
    "Germany - Frankfurt (FRA)",
    "Germany - Munich (MUC)",
    "Germany - Hamburg (HAM / Port)",
    "Austria - Vienna (VIE)",
    "United Kingdom - London (LHR / LGW)",
    "United Kingdom - Southampton (Port)",
    "United Kingdom - Aberdeen (ABZ)",
    "Netherlands - Amsterdam (AMS)",
    "Netherlands - Rotterdam (Port)",
    "France - Paris (CDG)",
    "France - Marseille (MRS / Port)",
    "Spain - Madrid (MAD)",
    "Spain - Barcelona (BCN / Port)",
    "Spain - Las Palmas (LPA / Port)",
    "Italy - Rome (FCO)",
    "Italy - Milan (MXP)",
    "Italy - Genoa (GOA / Port)",
    "Italy - Trieste (TRS / Port)",
    "Norway - Oslo (OSL)",
    "Norway - Bergen (BGO / Port)",
    "Greece - Athens / Piraeus (ATH / Port)",
    "Turkey - Istanbul (IST)",
    "United States - New York (JFK / EWR)",
    "United States - Houston (IAH / Port)",
    "United States - Miami (MIA / Port)",
    "United States - Los Angeles (LAX / Port)",
    "Canada - Toronto (YYZ)",
    "Canada - Vancouver (YVR / Port)",
    "United Arab Emirates - Dubai (DXB)",
    "United Arab Emirates - Abu Dhabi (AUH)",
    "United Arab Emirates - Fujairah (Port)",
    "Qatar - Doha (DOH)",
    "Saudi Arabia - Jeddah (JED / Port)",
    "Singapore - Changi Airport / Port of Singapore (SIN)",
    "Philippines - Manila (MNL / Port)",
    "India - Mumbai (BOM / Port)",
    "China - Shanghai (PVG / Port)",
    "Japan - Tokyo (HND / NRT)",
    "Japan - Yokohama (Port)",
    "South Korea - Seoul (ICN)",
    "South Korea - Busan (PUS / Port)",
    "Australia - Sydney (SYD / Port)",
    "Australia - Perth (PER / Fremantle)",
    "Brazil - Sao Paulo / Santos (GRU / Port)",
    "Panama - Panama City / Balboa (PTY / Port)",
    "Egypt - Cairo / Suez Canal (CAI / Port)",
    "South Africa - Cape Town (CPT / Port)",
    "South Africa - Durban (DUR / Port)"
  ];

  ["originInput", "destInput"].forEach((inputId) => {
    const input = document.getElementById(inputId);
    if (!input) return;

    const select = document.createElement("select");
    select.style.marginTop = "6px";
    select.innerHTML = '<option value="">▼ Quick select City, Airport or Port...</option>' +
      popularPlaces.map((p) => '<option value="' + p + '">' + p + '</option>').join("");

    select.addEventListener("change", () => {
      if (select.value) {
        input.value = select.value;
      }
    });

    input.parentNode.appendChild(select);
  });
})();
function openSponsorModal() {
  let modal = document.getElementById("sponsorModalBox");
  if (modal) {
    modal.style.display = "flex";
    return;
  }

  modal = document.createElement("div");
  modal.id = "sponsorModalBox";
  modal.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.75);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;";

  modal.innerHTML =
    '<div style="background:#fff;max-width:460px;width:100%;border-radius:12px;padding:22px;box-shadow:0 10px 30px rgba(0,0,0,0.25);">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
    '<h3 style="margin:0;color:#0f172a;">Advertise on WorldEntry</h3>' +
    '<button id="closeAdModal" style="border:none;background:none;font-size:1.3rem;cursor:pointer;">✕</button>' +
    '</div>' +
    '<p style="font-size:0.88rem;color:#475569;margin-bottom:12px;">Reach global travelers, expats, students &amp; seafarers every day:</p>' +
    '<ul style="font-size:0.85rem;color:#1e293b;margin:0 0 14px 18px;line-height:1.5;">' +
    '<li><strong>Slot #1 (Top Banner):</strong> €149 / month</li>' +
    '<li><strong>Slot #2 (Active Search Results):</strong> €199 / month</li>' +
    '<li><strong>Slot #3 (Tools &amp; Community Banner):</strong> €99 / month</li>' +
    '</ul>' +
    '<form id="sponsorInquiryForm" style="display:flex;flex-direction:column;gap:8px;">' +
    '<input type="text" id="adCompany" placeholder="Company Name &amp; Website" required style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;" />' +
    '<input type="text" id="adContact" placeholder="Your Email or WhatsApp" required style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;" />' +
    '<select id="adSlotChoice" style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;">' +
    '<option value="Slot #1 (€149/mo)">Slot #1 — Top Banner (€149/mo)</option>' +
    '<option value="Slot #2 (€199/mo)">Slot #2 — Search Results (€199/mo)</option>' +
    '<option value="Slot #3 (€99/mo)">Slot #3 — Bottom Banner (€99/mo)</option>' +
    '</select>' +
    '<button type="submit" class="btn-primary" style="margin-top:4px;">Send Booking Request</button>' +
    '</form>' +
    '</div>';

  document.body.appendChild(modal);

  document.getElementById("closeAdModal").addEventListener("click", () => {
    modal.style.display = "none";
  });

  document.getElementById("sponsorInquiryForm").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const company = document.getElementById("adCompany").value.trim();
    const contact = document.getElementById("adContact").value.trim();
    const slot = document.getElementById("adSlotChoice").value;

    try {
      await fetch("https://" + "ntfy" + ".sh/worldentry_admin_982", {
        method: "POST",
        headers: { "Title": "NEW AD LEAD: " + company, "Tags": "moneybag,mega" },
        body: "Slot: " + slot + " | Contact: " + contact
      });
    } catch (err) {}

    alert("Thank you! Your advertising request has been received. Our team will contact you shortly.");
    modal.style.display = "none";
  });
}

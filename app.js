const WORKER_URL = "https://" + "super-king-118d.zelo-oggy" + ".workers.dev";
const STRIPE_PAYMENT_LINK = "https://buy.stripe" + ".com/6oU00j0uEg8sgGKfmn7wA03";
const STRIPE_AD_LINK = "https://buy.stripe" + ".com/fZucN5elubScaim6PR7wA04";

document.addEventListener("DOMContentLoaded", () => {
  renderBottomSections();
  initAiAssistant();
  initChatForm();
  updateRealVisitorCounter();
  checkStripeReturn();
  loadCommunityChat();
  loadActiveAds();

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

function initAiAssistant() {
  const searchCard = document.querySelector(".search-card");
  if (!searchCard || document.getElementById("aiQaBox")) return;
  const aiCard = document.createElement("section");
  aiCard.className = "card notranslate";
  aiCard.id = "aiQaBox";
  aiCard.innerHTML =
    '<div class="section-head"><h2>🤖 Ask WorldEntry AI Assistant</h2><span class="muted-note">Stuck? Ask anything about your selected route, visas, refuge, ports or customs</span></div>' +
    '<div id="aiQaMessages" style="max-height:220px;overflow-y:auto;background:#f0f7ff;border:1px solid #bfdbfe;border-radius:8px;padding:12px;margin-bottom:10px;font-size:0.9rem;color:#1e293b;">Ask any quick question (it automatically sees your selected countries &amp; plan above!)</div>' +
    '<form id="aiQaForm" style="display:flex;gap:8px;flex-wrap:wrap;">' +
    '<input type="text" id="aiQaInput" placeholder="Ask AI if you get stuck anywhere..." required style="flex:3;min-width:200px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;" />' +
    '<button type="submit" id="aiQaBtn" class="btn-primary" style="width:auto;padding:10px 18px;">Ask AI</button>' +
    '</form>';
  searchCard.parentNode.insertBefore(aiCard, searchCard.nextSibling);

  document.getElementById("aiQaForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const inp = document.getElementById("aiQaInput");
    const btn = document.getElementById("aiQaBtn");
    const box = document.getElementById("aiQaMessages");
    const q = inp.value.trim();
    if (!q) return;

    const cit = document.getElementById("citizenshipSelect")?.value || "";
    const orig = document.getElementById("originCountrySelect")?.value || "";
    const oCity = document.getElementById("originCitySelect")?.value || "";
    const dest = document.getElementById("destCountrySelect")?.value || "";
    const dCity = document.getElementById("destCitySelect")?.value || "";
    const plan = document.getElementById("purposeSelect")?.value || "";
    const ctx = [cit && "Passport: " + cit, orig && "From: " + orig + (oCity ? " (" + oCity + ")" : ""), dest && "To: " + dest + (dCity ? " (" + dCity + ")" : ""), plan && "Plan: " + plan].filter(Boolean).join(", ");

    inp.value = "";
    btn.disabled = true;
    btn.textContent = "Thinking...";
    box.innerHTML += '<div style="margin-top:8px;"><strong>You:</strong> ' + escapeHtml(q) + '</div>';
    box.scrollTop = box.scrollHeight;

    try {
      const lang = document.documentElement.lang || "en";
      const res = await fetch(WORKER_URL + "/ask-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, context: ctx, language: lang })
      });
      const data = await res.json();
      box.innerHTML += '<div style="margin-top:4px;padding:8px;background:#fff;border-radius:6px;white-space:pre-wrap;"><strong>🤖 WorldEntry AI:</strong> ' + escapeHtml(data.answer) + '</div>';
    } catch (err) {
      box.innerHTML += '<div style="color:#dc2626;">Temporary error, please try again.</div>';
    } finally {
      btn.disabled = false;
      btn.textContent = "Ask AI";
      box.scrollTop = box.scrollHeight;
    }
  });
}
function initChatForm() {
  const container = document.getElementById("chatFormContainer");
  if (!container) return;
  container.innerHTML =
    '<form id="chatForm" style="display:flex;gap:8px;flex-wrap:wrap;">' +
    '<input type="text" id="chatNick" placeholder="Your Name" style="flex:1;min-width:130px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;" />' +
    '<input type="text" id="chatInput" placeholder="Write a message or travel tip..." required style="flex:3;min-width:200px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;" />' +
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

async function showDestinationWeather(destQuery) {
  const resultsArea = document.getElementById("resultsArea");
  if (!resultsArea || !destQuery) return;
  let wBox = document.getElementById("destWeatherBox");
  if (!wBox) {
    wBox = document.createElement("div");
    wBox.id = "destWeatherBox";
    wBox.style.cssText = "background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:12px 14px;margin-bottom:12px;font-size:0.9rem;color:#0c4a6e;font-weight:600;line-height:1.5;";
    resultsArea.insertBefore(wBox, resultsArea.firstChild);
  }
  wBox.textContent = "🕒 & 🌤️ Checking local time & weather for your route...";
  try {
    const cleanDest = destQuery.split("(")[0].split("-").pop().split(",").pop().trim();
    const origCity = document.getElementById("originCitySelect")?.value || document.getElementById("originCountrySelect")?.value || "";
    const geoRes = await fetch("https://" + "geocoding-api.open-meteo" + ".com/v1/search?name=" + encodeURIComponent(cleanDest) + "&count=1");
    const geo = await geoRes.json();
    if (!geo.results || !geo.results[0]) { wBox.style.display = "none"; return; }
    const { latitude, longitude, name, country, timezone } = geo.results[0];

    let clockLine = "";
    if (timezone) {
      const now = new Date();
      const destTime = now.toLocaleTimeString([], { timeZone: timezone, hour: "2-digit", minute: "2-digit" });
      let origPart = "";
      if (origCity) {
        try {
          const oRes = await fetch("https://" + "geocoding-api.open-meteo" + ".com/v1/search?name=" + encodeURIComponent(origCity) + "&count=1");
          const oGeo = await oRes.json();
          if (oGeo.results && oGeo.results[0] && oGeo.results[0].timezone) {
            const oTime = now.toLocaleTimeString([], { timeZone: oGeo.results[0].timezone, hour: "2-digit", minute: "2-digit" });
            origPart = origCity + ": " + oTime + "  |  ";
          }
        } catch (e) {}
      }
      clockLine = "🕒 Local Time — " + origPart + name + ": " + destTime + "\n";
    }

    const wRes = await fetch("https://" + "api.open-meteo" + ".com/v1/forecast?latitude=" + latitude + "&longitude=" + longitude + "&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3");
    const w = await wRes.json();
    const cur = Math.round(w.current_weather.temperature);
    const d1 = Math.round(w.daily.temperature_2m_max[1]) + "°/" + Math.round(w.daily.temperature_2m_min[1]) + "°C";
    const d2 = Math.round(w.daily.temperature_2m_max[2]) + "°/" + Math.round(w.daily.temperature_2m_min[2]) + "°C";
    wBox.style.whiteSpace = "pre-line";
    wBox.style.display = "block";
    wBox.textContent = clockLine + "🌤️ Weather in " + name + " (" + (country || "") + "): Now " + cur + "°C | Tomorrow: " + d1 + " | Day 3: " + d2;
  } catch (e) {
    wBox.style.display = "none";
  }
}
async function handleProtocolSearch(e) {
  e.preventDefault();
  const origin = document.getElementById("originInput").value.trim();
  const destination = document.getElementById("destInput").value.trim();
  const purpose = document.getElementById("purposeSelect").value;
  const transport = document.getElementById("transportSelect") ? document.getElementById("transportSelect").value : "airplane";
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
  resultsArea.scrollIntoView({ behavior: "smooth", block: "start" });

  showDestinationWeather(destination);
  securityBanner.className = "security-banner";
  securityText.textContent = "Checking war zones, maritime piracy alerts & entry restrictions...";
  freeOutput.textContent = "Loading exact checklist...";

  try {
    const response = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ origin, destination, purpose, transport, flight, language })
    });
    const data = await response.json();

    securityBanner.className = "security-banner " + (data.riskLevel || "");
    securityText.textContent = data.securityAlert || "Standard entry rules apply.";
    freeOutput.textContent = data.freePreview || "";
    fullOutput.textContent = data.fullProtocol || "";
    const unlockedUntil = parseInt(localStorage.getItem("we_unlocked_until") || "0", 10);
    const isPaidReturn = new URLSearchParams(window.location.search).get("unlocked") === "true";
    if (isPaidReturn) {
      localStorage.setItem("we_unlocked_until", String(Date.now() + 30 * 24 * 60 * 60 * 1000));
    }

    const freeCount = parseInt(localStorage.getItem("we_free_count") || "0", 10);
    if (isPaidReturn || Date.now() < unlockedUntil) {
      document.getElementById("paywallCard").classList.add("hidden");
      document.getElementById("unlockedCard").classList.remove("hidden");
    } else if (freeCount < 1) {
      localStorage.setItem("we_free_count", String(freeCount + 1));
      document.getElementById("paywallCard").classList.add("hidden");
      document.getElementById("unlockedCard").classList.remove("hidden");
    } else {
      document.getElementById("paywallCard").classList.remove("hidden");
      document.getElementById("unlockedCard").classList.add("hidden");
    }

    if (emergencyBox) {
      emergencyBox.textContent = "🆘 EMERGENCY & EMBASSY CARD: " + (data.emergencyCard || "Local Police/Ambulance & nearest Embassy.");
    }

    if (formsBox) {
      formsBox.innerHTML = "";
      if (Array.isArray(data.downloadForms)) {
        data.downloadForms.forEach((item) => {
          const a = document.createElement("a");
          let safeUrl = item.url || "#";
          try {
            const u = new URL(safeUrl);
            if (u.pathname.length > 12 || safeUrl.toLowerCase().endsWith(".pdf")) {
              safeUrl = "https://" + "www.google" + ".com/search?q=" + encodeURIComponent("site:" + u.hostname + " " + (item.name || ""));
            }
          } catch (e) {}
          a.href = safeUrl;
          a.target = "_blank";
          a.rel = "noopener";
          a.className = "btn-download";
          a.style.textDecoration = "none";
          a.textContent = "⬇ " + (item.name || "Official Form");
          formsBox.appendChild(a);
        });
      }

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn-download";
      copyBtn.textContent = "📋 Copy Checklist";
      copyBtn.onclick = () => {
        navigator.clipboard.writeText((data.freePreview || "") + "\n\n" + (data.fullProtocol || ""));
        copyBtn.textContent = "✓ Copied!";
        setTimeout(() => { copyBtn.textContent = "📋 Copy Checklist"; }, 2000);
      };
      formsBox.appendChild(copyBtn);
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

async function checkStripeReturn() {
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
  if (params.get("ad_paid") === "true") {
    const pending = localStorage.getItem("we_pending_ad");
    if (pending) {
      await fetch(WORKER_URL + "/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: pending
      });
      localStorage.removeItem("we_pending_ad");
      loadActiveAds();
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
    "<h3>Phase 1: Required Papers, Route & Customs</h3><pre>" + freeText + "</pre>" +
    "<h3>Phase 2–4: Institutions, Forms & Declarations</h3><pre>" + fullText + "</pre>" +
    "</body></html>"
  );
  win.document.close();
  win.print();
}

function openVideoAdModal() {
  const old = document.getElementById("weVideoModalBox");
  if (old) old.remove();

  const vm = document.createElement("div");
  vm.id = "weVideoModalBox";
  vm.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.82);display:flex;align-items:center;justify-content:center;z-index:10000;padding:16px;";

  const box = document.createElement("div");
  box.style.cssText = "background:#fff;max-width:440px;width:100%;border-radius:14px;padding:20px;box-shadow:0 12px 32px rgba(0,0,0,0.3);display:flex;flex-direction:column;gap:9px;";

  box.innerHTML =
    '<div style="display:flex;justify-content:space-between;align-items:center;">' +
    '<h3 style="margin:0;color:#0f172a;">🎬 VIP Video Ad — €149 / 30 Days</h3>' +
    '<button type="button" id="weCloseVidModal" style="border:none;background:none;font-size:1.3rem;cursor:pointer;">✕</button>' +
    '</div>' +
    '<input id="weVidBrand" placeholder="Company / Brand Name (e.g. Revolut, A1, Erste)" style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;">' +
    '<input id="weVidUrl" type="url" placeholder="Destination Website Link (https://...)" style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;">' +
    '<input id="weVidMedia" type="url" placeholder="MP4 Video or Logo URL (Optional)" style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;">' +
    '<div style="font-size:0.75rem;color:#475569;margin-top:-4px;">Or email your MP4 video to <strong>zelo.oggy@gmail.com</strong> after checkout.</div>' +
    '<input id="weVidText" maxlength="150" placeholder="Short Video Headline (max 150 chars)" style="padding:10px;border:1px solid #cbd5e1;border-radius:8px;">' +
    '<div style="font-size:0.82rem;font-weight:700;color:#0f172a;margin-top:2px;">Select Duration (Up to 35% OFF):</div>' +
    '<div id="weVidDurGrid" style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">' +
    '<button type="button" data-m="1" data-c="" data-p="€149.00" class="we-vdur" style="padding:8px;border:2px solid #059669;background:#ecfdf5;border-radius:8px;font-weight:700;cursor:pointer;">1 Month<br><span style="font-size:0.78rem;color:#059669;">€149.00</span></button>' +
    '<button type="button" data-m="3" data-c="3MONTHS" data-p="€379.95 (15% OFF)" class="we-vdur" style="padding:8px;border:2px solid #cbd5e1;background:#f8fafc;border-radius:8px;font-weight:700;cursor:pointer;">3 Months<br><span style="font-size:0.75rem;color:#b45309;">€379.95 • 15% OFF</span></button>' +
    '<button type="button" data-m="6" data-c="6MONTHS" data-p="€670.50 (25% OFF)" class="we-vdur" style="padding:8px;border:2px solid #cbd5e1;background:#f8fafc;border-radius:8px;font-weight:700;cursor:pointer;">6 Months<br><span style="font-size:0.75rem;color:#b45309;">€670.50 • 25% OFF</span></button>' +
    '<button type="button" data-m="12" data-c="1YEAR" data-p="€1,162.20 (35% OFF)" class="we-vdur" style="padding:8px;border:2px solid #cbd5e1;background:#f8fafc;border-radius:8px;font-weight:700;cursor:pointer;">12 Months<br><span style="font-size:0.75rem;color:#b45309;">€1,162.20 • 35% OFF</span></button>' +
    '</div>' +
    '<button type="button" id="weVidSubmitBtn" style="margin-top:4px;padding:12px;background:#059669;color:#fff;border:none;border-radius:10px;font-weight:800;font-size:0.95rem;cursor:pointer;">Continue to Checkout (€149.00) →</button>';

  vm.appendChild(box);
  document.body.appendChild(vm);

  let selM = 1, selC = "";
  const subBtn = document.getElementById("weVidSubmitBtn");
  box.querySelectorAll(".we-vdur").forEach((b) => {
    b.onclick = () => {
      box.querySelectorAll(".we-vdur").forEach((x) => { x.style.borderColor = "#cbd5e1"; x.style.background = "#f8fafc"; });
      b.style.borderColor = "#059669";
      b.style.background = "#ecfdf5";
      selM = Number(b.dataset.m) || 1;
      selC = b.dataset.c || "";
      subBtn.textContent = "Continue to Checkout (" + b.dataset.p + ") →";
    };
  });

  document.getElementById("weCloseVidModal").onclick = () => vm.remove();
  subBtn.onclick = () => {
    const brand = document.getElementById("weVidBrand").value.trim();
    const url = document.getElementById("weVidUrl").value.trim();
    const text = document.getElementById("weVidText").value.trim();
    if (!brand || !url || !text) { alert("Please fill in Company Name, Website Link, and Video Headline."); return; }
    localStorage.setItem("we_pending_ad", JSON.stringify({
      slot: "video",
      text: text,
      url: url,
      logo: document.getElementById("weVidMedia").value.trim(),
      months: selM
    }));
    let link = "https://buy.stripe" + ".com/fZu4gzb9if4oeyCfmn7wA08";
    if (selC) link += "?prefilled_promo_code=" + encodeURIComponent(selC);
    window.location.href = link;
  };
}


function startDemoVideoBanner() {
  const boxes = document.querySelectorAll(".sponsor-box");
  if (!boxes[0] || document.getElementById("weVipVideoBox")) return;

  const vipBox = document.createElement("div");
  vipBox.id = "weVipVideoBox";
  vipBox.style.cssText = "background:#0f172a;color:#fff;border:2px solid #38bdf8;border-radius:14px;padding:10px 12px;margin-bottom:10px;box-shadow:0 6px 20px rgba(14,165,233,0.22);";
  vipBox.innerHTML =
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">' +
    '<span style="font-size:0.68rem;font-weight:800;letter-spacing:0.8px;color:#38bdf8;">🎬 VIP VIDEO AD SLOT — €149 / 30 DAYS</span>' +
    '<button type="button" onclick="openVideoAdModal()" style="background:#f59e0b;color:#0f172a;border:none;border-radius:6px;padding:4px 10px;font-size:0.74rem;font-weight:800;cursor:pointer;">Reserve Video Ad →</button>' +
    '</div>' +
    '<div id="weVipVideoBody" onclick="openVideoAdModal()" style="display:flex;align-items:center;gap:10px;cursor:pointer;">' +
    '<canvas id="weDemoVidCanvas" width="128" height="62" style="border-radius:8px;border:1.5px solid #f59e0b;flex-shrink:0;"></canvas>' +
    '<div style="flex:1;text-align:left;line-height:1.3;">' +
    '<strong style="font-size:0.9rem;color:#fff;display:block;">Your Brand Video Ad Here</strong>' +
    '<span style="font-size:0.76rem;color:#cbd5e1;">Auto-play MP4 banner for travelers, seafarers & nomads</span>' +
    '</div></div>';

  boxes[0].parentNode.insertBefore(vipBox, boxes[0]);

  const cv = document.getElementById("weDemoVidCanvas");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const slides = [
    { top: "YOUR BRAND", bot: "VIDEO HERE", c1: "#0284c7", c2: "#0f172a" },
    { top: "GLOBAL REACH", bot: "16 LANGUAGES", c1: "#059669", c2: "#064e3b" },
    { top: "VIP VIDEO AD", bot: "€149 / MONTH", c1: "#b45309", c2: "#451a03" }
  ];
  let frame = 0;
  setInterval(() => {
    frame++;
    const idx = Math.floor(frame / 40) % slides.length;
    const s = slides[idx];
    const progress = (frame % 40) / 40;
    const g = ctx.createLinearGradient(0, 0, 128, 62);
    g.addColorStop(0, s.c1);
    g.addColorStop(1, s.c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 62);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.fillRect(-30 + progress * 190, 0, 22, 62);
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(20, 31, 11 + Math.sin(frame * 0.25) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(17, 25); ctx.lineTo(26, 31); ctx.lineTo(17, 37); ctx.closePath();
    ctx.fill();
    const ox = progress < 0.2 ? (1 - progress / 0.2) * 18 : 0;
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText(s.top, 37 + ox, 27);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 9px sans-serif";
    ctx.fillText(s.bot, 37 + ox, 41);
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(0, 58, 128, 4);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(0, 58, 128 * progress, 4);
  }, 45);
}


async function loadActiveAds() {
  startDemoVideoBanner();

  if (!document.getElementById("weBottomNavBar")) {
    document.body.style.paddingBottom = "56px";
    const bBar = document.createElement("div");
    bBar.id = "weBottomNavBar";
    bBar.style.cssText = "position:fixed;bottom:0;left:0;right:0;z-index:9600;background:rgba(15,23,42,0.97);backdrop-filter:blur(8px);border-top:2px solid #38bdf8;padding:8px 10px;display:flex;justify-content:space-around;align-items:center;gap:6px;box-shadow:0 -4px 16px rgba(0,0,0,0.3);";
    bBar.innerHTML =
      '<button type="button" onclick="const el=document.getElementById(\'affiliateQuickBar\')||document.querySelector(\'.affiliate-bar\');if(el)el.scrollIntoView({behavior:\'smooth\'});" style="flex:1;background:#0284c7;color:#fff;border:none;border-radius:8px;padding:8px 6px;font-size:0.78rem;font-weight:800;cursor:pointer;">📶 eSIM</button>' +
      '<button type="button" onclick="const el=document.getElementById(\'affiliateQuickBar\')||document.querySelector(\'.affiliate-bar\');if(el)el.scrollIntoView({behavior:\'smooth\'});" style="flex:1;background:#059669;color:#fff;border:none;border-radius:8px;padding:8px 6px;font-size:0.78rem;font-weight:800;cursor:pointer;">🛣️ Vignettes</button>' +
      '<button type="button" onclick="const ch=document.getElementById(\'chatSection\')||document.getElementById(\'liveChatBox\')||document.querySelector(\'[id*=chat]\');if(ch)ch.scrollIntoView({behavior:\'smooth\'});" style="flex:1;background:#334155;color:#f8fafc;border:1px solid #64748b;border-radius:8px;padding:8px 6px;font-size:0.78rem;font-weight:700;cursor:pointer;">💬 Live Chat</button>';
    document.body.appendChild(bBar);
  }

  const formEl = document.getElementById("travelForm");
  if (formEl && !document.getElementById("weFormHeaderBox")) {
    formEl.style.cssText = "background:#ffffff;border:2px solid #0284c7;border-radius:16px;padding:16px;margin:12px 0;box-shadow:0 8px 24px rgba(2,132,199,0.12);";
    const hdr = document.createElement("div");
    hdr.id = "weFormHeaderBox";
    hdr.style.cssText = "background:linear-gradient(135deg,#0f172a,#0369a1);color:#fff;border-radius:12px;padding:14px;margin-bottom:14px;text-align:left;";
    hdr.innerHTML =
      '<div style="font-size:1.05rem;font-weight:800;margin-bottom:8px;">🛂 How It Works — Instant Border &amp; Visa Check</div>' +
      '<div style="font-size:0.82rem;color:#e0f2fe;line-height:1.45;display:flex;flex-direction:column;gap:5px;">' +
      '<div><strong>1. Enter your trip:</strong> Pick your passport, departure, destination &amp; purpose below.</div>' +
      '<div><strong>2. Get exact rules:</strong> See required visas, official e-forms, port/transit rules &amp; customs limits.</div>' +
      '<div><strong>3. Save offline:</strong> Download or print your checklist in 16 languages <span style="background:#f59e0b;color:#0f172a;font-weight:800;padding:1px 6px;border-radius:5px;font-size:0.74rem;">1st Guide Free</span></div>' +
      '</div>';
    formEl.insertBefore(hdr, formEl.firstChild);

    const affBox = document.getElementById("affiliateQuickBar") || document.querySelector(".affiliate-bar");
    if (affBox && formEl.parentNode) {
      formEl.parentNode.insertBefore(formEl, affBox);
    }
  }
  try {

    const res = await fetch(WORKER_URL + "/ads");
    if (!res.ok) return;
    const ads = await res.json();
    if (ads.video && ads.video.text) {
      const vb = document.getElementById("weVipVideoBody");
      const mediaUrl = (ads.video.logo || "").trim();
      const vidTag = /\.(mp4|webm|ogg)(\?|$)/i.test(mediaUrl)
        ? '<video src="' + escapeHtml(mediaUrl) + '" autoplay loop muted playsinline style="width:110px;height:56px;border-radius:8px;object-fit:cover;background:#000;flex-shrink:0;border:1px solid #38bdf8;"></video>'
        : (mediaUrl.startsWith("http") ? '<img src="' + escapeHtml(mediaUrl) + '" style="width:52px;height:52px;border-radius:10px;object-fit:contain;background:#fff;padding:4px;">' : '');
      if (vb) {
        vb.outerHTML = '<a href="' + escapeHtml(ads.video.url) + '" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#fff;text-align:left;">' + vidTag + '<div style="flex:1;"><strong style="font-size:0.95rem;color:#fff;">' + escapeHtml(ads.video.text) + '</strong></div><span style="background:#f59e0b;color:#0f172a;font-weight:800;font-size:0.8rem;padding:7px 11px;border-radius:8px;">Open →</span></a>';
      }
    }
    const boxes = document.querySelectorAll(".sponsor-box");
    ["slot1", "slot2", "slot3"].forEach((key, idx) => {
      if (ads[key] && ads[key].text && boxes[idx]) {
        const mediaUrl = (ads[key].logo || "").trim();
        const mediaHtml = mediaUrl.startsWith("http")
          ? '<img src="' + escapeHtml(mediaUrl) + '" alt="Sponsor" style="width:48px;height:48px;border-radius:10px;object-fit:contain;background:#fff;padding:4px;flex-shrink:0;border:1px solid #e2e8f0;">'
          : '';
        boxes[idx].style.cssText = "background:#0f172a;color:#fff;border:1.5px solid #38bdf8;border-radius:14px;padding:12px 14px;";
        boxes[idx].innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.15);padding-bottom:6px;">' +
          '<span style="font-size:0.7rem;font-weight:800;letter-spacing:0.8px;color:#93c5fd;text-transform:uppercase;">SPONSORED PARTNER</span>' +
          '<button type="button" onclick="openSponsorModal()" style="background:#f59e0b;color:#0f172a;border:none;border-radius:6px;padding:4px 10px;font-size:0.75rem;font-weight:800;cursor:pointer;">📢 Advertise</button>' +
          '</div>' +
          '<a href="' + escapeHtml(ads[key].url) + '" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:12px;text-decoration:none;color:#fff;text-align:left;">' +
          mediaHtml +
          '<div style="flex:1;line-height:1.35;"><strong style="font-size:0.95rem;color:#fff;">' + escapeHtml(ads[key].text) + '</strong></div>' +
          '<span style="background:#f59e0b;color:#0f172a;font-weight:800;font-size:0.8rem;padding:7px 11px;border-radius:8px;white-space:nowrap;">Open →</span>' +
          '</a>';
      }
    });
  } catch (e) {}
}

function openSponsorModal(defaultSlot) {
  let modal = document.getElementById("sponsorModalBox");
  if (modal) {
    modal.style.display = "flex";
    const sel = modal.querySelector("select");
    if (sel && defaultSlot) { sel.value = defaultSlot; sel.dispatchEvent(new Event("change")); }
    return;
  }

  if (!document.getElementById("wePulseStyle")) {
    const stTag = document.createElement("style");
    stTag.id = "wePulseStyle";
    stTag.textContent = "@keyframes weGlow{0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,0.55);border-color:#f59e0b;}50%{box-shadow:0 0 14px 3px rgba(16,185,129,0.75);border-color:#10b981;}} .we-promo-pulse{animation:weGlow 1.6s infinite ease-in-out;}";
    document.head.appendChild(stTag);
  }

  modal = document.createElement("div");
  modal.id = "sponsorModalBox";
  modal.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.75);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;overflow-y:auto;";

  const box = document.createElement("div");
  box.style.cssText = "background:#fff;max-width:460px;width:100%;border-radius:12px;padding:20px;box-shadow:0 10px 30px rgba(0,0,0,0.25);margin:auto;";
  const head = document.createElement("div");
  head.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;";
  head.innerHTML = '<h3 style="margin:0;color:#0f172a;">Sponsored Ad Placement</h3>';
  const closeBtn = document.createElement("button");
  closeBtn.textContent = "✕";
  closeBtn.style.cssText = "border:none;background:none;font-size:1.3rem;cursor:pointer;";
  closeBtn.onclick = () => { modal.style.display = "none"; };
  head.appendChild(closeBtn);

  const form = document.createElement("form");
  form.style.cssText = "display:flex;flex-direction:column;gap:8px;";
  const st = "padding:10px;border:1px solid #cbd5e1;border-radius:8px;";

  const brandInp = document.createElement("input");
  brandInp.placeholder = "Company / Brand Name (e.g. Revolut, A1, Erste)";
  brandInp.required = true;
  brandInp.style.cssText = st;

  const urlInp = document.createElement("input");
  urlInp.type = "url";
  urlInp.placeholder = "Website Link (https://...)";
  urlInp.required = true;
  urlInp.style.cssText = st;

  const logoInp = document.createElement("input");
  logoInp.type = "url";
  logoInp.placeholder = "Logo Image or MP4 Video URL (Optional)";
  logoInp.style.cssText = st;

  const logoNote = document.createElement("div");
  logoNote.style.cssText = "font-size:0.74rem;color:#475569;margin-top:-3px;line-height:1.35;";
  logoNote.innerHTML = 'Have a custom logo, banner, or MP4 video file? Paste its URL above or email it to <strong>zelo.oggy@gmail.com</strong> after checkout.';
  const aiBtn = document.createElement("button");
  aiBtn.type = "button";
  aiBtn.textContent = "✨ Auto-Write Ad Text For Me";
  aiBtn.style.cssText = "padding:9px;border:1px solid #0066ff;background:#eff6ff;color:#0066ff;font-weight:600;border-radius:8px;cursor:pointer;";

  const textInp = document.createElement("input");
  textInp.maxLength = 150;
  textInp.placeholder = "Ad Text (type yours or click Auto-Write)";
  textInp.required = true;
  textInp.style.cssText = st;

  const slotSel = document.createElement("select");
  slotSel.style.cssText = st;
  [
    ["video", "🎬 VIP Video Ad — Top Banner (€149 / 30 days)"],
    ["slot1", "Slot #1 — Top Static Banner + Logo (€99 / 30 days)"],
    ["slot2", "Slot #2 — Inside Travel Results (€79 / 30 days)"],
    ["slot3", "Slot #3 — Bottom Banner (€49 / 30 days)"]
  ].forEach((o) => {
    const opt = document.createElement("option");
    opt.value = o[0];
    opt.textContent = o[1];
    slotSel.appendChild(opt);
  });

  const durLabel = document.createElement("div");
  durLabel.style.cssText = "font-size:0.82rem;font-weight:700;color:#0f172a;margin-top:4px;";
  durLabel.textContent = "🔥 Select Campaign Duration (Up to 35% OFF):";

  const durGrid = document.createElement("div");
  durGrid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:7px;";

  const durations = [
    { months: 1, disc: 0, code: "", label: "1 Month", badge: "Standard" },
    { months: 3, disc: 0.15, code: "3MONTHS", label: "3 Months", badge: "15% OFF" },
    { months: 6, disc: 0.25, code: "6MONTHS", label: "6 Months", badge: "25% OFF" },
    { months: 12, disc: 0.35, code: "1YEAR", label: "12 Months", badge: "35% OFF" }
  ];
  let selectedDur = durations[0];
  const durBtns = [];

  const totalBox = document.createElement("div");
  totalBox.style.cssText = "background:#f0fdf4;border:1.5px solid #22c55e;border-radius:8px;padding:9px 12px;font-size:0.86rem;color:#14532d;font-weight:700;text-align:center;";

  const updateTotal = () => {
    const basePrices = { video: 149, slot1: 99, slot2: 79, slot3: 49 };
    const base = basePrices[slotSel.value] || 99;
    const raw = base * selectedDur.months;
    const finalPrice = (raw * (1 - selectedDur.disc)).toFixed(2);
    if (selectedDur.disc > 0) {
      totalBox.innerHTML = `Total: <span style="text-decoration:line-through;color:#64748b;">€${raw}</span> <span style="font-size:1.05rem;color:#059669;">€${finalPrice}</span> (${selectedDur.months} mos • Code <strong>${selectedDur.code}</strong> auto-applied!)`;
    } else {
      totalBox.innerHTML = `Total: <span style="font-size:1.05rem;color:#059669;">€${finalPrice}</span> (1 month / 30 days)`;
    }
  };

  durations.forEach((d) => {
    const b = document.createElement("button");
    b.type = "button";
    b.style.cssText = "padding:8px 6px;border-radius:9px;border:2px solid #cbd5e1;background:#f8fafc;cursor:pointer;text-align:center;font-weight:700;font-size:0.82rem;color:#0f172a;";
    if (d.disc > 0) b.classList.add("we-promo-pulse");
    b.innerHTML = `${d.label}<br><span style="display:inline-block;margin-top:2px;padding:1px 6px;border-radius:5px;font-size:0.7rem;background:${d.disc > 0 ? "#fef3c7" : "#e2e8f0"};color:${d.disc > 0 ? "#b45309" : "#475569"};">${d.badge}</span>`;
    b.onclick = () => {
      selectedDur = d;
      durBtns.forEach((btn) => { btn.style.background = "#f8fafc"; btn.style.borderColor = "#cbd5e1"; });
      b.style.background = "#ecfdf5";
      b.style.borderColor = "#059669";
      updateTotal();
    };
    durBtns.push(b);
    durGrid.appendChild(b);
  });

  slotSel.addEventListener("change", updateTotal);
  slotSel.value = defaultSlot || "slot1";
  durBtns[0].click();

  const payBtn = document.createElement("button");
  payBtn.type = "submit";
  payBtn.className = "btn-unlock";
  payBtn.textContent = "Continue to Stripe Checkout →";

  aiBtn.onclick = async () => {
    if (!brandInp.value.trim()) return alert("Enter Company Name first.");
    aiBtn.textContent = "Writing ad...";
    try {
      const res = await fetch(WORKER_URL + "/generate-ad", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ company: brandInp.value.trim(), url: urlInp.value.trim() }) });
      const data = await res.json();
      textInp.value = data.text || (brandInp.value.trim() + " — Trusted global service.");
    } catch (e) {}
    aiBtn.textContent = "✨ Auto-Write Ad Text For Me";
  };

  form.onsubmit = async (ev) => {
    ev.preventDefault();
    const pendingAd = { text: textInp.value.trim(), url: urlInp.value.trim(), logo: logoInp.value.trim(), slot: slotSel.value, months: selectedDur.months };
    localStorage.setItem("we_pending_ad", JSON.stringify(pendingAd));
    const adLinks = {
      video: "https://buy.stripe" + ".com/fZu4gzb9if4oeyCfmn7wA08",
      slot1: "https://buy.stripe" + ".com/fZucN5elubScaim6PR7wA04",
      slot2: "https://buy.stripe" + ".com/eVqdR96T24pK9ei3DF7wA06",
      slot3: "https://buy.stripe" + ".com/28EfZh2CM3lG6267TV7wA05"
    };
    const chosenLink = adLinks[slotSel.value] || STRIPE_AD_LINK;
    const finalUrl = selectedDur.months > 1 ? chosenLink + "?prefilled_promo_code=" + encodeURIComponent(selectedDur.code) : chosenLink;
    window.location.href = finalUrl;
  };

  [brandInp, urlInp, logoInp, logoNote, aiBtn, textInp, slotSel, durLabel, durGrid, totalBox, payBtn].forEach((el) => form.appendChild(el));
  box.append(head, form);
  modal.appendChild(box);
  document.body.appendChild(modal);
}
loadActiveAds();
window.openSponsorModal = openSponsorModal;
window.openVideoAdModal = openVideoAdModal;


  

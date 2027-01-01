document.addEventListener("DOMContentLoaded", () => {
  const resultsArea = document.getElementById("resultsArea");
  const form = document.getElementById("entryForm");
  if (!resultsArea || !form) return;

  // Kreiraj čisti full-screen modal prozor za rezultate
  const modalOverlay = document.createElement("div");
  modalOverlay.id = "weResultsModal";
  modalOverlay.style.cssText = "display:none;position:fixed;inset:0;z-index:99999;background:#f1f5f9;overflow-y:auto;-webkit-overflow-scrolling:touch;";

  const modalHeader = document.createElement("div");
  modalHeader.style.cssText = "position:sticky;top:0;z-index:100000;background:#0f172a;color:#ffffff;padding:12px 14px;box-shadow:0 4px 12px rgba(0,0,0,0.18);";
  modalHeader.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;max-width:860px;margin:0 auto;">
      <div>
        <div style="font-size:0.75rem;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;">WorldEntry Protocol</div>
        <strong id="weModalRouteTitle" style="font-size:0.98rem;color:#ffffff;">Tvoj plan putovanja</strong>
      </div>
      <button type="button" id="weCloseModalBtn" style="background:#ef4444;color:#ffffff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;font-size:0.88rem;cursor:pointer;">✕ Zatvori</button>
    </div>
    <div style="display:flex;gap:6px;overflow-x:auto;padding-top:10px;max-width:860px;margin:0 auto;">
      <button type="button" data-jump="free" style="flex:1;white-space:nowrap;background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:6px 10px;font-size:0.8rem;font-weight:600;cursor:pointer;">📄 Dokumenti</button>
      <button type="button" data-jump="nav" style="flex:1;white-space:nowrap;background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:6px 10px;font-size:0.8rem;font-weight:600;cursor:pointer;">🧭 Navigacija</button>
      <button type="button" data-jump="guide" style="flex:1;white-space:nowrap;background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:6px 10px;font-size:0.8rem;font-weight:600;cursor:pointer;">🔓 Cijeli vodič</button>
      <button type="button" data-jump="sights" style="flex:1;white-space:nowrap;background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:6px 10px;font-size:0.8rem;font-weight:600;cursor:pointer;">📸 Znamenitosti</button>
    </div>
  `;

  const modalBody = document.createElement("div");
  modalBody.style.cssText = "max-width:860px;margin:0 auto;padding:14px 12px 60px;";

  modalOverlay.appendChild(modalHeader);
  modalOverlay.appendChild(modalBody);
  document.body.appendChild(modalOverlay);

  // Premjesti resultsArea unutar novog prozora
  modalBody.appendChild(resultsArea);

  const organizeSections = () => {
    const freeCard = document.getElementById("freeOutput")?.closest(".card");
    const navCard = document.getElementById("navigationCard");
    const paywall = document.getElementById("paywallCard");
    const unlocked = document.getElementById("unlockedCard");
    const sights = document.getElementById("attractionsCard");

    // Logičan redoslijed: 1. Dokumenti -> 2. Navigacija -> 3. Otključavanje/Cijeli vodič -> 4. Znamenitosti
    [freeCard, navCard, paywall, unlocked, sights].forEach((el) => {
      if (el && el.parentNode === resultsArea) {
        resultsArea.appendChild(el);
      }
    });
  };

  // Brzi skok na odabranu sekciju jednim dodirom
  modalHeader.addEventListener("click", (e) => {
    const jumpBtn = e.target.closest("[data-jump]");
    if (!jumpBtn) return;
    const targetMap = {
      free: document.getElementById("freeOutput")?.closest(".card"),
      nav: document.getElementById("navigationCard"),
      guide: document.getElementById("unlockedCard")?.classList.contains("hidden")
        ? document.getElementById("paywallCard")
        : document.getElementById("unlockedCard"),
      sights: document.getElementById("attractionsCard")
    };
    const targetEl = targetMap[jumpBtn.dataset.jump];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  document.getElementById("weCloseModalBtn").addEventListener("click", () => {
    modalOverlay.style.display = "none";
    document.body.style.overflow = "";
  });

  form.addEventListener("submit", () => {
    const destC = (document.getElementById("destCountrySelect")?.value || "").replace(/\s*\(.*?\)\s*/g, "").trim();
    const destCity = (document.getElementById("destCitySelect")?.value || "").trim();
    const titleEl = document.getElementById("weModalRouteTitle");
    if (titleEl) {
      titleEl.textContent = destCity ? `${destCity}, ${destC}` : (destC || "Tvoj plan putovanja");
    }
    resultsArea.classList.remove("hidden");
    modalOverlay.style.display = "block";
    modalOverlay.scrollTop = 0;
    document.body.style.overflow = "hidden";

    setTimeout(organizeSections, 150);
    setTimeout(organizeSections, 900);
    setTimeout(organizeSections, 2000);
  });

  // Lijepo formatiranje teksta u pregledne odlomke
  const formatTextToHtml = (raw) => {
    if (!raw) return "";
    let safe = raw
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    safe = safe.replace(
      /(REQUIRED DOCUMENTS:|ROUTE:|Layovers:|LAYOVERS:|SMOKING:|CUSTOMS:|BORDER & TRANSIT:|STEP-BY-STEP PROTOCOL:|OFFICES & CONTACTS:|IMPORTANT WARNINGS:|HEALTH & VACCINES:)/gi,
      '<div style="margin-top:14px;margin-bottom:6px;font-weight:800;color:#0f172a;font-size:0.95rem;border-bottom:1px solid #e2e8f0;padding-bottom:3px;">$1</div>'
    );

    safe = safe.replace(/\s+(\d+\.)\s+/g, '<br><span style="display:inline-block;margin-top:6px;"><strong>$1</strong> ');
    safe = safe.replace(/\n+/g, "<br>");
    return '<div style="line-height:1.6;color:#1e293b;font-size:0.95rem;">' + safe + "</div>";
  };

  const watchAndFormat = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const apply = () => {
      const txt = el.innerText || el.textContent || "";
      if ((txt.trim() && !el.dataset.formattedText) || el.dataset.lastRaw !== txt) {
        el.dataset.lastRaw = txt;
        el.dataset.formattedText = "1";
        el.innerHTML = formatTextToHtml(txt);
      }
    };
    const obs = new MutationObserver(apply);
    obs.observe(el, { childList: true, characterData: true, subtree: true });
    apply();
  };

  watchAndFormat("freeOutput");
  watchAndFormat("fullOutput");

  // Pouzdano preuzimanje i dijeljenje vodiča
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("button, a");
    if (!btn) return;
    const label = (btn.innerText || btn.textContent || "").toLowerCase();
    const id = (btn.id || "").toLowerCase();

    if (id.includes("unlock") || label.includes("unlock") || label.includes("otključaj") || label.includes("otkljucaj")) {
      return;
    }

    if (
      id.includes("download") ||
      id.includes("pdf") ||
      id.includes("offline") ||
      label.includes("download") ||
      label.includes("save") ||
      label.includes("spremi") ||
      label.includes("preuzmi") ||
      label.includes("izvanmrežno")
    ) {
      e.preventDefault();
      e.stopImmediatePropagation();

      const freeTxt = document.getElementById("freeOutput")?.innerText || "";
      const fullTxt = document.getElementById("fullOutput")?.innerText || "";
      const combined = ["WORLDENTRY TRAVEL & ENTRY GUIDE", "===============================", freeTxt, fullTxt]
        .filter((s) => s && s.trim().length > 0)
        .join("\n\n");

      if (!combined.trim()) {
        alert("Please search a route first before saving the guide.");
        return;
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(combined).catch(() => {});
      }

      try {
        const file = new File([combined], "WorldEntry-Guide.txt", { type: "text/plain" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: "WorldEntry Travel Guide",
            files: [file]
          });
          return;
        }
      } catch (err) {}

      try {
        const dataUrl = "data:text/plain;charset=utf-8," + encodeURIComponent(combined);
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = "WorldEntry-Guide.txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (err) {}

      alert("Guide saved & copied! You can also paste it directly into WhatsApp, Notes, or Email.");
    }
  }, true);
});
document.addEventListener("DOMContentLoaded", () => {
  const getToolLink = (keyword, fallback) => {
    const found = Array.from(document.querySelectorAll("a[href]")).find((a) => a.href.includes(keyword));
    return found ? found.href : fallback;
  };
  let rotateTick = 0;
  const renderRotatingAds = () => {
    const cvUrl = getToolLink("seafarer", "https://" + "seafarer-cv." + "pages.dev/");
    const cbtUrl = getToolLink("maritime-cbt", "https://" + "maritime-cbt-ai." + "pages.dev/");
    const svgNs = "http://" + "www.w3.org/2000/svg";
    const cbtSvgIcon = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="${svgNs}" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#0f172a"/><circle cx="50" cy="50" r="36" fill="none" stroke="#f59e0b" stroke-width="5"/><text x="50" y="66" font-size="48" text-anchor="middle" fill="#ffffff">⚓</text></svg>`);
    const ads = [
      {
        bg: "linear-gradient(135deg,#0f172a 0%,#1d4ed8 100%)",
        border: "#60a5fa",
        shadow: "rgba(29,78,216,0.25)",
        labelColor: "#93c5fd",
        url: cvUrl,
        img: "/icon-cv.png.jpg",
        title: "Seafarer CV AI",
        desc: "Create a Professional Maritime & Offshore CV in 60 seconds",
        descColor: "#dbeafe",
        btnBg: "#f59e0b",
        btnColor: "#0f172a"
      },
      {
        bg: "linear-gradient(135deg,#450a0a 0%,#991b1b 100%)",
        border: "#f87171",
        shadow: "rgba(153,27,27,0.25)",
        labelColor: "#fecaca",
        url: cbtUrl,
        img: cbtSvgIcon,
        title: "Maritime Training & CBT AI",
        desc: "Practice Deck & Engine Exam Questions Anywhere",
        descColor: "#fee2e2",
        btnBg: "#ffffff",
        btnColor: "#7f1d1d"
      }
    ];
    const boxes = document.querySelectorAll(".sponsor-box");
    boxes.forEach((box, idx) => {
      const txt = box.textContent || "";
      const isDefaultPlaceholder = /Your Ad Could Be Here|Vaš oglas bi mogao biti ovdje|Ovo može biti vaša reklama/i.test(txt);
      if (!isDefaultPlaceholder && box.dataset.rotatorActive !== "1") return;
      const adKey = String((idx + rotateTick) % ads.length);
      if (box.dataset.currentAdKey === adKey) return;
      const ad = ads[(idx + rotateTick) % ads.length];
      box.dataset.rotatorActive = "1";
      box.dataset.currentAdKey = adKey;
      box.style.cssText = `background:${ad.bg};color:#ffffff;border:1.5px solid ${ad.border};border-radius:14px;padding:12px 14px;box-shadow:0 6px 18px ${ad.shadow};transition:all 0.35s ease;`;
      box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;border-bottom:1px solid rgba(255,255,255,0.15);padding-bottom:7px;">
          <span style="font-size:0.7rem;font-weight:800;letter-spacing:0.8px;color:${ad.labelColor};text-transform:uppercase;">AD • REKLAMA</span>
          <button type="button" onclick="if(typeof openSponsorModal==='function')openSponsorModal()" style="background:#f59e0b;color:#0f172a;border:none;border-radius:8px;padding:6px 12px;font-size:0.82rem;font-weight:800;cursor:pointer;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.25);">📢 Advertise Your Business →</button>
        </div>
        <a href="${ad.url}" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:12px;text-decoration:none;color:#ffffff;text-align:left;">
          <img src="${ad.img}" onerror="this.src='/icon-cv.png.jpg'" alt="${ad.title}" style="width:50px;height:50px;border-radius:12px;object-fit:cover;flex-shrink:0;border:1.5px solid rgba(255,255,255,0.3);">
          <div style="flex:1;line-height:1.3;">
            <strong style="font-size:1rem;display:block;color:#ffffff;">${ad.title}</strong>
            <span style="font-size:0.82rem;color:${ad.descColor};">${ad.desc}</span>
          </div>
          <span style="background:${ad.btnBg};color:${ad.btnColor};font-weight:800;font-size:0.82rem;padding:8px 12px;border-radius:9px;white-space:nowrap;">Open →</span>
        </a>`;
    });

    document.querySelectorAll("select").forEach((sel) => {
      if (sel.dataset.visualCardsBuilt === "1") return;
      const opts = Array.from(sel.options);
      if (!opts.some((o) => o.text.includes("79")) || !opts.some((o) => o.text.includes("49"))) return;
      sel.dataset.visualCardsBuilt = "1";
      sel.style.display = "none";

      const planMeta = [
        { match: "79", price: "€79", title: "Top of Page (Seen First)", desc: "Shown right at the top when 100% of users open the app (30 days)", badge: "MOST VISIBLE" },
        { match: "99", price: "€99", title: "Inside Travel Results", desc: "Shown directly between required documents & travel guides (30 days)", badge: "HIGHEST CLICKS" },
        { match: "49", price: "€49", title: "Bottom of Page", desc: "Shown below the community chat on every visit (30 days)", badge: "STARTER" }
      ];

      const wrap = document.createElement("div");
      wrap.style.cssText = "display:flex;flex-direction:column;gap:8px;margin:8px 0 12px 0;text-align:left;";

      const cards = [];
      planMeta.forEach((meta) => {
        const opt = opts.find((o) => o.text.includes(meta.match));
        if (!opt) return;
        const card = document.createElement("div");
        card.style.cssText = "border:2px solid #cbd5e1;border-radius:10px;padding:10px 12px;cursor:pointer;background:#f8fafc;transition:all 0.2s;";
        card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
            <strong style="font-size:0.92rem;color:#0f172a;">${meta.title} <span style="font-size:0.65rem;background:#e2e8f0;color:#334155;padding:2px 6px;border-radius:4px;margin-left:4px;">${meta.badge}</span></strong>
            <span style="font-weight:800;font-size:1rem;color:#059669;">${meta.price}</span>
          </div>
          <div style="font-size:0.78rem;color:#475569;line-height:1.3;">${meta.desc}</div>`;
        card.onclick = () => {
          sel.value = opt.value;
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          cards.forEach((c) => {
            c.style.borderColor = "#cbd5e1";
            c.style.background = "#f8fafc";
          });
          card.style.borderColor = "#059669";
          card.style.background = "#ecfdf5";
        };
        cards.push(card);
        wrap.appendChild(card);
      });

      sel.parentNode.insertBefore(wrap, sel);
      if (cards[0]) cards[0].click();
    });

    const resultBox = document.getElementById("resultOutput") || document.querySelector(".result-card, #guideContent, #outputSection");
    if (resultBox && resultBox.innerHTML.trim().length > 120 && !document.getElementById("travelEssentialsBox")) {
      const airaloUrl = "https://" + "www.airalo." + "com/";
      const holaflyUrl = "https://" + "esim.holafly." + "com/";
      const vintricaUrl = "https://" + "www.vintrica." + "com/";
      const etollsUrl = "https://" + "www.etolls." + "eu/";
      const box = document.createElement("div");
      box.id = "travelEssentialsBox";
      box.style.cssText = "margin:16px 0;padding:14px;border-radius:14px;background:linear-gradient(135deg,#f0f9ff 0%,#e0f2fe 100%);border:1.5px solid #7dd3fc;text-align:left;";
      box.innerHTML = `<div style="font-weight:800;font-size:0.95rem;color:#0369a1;margin-bottom:4px;">📶 Travel eSIM &amp; 🛣️ Highway Vignettes</div>
        <div style="font-size:0.8rem;color:#0c4a6e;margin-bottom:10px;">Avoid roaming fees abroad or buy your official digital road vignette before crossing the border:</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
          <a href="${airaloUrl}" target="_blank" rel="noopener" style="display:block;text-align:center;background:#0284c7;color:#ffffff;font-weight:700;font-size:0.82rem;padding:9px 8px;border-radius:9px;text-decoration:none;">📶 Buy Global eSIM (Airalo)</a>
          <a href="${holaflyUrl}" target="_blank" rel="noopener" style="display:block;text-align:center;background:#0f172a;color:#ffffff;font-weight:700;font-size:0.82rem;padding:9px 8px;border-radius:9px;text-decoration:none;">🌐 Unlimited eSIM (Holafly)</a>
          <a href="${vintricaUrl}" target="_blank" rel="noopener" style="display:block;text-align:center;background:#059669;color:#ffffff;font-weight:700;font-size:0.82rem;padding:9px 8px;border-radius:9px;text-decoration:none;">🛣️ EU E-Vignettes (Vintrica)</a>
          <a href="${etollsUrl}" target="_blank" rel="noopener" style="display:block;text-align:center;background:#d97706;color:#ffffff;font-weight:700;font-size:0.82rem;padding:9px 8px;border-radius:9px;text-decoration:none;">🚛 Road Tolls &amp; Vignettes</a>
        </div>
        <div style="background:#fef3c7;border:1px solid #f59e0b;border-radius:9px;padding:8px 10px;font-size:0.78rem;color:#78350f;line-height:1.35;">
          <strong>🇭🇷 Croatia Motorway Alert (2027):</strong> Croatia has no classic time-based vignette. From <strong>1 March 2027</strong>, toll booths are replaced by barrier-free electronic tolling (<strong>Crolibertas</strong>) — cars (&le;3.5t) must register their license plate + payment method or use ENC, while trucks (&gt;3.5t) require ENC. Driving unregistered carries a €120+ penalty.
        </div>`;
      resultBox.appendChild(box);
    }
  };
  setInterval(renderRotatingAds, 600);
  setInterval(() => {
    rotateTick++;
  }, 6000);
});

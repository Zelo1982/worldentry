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
  const cvUrl = "https://" + "seafarer-cv-ai." + "pages.dev/";
  const cbtUrl = "https://" + "maritime-cbt-ai." + "pages.dev/";
  const enhanceAdBanners = () => {
    const boxes = document.querySelectorAll(".sponsor-box");
    boxes.forEach((box, idx) => {
      const txt = box.textContent || "";
      const isDefaultPlaceholder = /Your Ad Could Be Here|Vaš oglas bi mogao biti ovdje|Ovo može biti vaša reklama/i.test(txt);
      if (!isDefaultPlaceholder || box.dataset.customAdApplied) return;
      if (idx === 0) {
        box.dataset.customAdApplied = "1";
        box.innerHTML = `<div class="sponsor-label">FEATURED • SPONSORED</div>
          <a href="${cvUrl}" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:12px;text-decoration:none;color:inherit;text-align:left;padding-top:4px;">
            <img src="/icon-cv.png.jpg" alt="Seafarer CV AI" style="width:46px;height:46px;border-radius:10px;object-fit:cover;flex-shrink:0;box-shadow:0 2px 6px rgba(0,0,0,0.2);">
            <div style="flex:1;line-height:1.35;"><strong>Seafarer CV AI</strong><br><span style="font-size:0.86rem;opacity:0.9;">Build a Professional Maritime &amp; Offshore CV in 60s →</span></div>
          </a>`;
      } else if (idx === 1) {
        box.dataset.customAdApplied = "1";
        box.innerHTML = `<div class="sponsor-label">FEATURED • SPONSORED</div>
          <a href="${cbtUrl}" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:12px;text-decoration:none;color:inherit;text-align:left;padding-top:4px;">
            <img src="${cbtUrl}icon.png" onerror="this.src='/icon-cv.png.jpg'" alt="Maritime CBT AI" style="width:46px;height:46px;border-radius:10px;object-fit:cover;flex-shrink:0;box-shadow:0 2px 6px rgba(0,0,0,0.2);">
            <div style="flex:1;line-height:1.35;"><strong>Maritime Training &amp; CBT AI</strong><br><span style="font-size:0.86rem;opacity:0.9;">Practice Deck &amp; Engine Knowledge Anywhere →</span></div>
          </a>`;
      }
    });
  };
  setInterval(enhanceAdBanners, 700);
});

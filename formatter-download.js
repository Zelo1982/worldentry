document.addEventListener("DOMContentLoaded", () => {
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

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button, a");
    if (!btn) return;
    const label = (btn.innerText || btn.textContent || "").toLowerCase();
    const id = (btn.id || "").toLowerCase();

    if (id.includes("unlock") || label.includes("unlock") || label.includes("otključaj") || label.includes("otkljucaj")) {
      return;
    }

    if (id.includes("download") || id.includes("pdf") || label.includes("download") || label.includes("save offline") || label.includes("preuzmi")) {
      e.preventDefault();
      e.stopImmediatePropagation();

      const freeTxt = document.getElementById("freeOutput")?.innerText || "";
      const fullTxt = document.getElementById("fullOutput")?.innerText || "";
      const combined = ["WORLDENTRY TRAVEL & ENTRY GUIDE", "===============================", freeTxt, fullTxt]
        .filter((s) => s && s.trim().length > 0)
        .join("\n\n");

      if (!combined.trim()) return;

      const isInAppBrowser = /FBAN|FBAV|Instagram|Messenger|WhatsApp|Line|Snapchat/i.test(navigator.userAgent);

      if (!isInAppBrowser) {
        try {
          const blob = new Blob([combined], { type: "text/plain;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "WorldEntry-Guide.txt";
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }, 500);
        } catch (err) {}
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(combined).catch(() => {});
      }

      alert(
        isInAppBrowser
          ? "Guide copied to clipboard! (Messenger/WhatsApp blocks direct file downloads — paste directly into Notes/WhatsApp)."
          : "Guide downloaded (WorldEntry-Guide.txt) and copied to clipboard!"
      );
    }
  }, true);
});

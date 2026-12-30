if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
});

document.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector(".hero");
  if (hero && !document.getElementById("installPwaBtn")) {
    const bar = document.createElement("div");
    bar.style.cssText = "margin-top:12px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;";
    const instBtn = document.createElement("button");
    instBtn.id = "installPwaBtn";
    instBtn.type = "button";
    instBtn.textContent = "📲 Install App (Works Offline in Airplane)";
    instBtn.style.cssText = "background:#0f172a;color:#fff;border:none;padding:9px 16px;border-radius:8px;font-weight:600;cursor:pointer;font-size:0.86rem;";
    instBtn.onclick = async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
      } else {
        alert("To install WorldEntry for offline airplane mode:\n• Android Chrome: tap ⋮ menu -> 'Install app' or 'Add to Home screen'\n• iPhone Safari: tap Share icon -> 'Add to Home Screen'");
      }
    };
    bar.appendChild(instBtn);
    hero.appendChild(bar);
  }
});

window.addEventListener("offline", () => {
  const note = document.createElement("div");
  note.id = "offlineBanner";
  note.style.cssText = "background:#fef3c7;color:#92400e;padding:8px 12px;text-align:center;font-weight:600;font-size:0.85rem;";
  note.textContent = "✈️ Airplane / Offline Mode Active — Saved Guides & Offline Toolkit Ready";
  if (!document.getElementById("offlineBanner")) document.body.prepend(note);
});

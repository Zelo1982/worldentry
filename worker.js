export default {
  async fetch(request, env, ctx) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);

    if (url.pathname === "/chat" && request.method === "GET") {
      const s = env.CHAT_KV ? await env.CHAT_KV.get("messages") : null;
      return new Response(JSON.stringify({ messages: s ? JSON.parse(s) : [] }), { headers: { ...cors, "Content-Type": "application/json" } });
    }

    if (url.pathname === "/chat" && request.method === "POST") {
      const d = await request.json();
      const nick = String(d.nick || "Traveler").slice(0, 30);
      const text = String(d.text || "").trim().slice(0, 500);
      if (!text) return new Response(JSON.stringify({ ok: false }), { status: 400, headers: cors });
      const msg = { nick, text, time: new Date().toISOString() };
      if (env.CHAT_KV) {
        const s = await env.CHAT_KV.get("messages");
        const arr = s ? JSON.parse(s) : [];
        arr.push(msg);
        await env.CHAT_KV.put("messages", JSON.stringify(arr.slice(-200)));
      }
      ctx.waitUntil(fetch("https://" + "ntfy" + ".sh/worldentry_live_982", { method: "POST", headers: { Title: "Chat: " + nick }, body: text }).catch(() => {}));
      return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, "Content-Type": "application/json" } });
    }

    if (url.pathname === "/ask-ai" && request.method === "POST") {
      try {
        const b = await request.json();
        const q = String(b.question || "").trim().slice(0, 400);
        const lang = String(b.language || "en");
        const ans = await askGemini(env.GEMINI_API_KEY, `You are WorldEntry AI Assistant. Write in natural, grammatically correct language "${lang}". Answer directly and concisely: ${q}`, false);
        return new Response(JSON.stringify({ answer: ans || "Please try asking again in a few seconds." }), { headers: { ...cors, "Content-Type": "application/json" } });
      } catch (e) {
        return new Response(JSON.stringify({ answer: "Notice: " + e.message }), { headers: { ...cors, "Content-Type": "application/json" } });
      }
    }

    if (url.pathname === "/ads" && request.method === "GET") {
      const ads = env.CHAT_KV ? {
        slot1: await env.CHAT_KV.get("ad_slot1", { type: "json" }),
        slot2: await env.CHAT_KV.get("ad_slot2", { type: "json" }),
        slot3: await env.CHAT_KV.get("ad_slot3", { type: "json" })
      } : {};
      return new Response(JSON.stringify(ads), { headers: { ...cors, "Content-Type": "application/json" } });
    }

    if (url.pathname === "/generate-ad" && request.method === "POST") {
      const b = await request.json();
      const txt = await askGemini(env.GEMINI_API_KEY, `Write ONE short banner ad (max 135 chars, no quotes) for "${b.company}" (${b.url}) for travelers & seafarers.`, false);
      return new Response(JSON.stringify({ text: txt.slice(0, 150) }), { headers: { ...cors, "Content-Type": "application/json" } });
    }

    if (url.pathname === "/ads" && request.method === "POST") {
      const b = await request.json();
      if (env.CHAT_KV && b.text) {
        await env.CHAT_KV.put("ad_" + (b.slot || "slot1"), JSON.stringify({ text: String(b.text).slice(0, 160), url: String(b.url || "#").slice(0, 250) }), { expirationTtl: 2592000 });
      }
      return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, "Content-Type": "application/json" } });
    }

    if (request.method !== "POST") return new Response(JSON.stringify({ status: "WorldEntry API Active" }), { headers: { ...cors, "Content-Type": "application/json" } });

    try {
            const b = await request.json();
      const flightInfo = b.flight ? `User HAS transport/flight: "${b.flight}". Give duration, transfer, transit visa & smoking zones.` : `User has NO ticket yet. Explain transport options (flights/layovers/ferries/car) & transit rules.`;
      const moveRule = (b.purpose || "").includes("relocation") || (b.purpose || "").includes("work") || (b.purpose || "").includes("study")
        ? `CRITICAL FOCUS ON RELOCATION/LONG-TERM STAY: Detail address registration (municipality/police), Tax ID/SSN, local bank account, health insurance, driver's license exchange, moving household goods/pets customs, and family reunification papers.`
        : `Focus on border entry papers, exact visa/ESTA/eTA rules, transit connections, smoking zones, and customs limits.`;
      const prompt = `You are WorldEntry. Write in natural, fluent, grammatically accurate language "${b.language || "en"}". From: "${b.origin}" -> To: "${b.destination}" | Purpose: "${b.purpose}". ${flightInfo} ${moveRule} Return ONLY valid JSON with keys: "riskLevel" (""|"warn"|"danger"), "securityAlert" (war/piracy alert), "freePreview" (EXACT PAPERS NEEDED, TRANSPORT & ENTRY / RELOCATION CHECKLIST, CUSTOMS & BANS), "fullProtocol" (STEP-BY-STEP INSTITUTIONS IN ORDER before & after arrival including address registration, tax ID, bank & health insurance, READY-TO-SIGN LETTER TEMPLATE), "emergencyCard" (Police, Ambulance, Port/Coast Guard numbers + Embassy), "downloadForms" (array of [{"name":"...","url":"https://..."}]).`;

      const raw = await askGemini(env.GEMINI_API_KEY, prompt, true);
      return new Response(raw.replace(/```json/gi, "").replace(/```/g, "").trim(), { headers: { ...cors, "Content-Type": "application/json" } });
    } catch (err) {
      return new Response(JSON.stringify({ riskLevel: "warn", securityAlert: err.message, freePreview: "", fullProtocol: "", emergencyCard: "", downloadForms: [] }), { headers: { ...cors, "Content-Type": "application/json" } });
    }
  }
};

async function askGemini(apiKey, prompt, isJson) {
  const models = ["gemini-3.5-flash-lite", "gemini-2.5-flash-lite", "gemini-3-flash-preview"];
  for (const m of models) {
    const u = "https://" + "generativelanguage.googleapis" + ".com/v1beta/models/" + m + ":generateContent?key=" + apiKey;
    const r = await fetch(u, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: isJson ? { temperature: 0.2, responseMimeType: "application/json" } : { temperature: 0.3 } })
    });
    const d = await r.json();
    if (r.ok && !d.error) return d?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  }
  return isJson ? '{"riskLevel":"warn","securityAlert":"Temporary load, try again.","freePreview":"","fullProtocol":"","emergencyCard":"","downloadForms":[]}' : "Temporary server load, please ask again in a few seconds.";
}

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
        const ctxInfo = b.context ? ` User's currently selected trip context: [${b.context}].` : "";
        const lang = String(b.language || "en");
        const ans = await askGemini(env.GEMINI_API_KEY, `You are WorldEntry AI Assistant. Write in natural, grammatically correct language "${lang}".${ctxInfo} Answer directly, practically, and concisely: ${q}`, false);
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
      const mode = b.transport || "airplane";
      const extra = b.flight ? `Extra details: "${b.flight}".` : "";
      const modeRule = mode === "car"
        ? `TRANSPORT IS CAR/VAN: Detail highway vignettes/tolls, international driver's license, Green Card insurance, border crossings, car registration/import if moving, and vehicle customs.`
        : mode === "train_bus"
        ? `TRANSPORT IS TRAIN/BUS: Detail rail/bus connections, border passport checks on board, luggage rules, and station transit.`
        : mode === "ship_ferry"
        ? `TRANSPORT IS SHIP/FERRY/MARITIME: Detail port entry, ferry/vehicle boarding, Seaman's Book/OKTB/Shore Pass if crew, and maritime customs.`
        : mode === "best_option"
        ? `Compare the best transport modes (airplane, car, train, or ferry) for this route with durations and rules.`
        : `TRANSPORT IS AIRPLANE: Detail exact number of flights/layovers, terminal transfers, transit visa rules, and airport smoking zones.`;
            const planRule = (b.purpose || "") === "refugee"
        ? `HUMANITARIAN / REFUGEE / TEMPORARY PROTECTION FOCUS: Detail border entry even without full passport, exact registration offices (Police/Ministry of Interior, Red Cross, UNHCR, Social Welfare), Temporary Protection / Asylum ID card, immediate right to work without work permit, free healthcare registration, school/kindergarten enrollment for children, housing & financial aid.`
        : (b.purpose || "").includes("relocation") || (b.purpose || "").includes("work") || (b.purpose || "").includes("study") || (b.purpose || "").includes("nomad")
        ? `LONG-TERM / RELOCATION FOCUS: Detail residence registration (municipality/police), Tax ID/SSN, local bank account, health insurance, driver's license exchange, moving personal belongings/pets customs, and permit steps.`
        : `ENTRY / CREW FOCUS: Detail exact passport validity, visa/ESTA/eTA/Seaman's Book/OKTB requirements, and strict customs/cash/cigarette bans.`;

      const prompt = `You are WorldEntry. Write in natural, fluent, grammatically accurate language "${b.language || "en"}". Origin/Passport: "${b.origin}" -> Destination: "${b.destination}" | Plan: "${b.purpose}" | Transport: "${mode}". ${extra} ${modeRule} ${planRule} Return ONLY valid JSON with keys: "riskLevel" (""|"warn"|"danger"), "securityAlert" (war/piracy alert), "freePreview" (EXACT PAPERS NEEDED, ROUTE & TRANSPORT GUIDE, CUSTOMS & BANS), "fullProtocol" (STEP-BY-STEP INSTITUTIONS IN ORDER before & after arrival, READY-TO-SIGN LETTER TEMPLATE), "emergencyCard" (Police, Ambulance, Port/Roadside assistance numbers + Embassy), "downloadForms" (array of [{"name":"...","url":"https://..."}]).`;
           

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

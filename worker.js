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
      const DEFAULTS = {
        ad_slot1: "🚢 Seafarer CV AI — Build a Professional Maritime & Offshore CV in 60s: https://" + "seafarer-cv-ai." + "pages.dev/",
        ad_slot2: "⚓ Maritime Training AI — Practice Deck & Engine Knowledge Anywhere: https://" + "maritime-cbt-ai." + "pages.dev/",
        ad_slot3: "📢 Feature your Crewing Agency, Logistics or Travel Brand here (from €49 / 30 days)"
      };
      const pickActive = async (slotKey) => {
        if (!env.CHAT_KV) return DEFAULTS[slotKey] || null;
        const raw = await env.CHAT_KV.get(slotKey);
        if (!raw) return DEFAULTS[slotKey] || null;
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const active = parsed.filter((ad) => !ad.expires || Date.now() < ad.expires);
            if (!active.length) return DEFAULTS[slotKey] || null;
            const chosen = active[Math.floor(Math.random() * active.length)];
            return chosen.text || DEFAULTS[slotKey] || null;
          }
          return raw;
        } catch (e) {
          return raw;
        }
      };
      const ads = {
        slot1: await pickActive("ad_slot1"),
        slot2: await pickActive("ad_slot2"),
        slot3: await pickActive("ad_slot3")
      };
      return new Response(JSON.stringify(ads), { headers: { ...cors, "Content-Type": "application/json" } });
    }

    if (url.pathname === "/generate-ad" && request.method === "POST") {
      const b = await request.json();
      const txt = await askGemini(env.GEMINI_API_KEY, `Write a catchy 1-sentence ad (max 110 chars) with link for: ${b.company || ""} - ${b.offer || ""} (${b.url || ""})`);
      return new Response(JSON.stringify({ text: txt }), { headers: { ...cors, "Content-Type": "application/json" } });
    }

    if (url.pathname === "/ads" && request.method === "POST") {
      const b = await request.json();
      if (env.CHAT_KV && b.text) {
        const key = "ad_" + (b.slot || "slot1");
        const existingRaw = await env.CHAT_KV.get(key);
        let list = [];
        try {
          const parsed = existingRaw ? JSON.parse(existingRaw) : [];
          list = Array.isArray(parsed) ? parsed.filter((ad) => !ad.expires || Date.now() < ad.expires) : (existingRaw ? [{ text: existingRaw }] : []);
        } catch (e) {
          list = existingRaw ? [{ text: existingRaw }] : [];
        }
                const months = Math.max(1, Math.min(12, Number(b.months) || 1));
        list.push({
          text: String(b.text).trim().slice(0, 150),
          url: b.url ? String(b.url).trim().slice(0, 300) : "",
          logo: b.logo ? String(b.logo).trim().slice(0, 400) : "",
          expires: Date.now() + months * 30 * 24 * 60 * 60 * 1000
        });

        await env.CHAT_KV.put(key, JSON.stringify(list));
        ctx.waitUntil(fetch("https://" + "ntfy.sh/worldentry_admin_982", {
          method: "POST",
          body: `Nova REKLAMA aktivirana (${b.slot || "slot1"}, 30 dana): ${b.text}`
        }));
      }
      return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, "Content-Type": "application/json" } });
    }


    if (request.method !== "POST") return new Response(JSON.stringify({ status: "WorldEntry API Active" }), { headers: { ...cors, "Content-Type": "application/json" } });

    try {
             const b = await request.json();
      const mode = b.transport || "airplane";
      const extra = b.flight ? `Extra details: "${b.flight}".` : "";
              const modeRule = mode === "truck"
        ? `TRANSPORT IS COMMERCIAL TRUCK / HGV (KAMION): DO NOT mention airplanes, flights, or airports. Detail exact commercial freight border crossings, CMR consignment note, digital tachograph rules, axle weight/height limits, highway tolls/vignettes (e.g., ENP, HU-GO, GO-Box), weekend/holiday HGV driving bans, and mandatory customs clearance terminals.`
        : mode === "car"
        ? `TRANSPORT IS CAR / VAN: DO NOT mention airplanes, flights, or airports. Detail exact highway route, border crossings, vehicle registration, Green Card insurance, vignettes/tolls, and mandatory car safety equipment.`
        : mode === "train_bus"
        ? `TRANSPORT IS TRAIN / BUS: DO NOT mention airplanes, flights, or airports. Detail international rail/bus operators, main stations, border passport checks on board, and luggage rules.`
        : mode === "ship_ferry"
        ? `TRANSPORT IS SHIP / FERRY / MARITIME: DO NOT mention airplanes unless connecting to port. Detail ferry operators, departure/arrival ports, vehicle/passenger check-in, and maritime customs.`
        : mode === "best_option"
        ? `Compare the best transport modes (Plane vs Car/Truck vs Train/Bus) for this route with approximate durations and border rules.`
        : `TRANSPORT IS AIRPLANE: Detail direct/connecting flight options, layovers, airport terminals, baggage rules, and airport smoking zones.`;
          
                       const planRule = (b.purpose || "") === "business"
        ? `BUSINESS / OFFICIAL TRIP FOCUS: Detail business invitation letter / company travel order (putni nalog), commercial sample customs rules, short-term business visa/visa-free limits, and tax/per-diem compliance.`
        : (b.purpose || "").includes("humanitarian") || (b.purpose || "") === "refugee"

        ? `HUMANITARIAN / REFUGEE / TEMPORARY PROTECTION FOCUS: Give an exhaustive step-by-step chronological guide: 1) Border entry even without full passport, 2) Police/Ministry of Interior registration (exact forms & instant certificate), 3) Tax ID (OIB/TIN) & Bank account, 4) Health Insurance (HZZO/state health - exact police paper needed & deadlines), 5) Right to work without work permit, 6) School/kindergarten enrollment, Social Welfare financial/housing aid, and Red Cross/UNHCR support.`
        : (b.purpose || "") === "minor_study"
        ? `UNACCOMPANIED MINOR / CHILD STUDYING ALONE FOCUS: Detail mandatory legal guardian appointment (Social Welfare Center / Centar za socijalnu skrb) even when guardian has no temporary residence yet, notarized/apostilled parental consent, temporary residence permit for minor schooling, school enrollment, and mandatory health insurance steps in strict chronological order.`
        : (b.purpose || "") === "marriage"
        ? `MARRIAGE / FAMILY REUNIFICATION FOCUS: Detail marriage certificate apostille/translation, proof of housing & financial means, criminal record check, Police residence permit for family reunification, Tax ID, health insurance, and right to work.`
        : (b.purpose || "").includes("relocation") || (b.purpose || "").includes("work") || (b.purpose || "").includes("study") || (b.purpose || "").includes("nomad")
        ? `LONG-TERM / RELOCATION FOCUS: Give a strict chronological step-by-step guide: 1) Police/Municipality residence registration, 2) Tax ID/SSN, 3) Local bank account, 4) Health insurance registration & deadlines, 5) Driver's license exchange, moving personal belongings/pets customs, and permit steps.`
        : `ENTRY / CREW FOCUS: Detail exact passport validity, visa/ESTA/eTA/Seaman's Book/OKTB requirements, and strict customs/cash/cigarette bans.`;
      const prompt = `You are WorldEntry. Write in natural, fluent, grammatically accurate language "${b.language || "en"}". Origin/Passport: "${b.origin}" -> Destination: "${b.destination}" | Plan: "${b.purpose}" | Transport: "${mode}". ${extra} ${modeRule} ${planRule} Be thorough, practical, and specific about which office to visit FIRST, SECOND, THIRD and which exact paper from office #1 is needed for office #2. Return ONLY valid JSON with keys: "riskLevel" (""|"warn"|"danger"), "securityAlert" (war/piracy alert), "freePreview" (EXACT PAPERS NEEDED, ROUTE & TRANSPORT GUIDE, CUSTOMS & BANS), "fullProtocol" (DETAILED CHRONOLOGICAL STEP-BY-STEP INSTITUTIONS IN ORDER: Police, Tax ID, Bank, Health Insurance, Social Welfare/Guardianship/School/Work, READY-TO-SIGN LETTER/CONSENT TEMPLATE), "emergencyCard" (Police, Ambulance, Social Welfare/Port/Roadside numbers + Embassy), "downloadForms" (array of [{"name":"...","url":"ONLY official root domain like https://mup.gov.hr or https://gov.hr - NEVER guess deep PDF file paths"}]).`;


      const raw = await askGemini(env.GEMINI_API_KEY, prompt, true);
            ctx.waitUntil(fetch("https://" + "ntfy.sh/worldentry_admin_982", { method: "POST", body: `Nova pretraga: ${b.origin || "?"} -> ${b.destination || "?"} (${mode}, ${b.purpose || "-"})` }));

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

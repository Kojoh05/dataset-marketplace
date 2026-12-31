// KOJOH: create a Razorpay order for a paid dataset.
// Secrets needed (Supabase dashboard > Edge Functions > Secrets): RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
// Reward rules. Price never drops below the project's first-purchase offer price (datasets.price).
const MEMBER_PCT = 20; // Practice pass (30 days or longer): % off the offer price
// Practice passes (time passes, no auto-renew).
const PASSES: Record<string, { days: number; price: number; label: string }> = {
  "7": { days: 7, price: 45, label: "KOJOH Practice pass, 7 days" },
  "30": { days: 30, price: 199, label: "KOJOH Practice pass, 30 days" },
  "90": { days: 90, price: 499, label: "KOJOH Practice pass, 90 days" },
  "365": { days: 365, price: 1499, label: "KOJOH Practice pass, 1 year" },
};

const SKIP_PRICE = 99; // pay to skip straight to the next Practice level
const LEVELS = ["beginner", "intermediate", "hard"];

// India pays in rupees, every other country in US dollars. Same scale as theme.js: Rs 49 = $5, 99 = $10, 149 = $15, 249 = $25.
// Amounts are in the smallest unit (paise or cents). INR_PER_USD is only for the rupee value saved in our own records.
const INR_PER_USD = 95;
const usd = (inr: number) => inr > 0 ? Math.max(1, Math.round((inr + 1) / 10)) : 0;
// During a sale the dollar price drops by the same share as the rupee price.
const usdOf = (price: number, pre: number) => pre > price && price > 0 ? usd(pre) * Math.round(price / pre * 20) / 20 : usd(price);

async function inIndia(req: Request, admin: any, userId: string, said: unknown): Promise<boolean> {
  const cc = (req.headers.get("cf-ipcountry") ?? "").toUpperCase();   // the connection's country, when the platform sends it
  if (/^[A-Z]{2}$/.test(cc) && cc !== "XX") return cc === "IN";
  const page = String(said ?? "").toUpperCase();                      // else what the page worked out
  if (/^[A-Z]{2}$/.test(page)) return page === "IN";
  const { data } = await admin.from("profiles").select("country").eq("id", userId).maybeSingle();
  return !data?.country || /^(in|india)$/i.test(String(data.country).trim());
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const keyId = Deno.env.get("RAZORPAY_KEY_ID");
    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET");
    if (!keyId || !keySecret) return json({ error: "Payments are not configured yet." }, 500);

    const userClient = createClient(url, anon, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: "Please sign in again." }, 401);

    const { dataset_id, code, quote, pass, skip, country } = await req.json();
    const admin = createClient(url, service);
    const india = await inIndia(req, admin, user.id, country);
    const currency = india ? "INR" : "USD";
    const flat = (inr: number) => (india ? inr : usd(inr)) * 100;     // a fixed price in the smallest unit
    // What goes in our payments table: always a rupee value, so earnings add up. The real dollar amount is kept in meta.
    const book = (amount: number, meta: Record<string, unknown> | null) => india
      ? { amount_paise: amount, ...(meta ? { meta } : {}) }
      : { amount_paise: Math.round(amount * INR_PER_USD), currency: "USD", meta: { ...(meta || {}), usd_cents: amount } };
    const orderError = (o: any) => india ? (o?.error?.description ?? "Could not create the order.")
      : "Card payments from outside India are not available right now. Nothing was charged. Please write to us from the Contact page and we will help.";

    if (skip && skip.role && skip.level) {
      const role = String(skip.role).replace(/[^a-z0-9-]/g, "").slice(0, 60);
      const level = String(skip.level);
      if (LEVELS.indexOf(level) < 1) return json({ error: "Only Intermediate and Hard can be unlocked." }, 400);
      const { data: pas } = await admin.from("practice_passes").select("expires_at").eq("user_id", user.id).gt("expires_at", new Date().toISOString()).maybeSingle();
      if (!pas) return json({ error: "Skipping a level needs an active Practice pass." }, 400);
      const { data: has } = await admin.from("practice_level_unlocks").select("level").eq("user_id", user.id).eq("role", role).eq("level", level).maybeSingle();
      if (has) return json({ error: "This level is already unlocked." }, 400);
      const amount = flat(SKIP_PRICE);
      if (quote) return json({ quote: true, amount, currency, list_price: amount / 100 });
      const r = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Basic " + btoa(`${keyId}:${keySecret}`) },
        body: JSON.stringify({ amount, currency, receipt: ("kojoh_" + crypto.randomUUID()).slice(0, 40),
                               notes: { user_id: user.id, skip_role: role, skip_level: level } }),
      });
      const o = await r.json();
      if (!r.ok) { console.error("razorpay", currency, JSON.stringify(o)); return json({ error: orderError(o) }, 502); }
      const ins = await admin.from("payments").insert({ user_id: user.id, dataset_id: null, kind: "skip",
        ...book(amount, { role, level, role_title: String(skip.role_title || "").slice(0, 80) }), razorpay_order_id: o.id, status: "created" });
      if (ins.error) return json({ error: ins.error.message }, 500);
      return json({ order_id: o.id, amount, currency, key_id: keyId, title: "KOJOH Practice: unlock " + level + " level", email: user.email });
    }

    if (pass !== undefined && pass !== null && pass !== "") {
      const pl = PASSES[String(pass)];
      if (!pl) return json({ error: "Unknown pass." }, 400);
      const amount = flat(pl.price);
      if (quote) return json({ quote: true, amount, currency, list_price: amount / 100, days: pl.days });
      const r = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Basic " + btoa(`${keyId}:${keySecret}`) },
        body: JSON.stringify({ amount, currency, receipt: ("kojoh_" + crypto.randomUUID()).slice(0, 40),
                               notes: { user_id: user.id, pass_days: String(pl.days) } }),
      });
      const o = await r.json();
      if (!r.ok) { console.error("razorpay", currency, JSON.stringify(o)); return json({ error: orderError(o) }, 502); }
      const ins = await admin.from("payments").insert({ user_id: user.id, dataset_id: null, kind: "pass", pass_days: pl.days,
        ...book(amount, null), razorpay_order_id: o.id, status: "created" });
      if (ins.error) return json({ error: ins.error.message }, 500);
      return json({ order_id: o.id, amount, currency, key_id: keyId, title: pl.label, email: user.email });
    }
    const { data: ds } = await admin.from("datasets").select("id, title, price, is_free, is_published, meta").eq("id", dataset_id).maybeSingle();
    if (!ds || !ds.is_published) return json({ error: "Dataset not found." }, 404);
    if (ds.is_free || Number(ds.price) <= 0) return json({ error: "This dataset is free, no payment needed." }, 400);

    const { data: owned } = await admin.from("purchases").select("id").eq("user_id", user.id).eq("dataset_id", ds.id).maybeSingle();
    if (owned) return json({ owned: true });

    const price = Number(ds.price);
    const mrp = Number((ds as any).meta?.mrp) || 0;
    const unit = india ? price : usdOf(price, Number((ds as any).meta?.pre_sale_price) || 0);   // everyone pays the offer price; MRP is only shown struck through

    // Practice pass (member) discount and one-time reward code: a % off the offer price. They stack.
    const nowIso = new Date().toISOString();
    // Member discount needs a running 30-day-or-longer pass. The 7-day pass unlocks Practice only.
    const { data: longPasses } = await admin.from("payments").select("paid_at, pass_days").eq("user_id", user.id)
      .eq("kind", "pass").eq("status", "paid").gte("pass_days", 30).order("paid_at", { ascending: false }).limit(10);
    const isMember = (longPasses || []).some((x: any) => x.paid_at && new Date(x.paid_at).getTime() + Number(x.pass_days) * 86400000 > Date.now());
    const memberPct = isMember ? MEMBER_PCT : 0;
    // Rupees round to a whole rupee, dollars to a cent.
    const calc = (pct: number) => pct <= 0 ? unit : india ? Math.max(1, Math.round(unit * (100 - pct) / 100)) : Math.max(1, Math.round(unit * (100 - pct)) / 100);

    // One public code for everyone (the home page bar), set in Admin > Import > Discount code.
    // It has no id, because it is not tied to one account and is not used up.
    const { data: ps } = await admin.from("app_settings").select("value").eq("key", "promo_code").maybeSingle();
    const pv: any = ps?.value || {};
    const promoPct = Math.min(50, Math.max(0, Math.round(Number(pv.percent) || 0)));
    const promoOn = pv.on === true && !!pv.code && promoPct > 0 && new Date(pv.ends_at).getTime() > Date.now();
    const promoCode = String(pv.code ?? "").trim().toUpperCase();

    let codeRow: any = null, codeMsg = "";
    const codeIn = String(code ?? "").trim().toUpperCase();
    if (codeIn && promoCode && codeIn === promoCode) {
      if (promoOn) codeRow = { id: null, percent: promoPct, promo: true };
      else codeMsg = "This code has expired.";
    } else if (codeIn) {
      const { data: c } = await admin.from("discount_codes").select("*").eq("code", codeIn).maybeSingle();
      if (!c || c.user_id !== user.id) codeMsg = "That code is not valid for your account.";
      else if (c.redeemed_at) codeMsg = "This code has already been used.";
      else if (new Date(c.expires_at) <= new Date()) codeMsg = "This code has expired.";
      else codeRow = c;
    }
    const afterMember = calc(memberPct);
    let final = codeRow ? calc(memberPct + Number(codeRow.percent)) : afterMember;
    if (codeRow && final >= afterMember) {
      codeMsg = "This project is already at its lowest price, so the code was not needed.";
      codeRow = null; final = afterMember;
    }
    const amount = Math.round(final * 100);
    const money = (n: number) => Math.round(n * 100) / 100;   // no 1.4999999

    if (quote) {
      return json({
        quote: true, amount, currency, list_price: unit, member: isMember, member_pct: memberPct,
        member_saving: money(unit - afterMember), code_ok: !!codeRow, code_pct: codeRow ? Number(codeRow.percent) : 0,
        code_saving: money(afterMember - final), code_msg: codeMsg, first_offer: false, mrp: india ? mrp : usd(mrp),
      });
    }
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Basic " + btoa(`${keyId}:${keySecret}`) },
      body: JSON.stringify({ amount, currency, receipt: ("kojoh_" + crypto.randomUUID()).slice(0, 40),
                             notes: { user_id: user.id, dataset_id: ds.id, dataset: ds.title.slice(0, 200) } }),
    });
    const order = await res.json();
    if (!res.ok) { console.error("razorpay", currency, JSON.stringify(order)); return json({ error: orderError(order) }, 502); }

    const ins = await admin.from("payments").insert({ user_id: user.id, dataset_id: ds.id, ...book(amount, codeRow?.promo ? { promo: promoCode, percent: promoPct } : null), razorpay_order_id: order.id, status: "created",
      discount_code_id: codeRow ? codeRow.id : null, discount_amount: Math.round((unit - final) * (india ? 1 : INR_PER_USD)) });
    if (ins.error) return json({ error: ins.error.message }, 500);

    return json({ order_id: order.id, amount, currency, key_id: keyId, title: ds.title, email: user.email, first_offer: false, code_msg: codeMsg });
  } catch (e) {
    return json({ error: String((e as Error)?.message ?? e) }, 500);
  }
});

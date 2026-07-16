import type { APIRoute } from "astro";
import { z } from "astro:content";
import { getDb, ensureSchema } from "../../lib/db";
import { sendConfirmEmail } from "../../lib/email";
import { ui, defaultLang } from "../../i18n/ui";
import type { Lang } from "../../i18n/utils";

export const prerender = false;

const bodySchema = z.object({
  email: z.string().email(),
  website: z.string().optional(), // honeypot
  lang: z.enum(["pt", "en"]).optional(),
});

// naive in-memory per-IP rate limit — resets on cold start, good enough for a single-node deploy
const hits = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;

function isRateLimited(ip: string) {
  const now = Date.now();
  const timestamps = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  timestamps.push(now);
  hits.set(ip, timestamps);
  return timestamps.length > MAX_PER_WINDOW;
}

export const POST: APIRoute = async ({ request, clientAddress, site }) => {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, message: "Invalid body." }, 400);
  }

  const parsed = bodySchema.safeParse(payload);
  const lang: Lang = (payload as { lang?: Lang })?.lang === "en" ? "en" : defaultLang;
  const t = (key: keyof (typeof ui)[typeof defaultLang]) => ui[lang][key] ?? ui[defaultLang][key];

  if (!parsed.success) {
    return json({ ok: false, message: t("newsletter.form.errorInvalid") }, 400);
  }

  if (parsed.data.website) {
    // honeypot filled -> pretend success, don't tip off the bot
    return json({ ok: true, message: t("newsletter.form.success") }, 200);
  }

  if (isRateLimited(clientAddress ?? "unknown")) {
    return json({ ok: false, message: t("newsletter.form.errorRateLimit") }, 429);
  }

  const email = parsed.data.email.toLowerCase().trim();

  try {
    await ensureSchema();
    const db = getDb();
    const token = crypto.randomUUID();

    const existing = await db.execute({
      sql: "SELECT status FROM subscribers WHERE email = ?",
      args: [email],
    });

    if (existing.rows.length > 0 && existing.rows[0].status === "active") {
      return json({ ok: true, message: t("newsletter.form.alreadyActive") }, 200);
    }

    await db.execute({
      sql: `INSERT INTO subscribers (email, status, token, created_at)
            VALUES (?, 'pending', ?, ?)
            ON CONFLICT(email) DO UPDATE SET token = excluded.token, status = 'pending'`,
      args: [email, token, new Date().toISOString()],
    });

    await sendConfirmEmail(email, token, site?.toString() ?? import.meta.env.SITE_URL ?? "http://localhost:4321");

    return json({ ok: true, message: t("newsletter.form.success") }, 200);
  } catch (err) {
    console.error("subscribe error", err);
    return json({ ok: false, message: t("newsletter.form.errorGeneric") }, 500);
  }
};

function json(body: Record<string, unknown>, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

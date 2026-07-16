import type { APIRoute } from "astro";
import { getDb, ensureSchema } from "../../lib/db";

export const prerender = false;

export const GET: APIRoute = async ({ url, redirect }) => {
  const token = url.searchParams.get("token");

  if (!token) {
    return redirect("/newsletter?error=missing_token", 302);
  }

  try {
    await ensureSchema();
    const db = getDb();

    const result = await db.execute({
      sql: "SELECT email, status FROM subscribers WHERE token = ?",
      args: [token],
    });

    if (result.rows.length === 0) {
      return redirect("/newsletter?error=invalid_token", 302);
    }

    await db.execute({
      sql: "UPDATE subscribers SET status = 'active', confirmed_at = ? WHERE token = ?",
      args: [new Date().toISOString(), token],
    });

    return redirect("/newsletter?confirmed=1", 302);
  } catch (err) {
    console.error("confirm error", err);
    return redirect("/newsletter?error=server_error", 302);
  }
};

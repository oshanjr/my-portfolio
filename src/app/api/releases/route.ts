import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "../../../lib/db";
import { isAdminAuthenticated } from "../../../lib/admin-auth";

export async function GET(req: Request) {
  try {
    await ensureSchema();
    const { searchParams } = new URL(req.url);
    const limitParam = searchParams.get("limit");
    const limit = limitParam ? Math.max(1, Math.min(100, Number(limitParam) || 10)) : null;

    const queryText = limit
      ? `select * from public.releases order by "order" asc, created_at asc limit $1`
      : `select * from public.releases order by "order" asc, created_at asc`;

    const { rows } = limit
      ? await getPool().query(queryText, [limit])
      : await getPool().query(queryText);

    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET /api/releases error:", error);
    return NextResponse.json({ error: "Failed to fetch releases." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await ensureSchema();
    const body = await req.json();

    const { rows } = await getPool().query(
      `insert into public.releases (title, type, genre, date, duration, cover, "order", soundcloud_url)
       values ($1, $2, $3, $4, $5, $6, $7, $8)
       returning *`,
      [
        (body.title || "").trim(),
        (body.type || "").trim(),
        (body.genre || "").trim(),
        (body.date || "").trim(),
        (body.duration || "").trim(),
        (body.cover || "").trim(),
        Number(body.order || 0),
        typeof body.soundcloud_url === "string" && body.soundcloud_url.trim()
          ? body.soundcloud_url.trim()
          : null,
      ]
    );

    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/releases error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create release." },
      { status: 500 }
    );
  }
}

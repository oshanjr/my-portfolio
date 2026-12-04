import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "../../../lib/db";
import { isAdminAuthenticated } from "../../../lib/admin-auth";

export async function GET(req: Request) {
  try {
    await ensureSchema();
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get("all") === "true" && (await isAdminAuthenticated());

    const queryText = includeAll
      ? `select * from public.blogs order by date desc`
      : `select * from public.blogs where published = true order by date desc`;

    const { rows } = await getPool().query(queryText);
    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET /api/blogs error:", error);
    return NextResponse.json({ error: "Failed to fetch blogs." }, { status: 500 });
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
      `insert into public.blogs (title, summary, content, date, published)
       values ($1, $2, $3, $4, $5)
       returning *`,
      [
        (body.title || "").trim(),
        (body.summary || "").trim(),
        body.content || "",
        body.date || new Date().toISOString(),
        body.published === true || body.published === "true",
      ]
    );

    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/blogs error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create blog." },
      { status: 500 }
    );
  }
}

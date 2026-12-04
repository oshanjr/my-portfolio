import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "../../../../lib/db";
import { isAdminAuthenticated } from "../../../../lib/admin-auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await ensureSchema();
    const { rows } = await getPool().query(
      `select * from public.blogs where id = $1 limit 1`,
      [id]
    );
    if (rows.length === 0) {
      return NextResponse.json({ error: "Blog post not found." }, { status: 404 });
    }
    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("GET /api/blogs/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch blog." }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    await ensureSchema();
    const body = await req.json();

    const { rows } = await getPool().query(
      `update public.blogs
       set title = $1,
           summary = $2,
           content = $3,
           date = $4,
           published = $5
       where id = $6
       returning *`,
      [
        (body.title || "").trim(),
        (body.summary || "").trim(),
        body.content || "",
        body.date || new Date().toISOString(),
        body.published === true || body.published === "true",
        id,
      ]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Blog post not found." }, { status: 404 });
    }
    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("PUT /api/blogs/[id] error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update blog." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    await ensureSchema();
    await getPool().query(`delete from public.blogs where id = $1`, [id]);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/blogs/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete blog." }, { status: 500 });
  }
}

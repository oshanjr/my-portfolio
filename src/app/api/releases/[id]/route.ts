import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "../../../../lib/db";
import { isAdminAuthenticated } from "../../../../lib/admin-auth";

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
      `update public.releases
       set title = $1,
           type = $2,
           genre = $3,
           date = $4,
           duration = $5,
           cover = $6,
           "order" = $7,
           soundcloud_url = $8
       where id = $9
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
        id,
      ]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Release not found." }, { status: 404 });
    }
    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("PUT /api/releases/[id] error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update release." },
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
    await getPool().query(`delete from public.releases where id = $1`, [id]);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/releases/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete release." }, { status: 500 });
  }
}

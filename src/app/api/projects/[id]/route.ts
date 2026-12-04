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
      `select * from public.projects where id = $1 limit 1`,
      [id]
    );
    if (rows.length === 0) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("GET /api/projects/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch project." }, { status: 500 });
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

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const icon = typeof body.icon === "string" && body.icon.trim() ? body.icon.trim() : "Terminal";
    const tags = Array.isArray(body.tags) ? body.tags : [];
    const className =
      typeof body.class_name === "string" && body.class_name.trim()
        ? body.class_name.trim()
        : "md:col-span-1 md:row-span-1 bg-surface border-border hover:border-accent/50";
    const order = Number(body.order || 0);
    const imageUrl = typeof body.image_url === "string" && body.image_url.trim() ? body.image_url.trim() : null;
    const screenshots = Array.isArray(body.screenshots) ? body.screenshots : [];
    const liveUrl = typeof body.live_url === "string" && body.live_url.trim() ? body.live_url.trim() : null;

    const { rows } = await getPool().query(
      `update public.projects
       set title = $1,
           description = $2,
           icon = $3,
           tags = $4,
           class_name = $5,
           "order" = $6,
           image_url = $7,
           screenshots = $8,
           live_url = $9
       where id = $10
       returning *`,
      [title, description, icon, tags, className, order, imageUrl, screenshots, liveUrl, id]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("PUT /api/projects/[id] error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update project." },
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
    await getPool().query(`delete from public.projects where id = $1`, [id]);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/projects/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete project." }, { status: 500 });
  }
}

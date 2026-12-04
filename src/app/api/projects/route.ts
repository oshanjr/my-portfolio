import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "../../../lib/db";
import { isAdminAuthenticated } from "../../../lib/admin-auth";

export async function GET() {
  try {
    await ensureSchema();
    const { rows } = await getPool().query(
      `select * from public.projects order by "order" asc, created_at asc`
    );
    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET /api/projects error:", error);
    return NextResponse.json({ error: "Failed to fetch projects." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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
      `insert into public.projects (title, description, icon, tags, class_name, "order", image_url, screenshots, live_url)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       returning *`,
      [title, description, icon, tags, className, order, imageUrl, screenshots, liveUrl]
    );

    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/projects error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create project." },
      { status: 500 }
    );
  }
}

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

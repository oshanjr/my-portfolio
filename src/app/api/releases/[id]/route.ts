import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "../../../../lib/db";
import { isAdminAuthenticated } from "../../../../lib/admin-auth";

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

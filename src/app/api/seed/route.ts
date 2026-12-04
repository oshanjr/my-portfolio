import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "../../../lib/db";
import { isAdminAuthenticated } from "../../../lib/admin-auth";

const initialProjects = [
  {
    title: "CasioCafe",
    description:
      "A high-performance native Android application built with Java and modern Android architecture components. Features real-time ordering and seamless UI.",
    icon: "Smartphone",
    tags: ["Java", "Android SDK", "Firebase", "Material Design"],
    class_name:
      "md:col-span-2 md:row-span-2 bg-gradient-to-br from-surface to-background border-border hover:border-accent/50",
    order: 1,
  },
  {
    title: "E-commerce Platform",
    description:
      "A scalable, Shopify-style e-commerce platform tailored for the Sri Lankan market. Built with Next.js for SSR performance and SEO optimization.",
    icon: "ShoppingCart",
    tags: ["Next.js", "React", "Tailwind CSS", "Stripe"],
    class_name: "md:col-span-1 md:row-span-1 bg-surface border-border hover:border-accent/50",
    order: 2,
  },
  {
    title: "Bug Bounty Hunter",
    description:
      "Recognized on Intigriti and Bugcrowd for identifying critical vulnerabilities in enterprise systems.",
    icon: "ShieldAlert",
    tags: ["Cybersecurity", "Penetration Testing", "Web Sec"],
    class_name: "md:col-span-1 md:row-span-1 bg-surface border-border hover:border-accent/50",
    order: 3,
  },
];

const initialReleases = [
  {
    title: "Cybernetic Dawn",
    type: "Single",
    genre: "Techno",
    date: "2026",
    duration: "5:08",
    cover: "bg-gradient-to-br from-blue-900 to-black",
    order: 1,
  },
  {
    title: "Neon Pulse",
    type: "EP",
    genre: "Future Rave",
    date: "2025",
    duration: "14:20",
    cover: "bg-gradient-to-br from-purple-900 to-black",
    order: 2,
  },
  {
    title: "System Override",
    type: "Single",
    genre: "Dark Techno",
    date: "2025",
    duration: "6:15",
    cover: "bg-gradient-to-br from-red-900 to-black",
    order: 3,
  },
  {
    title: "Neural Link",
    type: "Album",
    genre: "Electronic",
    date: "2024",
    duration: "45:00",
    cover: "bg-gradient-to-br from-green-900 to-black",
    order: 4,
  },
];

export async function POST() {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await ensureSchema();
    const pool = getPool();

    const { rows: projCountRows } = await pool.query(
      `select count(*)::int as count from public.projects`
    );
    if (projCountRows[0].count === 0) {
      for (const p of initialProjects) {
        await pool.query(
          `insert into public.projects (title, description, icon, tags, class_name, "order")
           values ($1, $2, $3, $4, $5, $6)`,
          [p.title, p.description, p.icon, p.tags, p.class_name, p.order]
        );
      }
    }

    const { rows: relCountRows } = await pool.query(
      `select count(*)::int as count from public.releases`
    );
    if (relCountRows[0].count === 0) {
      for (const r of initialReleases) {
        await pool.query(
          `insert into public.releases (title, type, genre, date, duration, cover, "order")
           values ($1, $2, $3, $4, $5, $6, $7)`,
          [r.title, r.type, r.genre, r.date, r.duration, r.cover, r.order]
        );
      }
    }

    return NextResponse.json({ seeded: true });
  } catch (error) {
    console.error("POST /api/seed error:", error);
    return NextResponse.json({ error: "Failed to seed database." }, { status: 500 });
  }
}

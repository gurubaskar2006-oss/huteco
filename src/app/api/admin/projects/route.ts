import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUser } from "@/lib/supabase/require-admin";

const projectSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(150),
  category: z.string().trim().min(2).max(80),
  description: z.string().trim().min(5).max(1500),
  location: z.string().trim().max(150).optional().default(""),
  imageUrl: z.string().trim().min(1),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  isDemo: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  const { user, serviceClient } = await requireAdminUser();
  if (!user || !serviceClient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid project payload" }, { status: 400 });
  }

  const p = parsed.data;
  const payload = {
    title: p.title,
    category: p.category,
    description: p.description,
    location: p.location || null,
    image_urls: [p.imageUrl],
    featured: p.featured,
    published: p.published,
    is_demo: p.isDemo,
  };

  if (p.id) {
    const { data, error } = await serviceClient
      .from("projects")
      .update(payload)
      .eq("id", p.id)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ project: data });
  }

  const { data, error } = await serviceClient
    .from("projects")
    .insert(payload)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ project: data });
}

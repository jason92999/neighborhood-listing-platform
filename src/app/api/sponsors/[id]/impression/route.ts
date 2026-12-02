import { NextResponse } from "next/server";
import { createSupabaseServerClient, supabaseAdmin } from "@/lib/supabaseServer";

const allowedPlacements = ["homepage", "property"];

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  let body: { placement?: string; page_context?: string };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const placement = body.placement;
  const pageContext = body.page_context;

  if (
    typeof placement !== "string" ||
    !allowedPlacements.includes(placement) ||
    typeof pageContext !== "string" ||
    !["homepage", "property"].includes(pageContext)
  ) {
    return NextResponse.json(
      { error: "Invalid impression details." },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();

  const { data: sponsor, error: sponsorError } = await supabase
    .from("sponsors")
    .select("id, active_status, placement")
    .eq("id", id)
    .eq("active_status", true)
    .eq("placement", placement)
    .single();

  if (sponsorError || !sponsor) {
    return NextResponse.json(
      { error: "Sponsor not found or inactive." },
      { status: 404 }
    );
  }

  const { error: insertError } = await supabaseAdmin
    .from("sponsor_impressions")
    .insert({
      sponsor_id: sponsor.id,
      placement,
      page_context: pageContext,
    });

  if (insertError) {
    return NextResponse.json(
      { error: "Could not record impression." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
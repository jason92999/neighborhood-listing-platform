import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

function isSafeDestination(value: string): boolean {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:") return false;
    if (url.username || url.password) return false;

    const hostname = url.hostname.toLowerCase();

    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local") ||
      hostname === "127.0.0.1" ||
      hostname === "::1" ||
      hostname.startsWith("10.") ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("169.254.")
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: sponsor, error } = await supabase
    .from("sponsors")
    .select("link_url")
    .eq("id", id)
    .eq("active_status", true)
    .single();

  if (error || !sponsor?.link_url) {
    return NextResponse.json(
      { error: "Sponsor not found or inactive." },
      { status: 404 }
    );
  }

  if (!isSafeDestination(sponsor.link_url)) {
    return NextResponse.json(
      { error: "Sponsor destination is not allowed." },
      { status: 400 }
    );
  }

  return NextResponse.redirect(sponsor.link_url);
}
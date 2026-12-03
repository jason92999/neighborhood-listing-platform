
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "../../../lib/supabaseServer";
import { propertySchema } from "../../../schemas/property";

// GET: Return approved properties and the owner's own listings.
export async function GET() {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("properties")
    .select(
      "id, owner_id, title, address, property_type, price, bedrooms, bathrooms, sqft, image_url, image_alt, zip_code, latitude, longitude, status, created_at, updated_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Failed to fetch properties" },
      { status: 500 }
    );
  }

  return NextResponse.json(data, { status: 200 });
}

// POST: Create an unapproved property for the authenticated owner.
export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body" },
      { status: 400 }
    );
  }

  const validation = propertySchema.safeParse(body);

  if (!validation.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: validation.error.issues,
      },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const { data, error } = await supabase
    .from("properties")
    .insert({
      ...validation.data,
      owner_id: user.id,
      status: "unapproved",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Failed to create property" },
      { status: 500 }
    );
  }

  return NextResponse.json(data, { status: 201 });
}

// PATCH: Update an owner's unapproved property.
export async function PATCH(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body" },
      { status: 400 }
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("id" in body) ||
    typeof body.id !== "string"
  ) {
    return NextResponse.json(
      { error: "A valid property ID is required" },
      { status: 400 }
    );
  }

  const { id, ...updates } = body;

  const validation = propertySchema.partial().safeParse(updates);

  if (
    !validation.success ||
    Object.keys(validation.data ?? {}).length === 0
  ) {
    return NextResponse.json(
      {
        error: "Invalid property update",
        details: validation.success
          ? undefined
          : validation.error.issues,
      },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const { data, error } = await supabase
    .from("properties")
    .update(validation.data)
    .eq("id", id)
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json(
      {
        error:
          "Failed to update property. It may not exist or you may not have permission.",
      },
      { status: 403 }
    );
  }

  return NextResponse.json(data, { status: 200 });
}

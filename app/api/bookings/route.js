import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    }
  );
}

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: business, error: businessError } = await supabase
      .from("businesses")
      .select("id")
      .eq("owner_id", user.id)
      .single();

    if (businessError || !business) {
      return Response.json(
        { error: "No business found for this user" },
        { status: 404 }
      );
    }

    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("business_id", business.id)
      .order("date", { ascending: true })
      .order("time", { ascending: true });

    if (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json({ bookings: data || [] }, { status: 200 });
  } catch (err) {
    return Response.json(
      { error: err.message || "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await req.json();

    if (!id) {
      return Response.json({ error: "Missing booking ID" }, { status: 400 });
    }

    const { data: business, error: businessError } = await supabase
      .from("businesses")
      .select("id")
      .eq("owner_id", user.id)
      .single();

    if (businessError || !business) {
      return Response.json(
        { error: "No business found for this user" },
        { status: 404 }
      );
    }

    const { error } = await supabase
      .from("bookings")
      .delete()
      .eq("id", id)
      .eq("business_id", business.id);

    if (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json({ success: true }, { status: 200 });
  } catch (err) {
    return Response.json(
      { error: err.message || "Failed to delete booking" },
      { status: 500 }
    );
  }
}
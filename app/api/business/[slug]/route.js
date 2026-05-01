import { supabase } from "@/lib/supabase";

export async function GET(req, { params }) {
  try {
    const { slug } = await params;

    const { data, error } = await supabase
      .from("businesses")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error || !data) {
      return Response.json(
        { error: "Business not found" },
        { status: 404 }
      );
    }

    return Response.json({ business: data }, { status: 200 });
  } catch (err) {
    return Response.json(
      { error: err.message || "Failed to fetch business" },
      { status: 500 }
    );
  }
}
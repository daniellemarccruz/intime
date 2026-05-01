import { sendConfirmationEmail } from "@/lib/email";
import { supabase } from "@/lib/supabase";
import { createCalendarEvent } from "@/lib/google";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");
    const slug = searchParams.get("slug");

    if (!date || !slug) {
      return Response.json({ bookings: [] }, { status: 200 });
    }

    const { data: business, error: businessError } = await supabase
      .from("businesses")
      .select("id")
      .eq("slug", slug)
      .single();

    if (businessError || !business) {
      return Response.json({ bookings: [] }, { status: 200 });
    }

    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("business_id", business.id)
      .eq("date", date);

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

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, email, phone_number, service, date, time, slug } = body;

    if (!name || !email || !phone_number || !service || !date || !time || !slug) {
      return Response.json(
        { error: "Please complete all fields." },
        { status: 400 }
      );
    }

    const { data: business, error: businessError } = await supabase
      .from("businesses")
      .select("id, google_calendar_id")
      .eq("slug", slug)
      .single();

    if (businessError || !business) {
      return Response.json(
        { error: "Business not found." },
        { status: 404 }
      );
    }

    const { data: existing, error: checkError } = await supabase
      .from("bookings")
      .select("*")
      .eq("business_id", business.id)
      .eq("date", date)
      .eq("time", time);

    if (checkError) {
      return Response.json({ error: checkError.message }, { status: 500 });
    }

    if (existing && existing.length > 0) {
      return Response.json(
        { error: "This time slot is already booked." },
        { status: 400 }
      );
    }

    const calendarEvent = await createCalendarEvent({
      name,
      email,
      date,
      time,
    });

    const { data, error } = await supabase
      .from("bookings")
      .insert([
        {
          business_id: business.id,
          name,
          email,
          phone_number,
          service,
          date,
          time,
          google_event_id: calendarEvent?.id || null,
        },
      ])
      .select();

    if (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }

    await sendConfirmationEmail({
      name,
      email,
      date,
      time,
    });

    return Response.json({ success: true, data }, { status: 200 });
  } catch (err) {
    return Response.json(
      { error: err.message || "Server error" },
      { status: 500 }
    );
  }
}
import { sendConfirmationEmail } from "@/lib/email";
import { createCalendarEvent } from "@/lib/google";
import { supabase } from "@/lib/supabase";

export async function GET(req, { params }) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");

    const { data: business, error: businessError } = await supabase
      .from("businesses")
      .select("*")
      .eq("slug", slug)
      .single();

    if (businessError || !business) {
      return Response.json({ error: "Business not found" }, { status: 404 });
    }

    if (!date) {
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
    console.error("Booking GET error:", err);

    return Response.json(
      { error: err.message || "Failed to fetch business bookings" },
      { status: 500 }
    );
  }
}

export async function POST(req, { params }) {
  try {
    const { slug } = await params;
    const body = await req.json();
    const { name, email, phone_number, service, date, time } = body;

    if (!name || !email || !phone_number || !service || !date || !time) {
      return Response.json(
        { error: "Please complete all fields." },
        { status: 400 }
      );
    }

    const { data: business, error: businessError } = await supabase
      .from("businesses")
      .select("*")
      .eq("slug", slug)
      .single();

    if (businessError || !business) {
      return Response.json({ error: "Business not found" }, { status: 404 });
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

    const finalCalendarId =
      business.google_calendar_id || process.env.GOOGLE_CALENDAR_ID;

    console.log("Business calendar ID:", business.google_calendar_id);
    console.log("Env GOOGLE_CALENDAR_ID:", process.env.GOOGLE_CALENDAR_ID);
    console.log("Final calendar ID used:", finalCalendarId);

    let calendarEvent = null;

    try {
      calendarEvent = await createCalendarEvent({
        name,
        email,
        date,
        time,
        calendarId: finalCalendarId,
      });

      console.log("✅ Google Calendar event created:", calendarEvent?.id);
    } catch (calendarError) {
      console.error("❌ Google Calendar ERROR:", calendarError);
    }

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
      id: data[0].id,
      name,
      email,
      date,
      time,
      service,
    });

    return Response.json(
      {
        success: true,
        data,
        google_calendar_event_id: calendarEvent?.id || null,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Booking POST error:", err);

    return Response.json(
      { error: err.message || "Server error" },
      { status: 500 }
    );
  }
}
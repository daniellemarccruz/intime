import { supabase } from "@/lib/supabase";
import { sendRescheduleEmail } from "@/lib/email";
import { updateCalendarEvent } from "@/lib/google";

export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const { date, time } = await req.json();

    if (!date || !time) {
      return Response.json(
        { error: "Missing date or time" },
        { status: 400 }
      );
    }

    const { data: booking, error: fetchError } = await supabase
      .from("bookings")
      .select("*, businesses(google_calendar_id)")
      .eq("id", id)
      .single();

    if (fetchError || !booking) {
      return Response.json({ error: "Booking not found" }, { status: 404 });
    }

    const { data: updatedBooking, error } = await supabase
      .from("bookings")
      .update({ date, time })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }

    await updateCalendarEvent({
      eventId: booking.google_event_id,
      name: booking.name,
      email: booking.email,
      date,
      time,
      calendarId: booking.businesses?.google_calendar_id,
    });

    await sendRescheduleEmail({
      name: updatedBooking.name,
      email: updatedBooking.email,
      date: updatedBooking.date,
      time: updatedBooking.time,
      service: updatedBooking.service,
    });

    return Response.json(
      { success: true, booking: updatedBooking },
      { status: 200 }
    );
  } catch (err) {
    return Response.json(
      { error: err.message || "Failed to reschedule" },
      { status: 500 }
    );
  }
}
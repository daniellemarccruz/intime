import { google } from "googleapis";

function getCalendarClient() {
  const privateKey = process.env.GOOGLE_PRIVATE_KEY;

  if (!privateKey) {
    throw new Error("Missing GOOGLE_PRIVATE_KEY");
  }

  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_CLIENT_EMAIL,
    key: privateKey.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/calendar"],
  });

  return google.calendar({ version: "v3", auth });
}

export async function createCalendarEvent({
  name,
  email,
  date,
  time,
  calendarId,
}) {
  const calendar = getCalendarClient();

  console.log("Creating event in calendar param:", calendarId);
  console.log("Using GOOGLE_CALENDAR_ID:", process.env.GOOGLE_CALENDAR_ID);

  const startDateTime = new Date(`${date}T${time}:00+08:00`);
  const endDateTime = new Date(startDateTime.getTime() + 60 * 60 * 1000);

  const response = await calendar.events.insert({
    calendarId: calendarId || process.env.GOOGLE_CALENDAR_ID,
    requestBody: {
      summary: `Booking: ${name}`,
      description: `Client: ${name}\nEmail: ${email}`,
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: "Asia/Manila",
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: "Asia/Manila",
      },
    },
  });

  console.log("Google Calendar event created:", response.data.id);

  return response.data;
}

export async function updateCalendarEvent({
  eventId,
  name,
  email,
  date,
  time,
  calendarId,
}) {
  if (!eventId) return null;

  const calendar = getCalendarClient();

  console.log("Updating event in calendar param:", calendarId);
  console.log("Using GOOGLE_CALENDAR_ID:", process.env.GOOGLE_CALENDAR_ID);

  const startDateTime = new Date(`${date}T${time}:00+08:00`);
  const endDateTime = new Date(startDateTime.getTime() + 60 * 60 * 1000);

  const response = await calendar.events.update({
    calendarId: calendarId || process.env.GOOGLE_CALENDAR_ID,
    eventId,
    requestBody: {
      summary: `Booking: ${name}`,
      description: `Client: ${name}\nEmail: ${email}`,
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: "Asia/Manila",
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: "Asia/Manila",
      },
    },
  });

  console.log("Google Calendar event updated:", response.data.id);

  return response.data;
}

export async function deleteCalendarEvent(eventId, calendarId) {
  if (!eventId) return;

  const calendar = getCalendarClient();

  console.log("Deleting event from calendar param:", calendarId);
  console.log("Using GOOGLE_CALENDAR_ID:", process.env.GOOGLE_CALENDAR_ID);

  await calendar.events.delete({
    calendarId: calendarId || process.env.GOOGLE_CALENDAR_ID,
    eventId,
  });

  console.log("Google Calendar event deleted:", eventId);
}
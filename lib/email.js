import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendConfirmationEmail({
  id,
  name,
  email,
  date,
  time,
  service,
}) {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const rescheduleLink = `${baseUrl}/reschedule/${id}`;

  await resend.emails.send({
    from: "InTime <onboarding@resend.dev>",
    to: email,
    subject: "Your appointment is confirmed",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
        <h2>Your appointment is confirmed</h2>
        <p>Hello ${name},</p>
        <p>Your appointment has been successfully booked.</p>

        <div style="background:#f4f1ea; padding:16px; border-radius:12px; margin:20px 0;">
          <p><strong>Service:</strong> ${service}</p>
          <p><strong>Date:</strong> ${date}</p>
          <p><strong>Time:</strong> ${time}</p>
        </div>

        <p>If you need to reschedule your appointment, click the button below:</p>

        <a href="${rescheduleLink}" style="display:inline-block;padding:12px 20px;background:#000;color:#fff;text-decoration:none;border-radius:10px;font-weight:bold;">
          Reschedule Appointment
        </a>

        <p style="margin-top:24px; color:#555;">
          Thank you,<br/>
          InTime
        </p>
      </div>
    `,
  });
}

export async function sendRescheduleEmail({
  name,
  email,
  date,
  time,
  service,
}) {
  await resend.emails.send({
    from: "InTime <onboarding@resend.dev>",
    to: email,
    subject: "Your appointment has been rescheduled",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
        <h2>Your appointment has been rescheduled</h2>

        <p>Hello ${name},</p>

        <p>Your appointment schedule has been updated.</p>

        <div style="background:#f4f1ea; padding:16px; border-radius:12px; margin:20px 0;">
          <p><strong>Service:</strong> ${service}</p>
          <p><strong>New Date:</strong> ${date}</p>
          <p><strong>New Time:</strong> ${time}</p>
        </div>

        <p style="margin-top:24px; color:#555;">
          Thank you,<br/>
          InTime
        </p>
      </div>
    `,
  });
}
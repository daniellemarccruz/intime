"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

const timeSlots = [
  "09:00",
  "10:00",
  "11:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
];

export default function ReschedulePage() {
  const params = useParams();

  const rawId = params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleReschedule() {
    if (!id) {
      setMessage("Missing booking ID.");
      return;
    }

    if (!date || !time) {
      setMessage("Please select a date and time.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const res = await fetch(`/api/reschedule/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ date, time }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "Failed to reschedule.");
        return;
      }

      setMessage("Appointment rescheduled successfully.");
    } catch {
      setMessage("Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f1ea] p-10 text-black">
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 shadow-xl">
        <h1 className="text-3xl font-bold">Reschedule Appointment</h1>

        <p className="mt-2 break-all text-xs text-gray-500">
          Booking ID: {id || "Missing"}
        </p>

        <div className="mt-6">
          <label className="mb-2 block font-medium">New Date</label>
          <input
            type="date"
            className="w-full rounded-lg border p-3"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="mt-4">
          <label className="mb-2 block font-medium">New Time</label>
          <select
            className="w-full rounded-lg border p-3"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          >
            <option value="">Select a time</option>
            {timeSlots.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleReschedule}
          disabled={saving}
          className="mt-6 w-full rounded-lg bg-black py-3 font-semibold text-white disabled:bg-gray-400"
        >
          {saving ? "Saving..." : "Confirm Reschedule"}
        </button>

        {message && <p className="mt-4 text-center text-sm">{message}</p>}
      </div>
    </main>
  );
}
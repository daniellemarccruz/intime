"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Booking = {
  id: string;
  name: string;
  email: string;
  phone_number: string;
  service: string;
  date: string;
  time: string;
  created_at: string;
};

export default function AdminPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);

  async function fetchBookings() {
    const res = await fetch("/api/bookings");
    const data = await res.json();

    if (data.bookings) {
      setBookings(data.bookings);
    }

    setLoading(false);
  }

  async function deleteBooking(id: string) {
    const confirmDelete = confirm(
      "Are you sure you want to delete this appointment?"
    );

    if (!confirmDelete) return;

    const res = await fetch("/api/bookings", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Failed to delete appointment.");
      return;
    }

    setBookings((current) =>
      current.filter((booking) => booking.id !== id)
    );
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  useEffect(() => {
    async function checkUser() {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        router.push("/login");
        return;
      }

      setCheckingAuth(false);
      fetchBookings();
    }

    checkUser();
  }, [router]);

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f1ea] text-black">
        <p>Checking access...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f1ea] p-8 text-black">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">InTime Admin</h1>
          <p className="mt-1 text-gray-600">
            Spreadsheet-style appointment management.
          </p>
        </div>

        <div className="flex gap-3">
          <a
            href="/"
            className="rounded-full bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Booking Page
          </a>

          <button
            onClick={logout}
            className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-black shadow hover:bg-gray-100"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[2rem] bg-white p-6 shadow-xl">
        {loading ? (
          <p>Loading appointments...</p>
        ) : bookings.length === 0 ? (
          <p>No appointments yet.</p>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-[#f7f7f5] text-left">
                <th className="border border-gray-200 px-4 py-3">Name</th>
                <th className="border border-gray-200 px-4 py-3">Email</th>
                <th className="border border-gray-200 px-4 py-3">
                  Phone Number
                </th>
                <th className="border border-gray-200 px-4 py-3">Service</th>
                <th className="border border-gray-200 px-4 py-3">Date</th>
                <th className="border border-gray-200 px-4 py-3">Time</th>
                <th className="border border-gray-200 px-4 py-3">Created</th>
                <th className="border border-gray-200 px-4 py-3">Action</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-[#f7f7f5]">
                  <td className="border border-gray-200 px-4 py-3">
                    {booking.name}
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    {booking.email}
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    {booking.phone_number || "-"}
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    {booking.service || "-"}
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    {booking.date}
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    {booking.time}
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    {new Date(booking.created_at).toLocaleString()}
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    <button
                      onClick={() => deleteBooking(booking.id)}
                      className="rounded-full bg-red-100 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-200"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}
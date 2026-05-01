"use client";

import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  async function signInWithGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  }

  return (
    <main className="min-h-screen bg-[#f4f1ea] text-black flex items-center">
      <div className="mx-auto max-w-6xl px-8 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <p className="text-xs tracking-[0.4em] text-gray-500 mb-4">
            SMART SCHEDULING
          </p>

          <h1 className="text-5xl md:text-7xl font-semibold leading-tight tracking-tight">
            Let clients book time with you — effortlessly.
          </h1>

          <p className="mt-6 text-lg text-gray-600 max-w-lg">
            Accept appointments without back-and-forth messages. Every confirmed
            booking is saved and synced automatically.
          </p>
        </div>

        <div className="bg-white p-8 rounded-[2rem] shadow-2xl shadow-black/10">
          <h2 className="text-2xl font-semibold">Sign in to InTime</h2>

          <p className="mt-2 text-gray-500 text-sm">
            Manage your bookings and business dashboard
          </p>

          <button
            onClick={signInWithGoogle}
            className="mt-8 w-full rounded-2xl bg-black p-4 font-semibold text-white hover:bg-gray-800 transition"
          >
            Continue with Google
          </button>
        </div>
      </div>
    </main>
  );
}
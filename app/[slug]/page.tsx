"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

const services = [
  "Consultation",
  "Appointment",
  "Strategy Call",
  "Client Meeting",
  "Service Booking",
];

const countryCodes = [
  { code: "+1", label: "US +1" },
  { code: "+1", label: "CA +1" },
  { code: "+63", label: "PH +63" },
  { code: "+44", label: "UK +44" },
  { code: "+61", label: "AU +61" },
  { code: "+65", label: "SG +65" },
  { code: "+81", label: "JP +81" },
  { code: "+82", label: "KR +82" },
  { code: "+86", label: "CN +86" },
  { code: "+91", label: "IN +91" },
  { code: "+971", label: "AE +971" },
  { code: "+966", label: "SA +966" },
  { code: "+49", label: "DE +49" },
  { code: "+33", label: "FR +33" },
  { code: "+39", label: "IT +39" },
  { code: "+34", label: "ES +34" },
  { code: "+31", label: "NL +31" },
  { code: "+46", label: "SE +46" },
  { code: "+41", label: "CH +41" },
  { code: "+47", label: "NO +47" },
  { code: "+45", label: "DK +45" },
  { code: "+358", label: "FI +358" },
  { code: "+27", label: "ZA +27" },
  { code: "+234", label: "NG +234" },
  { code: "+20", label: "EG +20" },
  { code: "+254", label: "KE +254" },
  { code: "+255", label: "TZ +255" },
  { code: "+7", label: "RU +7" },
  { code: "+380", label: "UA +380" },
  { code: "+48", label: "PL +48" },
  { code: "+420", label: "CZ +420" },
  { code: "+36", label: "HU +36" },
  { code: "+90", label: "TR +90" },
  { code: "+62", label: "ID +62" },
  { code: "+60", label: "MY +60" },
  { code: "+66", label: "TH +66" },
  { code: "+84", label: "VN +84" },
  { code: "+95", label: "MM +95" },
  { code: "+92", label: "PK +92" },
  { code: "+880", label: "BD +880" },
  { code: "+64", label: "NZ +64" },
  { code: "+55", label: "BR +55" },
  { code: "+52", label: "MX +52" },
  { code: "+54", label: "AR +54" },
  { code: "+56", label: "CL +56" },
  { code: "+57", label: "CO +57" },
  { code: "+51", label: "PE +51" },
];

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

type Business = {
  id: string;
  business_name: string;
  slug: string;
  owner_email: string;
  google_calendar_id: string | null;
};

function formatDateLocal(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function BusinessBookingPage() {
  const params = useParams();
  const slug = params.slug as string;
  const today = new Date();

  const [business, setBusiness] = useState<Business | null>(null);
  const [businessLoading, setBusinessLoading] = useState(true);
  const [businessError, setBusinessError] = useState("");

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [form, setForm] = useState({
    name: "",
    email: "",
    service: services[0],
    country_code: "+63",
    phone_number: "",
    date: "",
    time: "",
  });

  const [countrySearch, setCountrySearch] = useState("");
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [bookedTimes, setBookedTimes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<typeof form | null>(
    null
  );

  const filteredCountryCodes = countryCodes.filter((country) => {
    const search = countrySearch.replace("+", "").toLowerCase();

    return (
      country.label.toLowerCase().includes(countrySearch.toLowerCase()) ||
      country.code.replace("+", "").startsWith(search)
    );
  });

  const selectedCountry =
    countryCodes.find((country) => country.code === form.country_code) ||
    countryCodes[0];

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDay = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days: (Date | null)[] = [];

    for (let i = 0; i < startDay; i++) days.push(null);

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  }, [currentMonth]);

  useEffect(() => {
    async function fetchBusiness() {
      try {
        const res = await fetch(`/api/business/${slug}`);
        const data = await res.json();

        if (!res.ok) {
          setBusinessError(data.error || "Business not found");
          setBusinessLoading(false);
          return;
        }

        setBusiness(data.business);
        setBusinessLoading(false);
      } catch {
        setBusinessError("Failed to load business.");
        setBusinessLoading(false);
      }
    }

    fetchBusiness();
  }, [slug]);

  useEffect(() => {
    if (!form.date || !business) return;

    async function fetchBookings() {
      const res = await fetch(
  `/api/business/${business!.slug}/book?date=${form.date}`
);
      const data = await res.json();

      if (data.bookings) {
        setBookedTimes(data.bookings.map((b: any) => b.time));
      }
    }

    fetchBookings();
  }, [form.date, business]);

  const previousMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    );
  };

  const nextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    );
  };

  const handleDateSelect = (date: Date) => {
    setForm({
      ...form,
      date: formatDateLocal(date),
      time: "",
    });
  };

  const handleSubmit = async () => {
    if (!business) {
      alert("Business not loaded.");
      return;
    }

    if (
      !form.name ||
      !form.email ||
      !form.service ||
      !form.country_code ||
      !form.phone_number ||
      !form.date ||
      !form.time
    ) {
      alert("Please complete all fields.");
      return;
    }

    setLoading(true);

    const bookingData = {
      ...form,
      phone_number: `${form.country_code}${form.phone_number}`,
    };

    const bookingSnapshot = { ...bookingData };

    const res = await fetch(`/api/business/${business.slug}/book`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(bookingData),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      alert(data.error || "Something went wrong.");
    } else {
      setConfirmedBooking(bookingSnapshot);

      setForm({
        name: "",
        email: "",
        service: services[0],
        country_code: "+63",
        phone_number: "",
        date: "",
        time: "",
      });

      setCountrySearch("");
      setShowCountryDropdown(false);
      setBookedTimes([]);
    }
  };

  if (businessLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f1ea] text-black">
        <p className="text-lg">Loading booking page...</p>
      </main>
    );
  }

  if (businessError || !business) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f1ea] p-8 text-black">
        <div className="rounded-3xl bg-white p-8 text-center shadow-xl">
          <h1 className="text-3xl font-bold">Business not found</h1>
          <p className="mt-3 text-gray-600">{businessError}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f1ea] text-black">
      <header className="flex items-center justify-between px-8 py-6">
        <div className="text-2xl font-bold tracking-tight">InTime</div>
        <div className="text-sm text-gray-500">{business.business_name}</div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-8 px-8 py-8 lg:grid-cols-[1fr_430px]">
        <div>
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.3em] text-gray-500">
            {business.business_name}
          </p>

          <h1 className="max-w-4xl text-5xl font-semibold leading-tight tracking-tight md:text-7xl">
            Book your appointment with {business.business_name}.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-600">
            Choose a date and time that works for you. Your appointment will be
            confirmed instantly.
          </p>

          <div className="mt-10 rounded-[2rem] bg-white p-6 shadow-2xl shadow-black/10">
            <div className="mb-6 flex items-center justify-between">
              <button
                onClick={previousMonth}
                className="rounded-full bg-[#f4f1ea] px-4 py-2 hover:bg-gray-200"
              >
                ←
              </button>

              <h2 className="text-xl font-semibold">
                {currentMonth.toLocaleString("default", {
                  month: "long",
                  year: "numeric",
                })}
              </h2>

              <button
                onClick={nextMonth}
                className="rounded-full bg-[#f4f1ea] px-4 py-2 hover:bg-gray-200"
              >
                →
              </button>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-sm font-medium text-gray-500">
              <div>Sun</div>
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
            </div>

            <div className="mt-3 grid grid-cols-7 gap-2">
              {calendarDays.map((date, index) => {
                if (!date) return <div key={index} />;

                const dateValue = formatDateLocal(date);
                const isSelected = form.date === dateValue;
                const isPast =
                  new Date(dateValue) < new Date(formatDateLocal(today));

                return (
                  <button
                    key={dateValue}
                    disabled={isPast}
                    onClick={() => handleDateSelect(date)}
                    className={`aspect-square rounded-2xl text-sm font-medium transition ${
                      isPast
                        ? "cursor-not-allowed text-gray-300"
                        : isSelected
                        ? "bg-black text-white"
                        : "bg-[#f7f7f5] hover:bg-black hover:text-white"
                    }`}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-[2rem] bg-white p-6 shadow-2xl shadow-black/10">
          <h2 className="mb-6 text-2xl font-semibold">Book an appointment</h2>

          <div className="space-y-4">
            <input
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 outline-none focus:border-black focus:bg-white"
              placeholder="Your name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <input
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 outline-none focus:border-black focus:bg-white"
              placeholder="Email address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />

            <select
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 outline-none focus:border-black focus:bg-white"
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
            >
              {services.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>

            <div className="relative flex overflow-visible rounded-2xl border border-gray-200 bg-gray-50 focus-within:border-black">
              <div className="relative w-36">
                <button
                  type="button"
                  onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                  className="h-full w-full px-4 py-4 text-left text-base font-medium text-black outline-none"
                >
                  {selectedCountry.label}
                </button>

                {showCountryDropdown && (
                  <div className="absolute left-0 top-full z-50 mt-2 max-h-64 w-72 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-2 shadow-xl">
                    <input
                      className="mb-2 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-black"
                      placeholder="Search code, e.g. 5"
                      value={countrySearch}
                      onChange={(e) => setCountrySearch(e.target.value)}
                      autoFocus
                    />

                    {filteredCountryCodes.length === 0 ? (
                      <p className="p-3 text-sm text-gray-500">
                        No country code found
                      </p>
                    ) : (
                      filteredCountryCodes.map((country) => (
                        <button
                          key={country.label}
                          type="button"
                          onClick={() => {
                            setForm({ ...form, country_code: country.code });
                            setCountrySearch("");
                            setShowCountryDropdown(false);
                          }}
                          className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-[#f4f1ea]"
                        >
                          {country.label}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="w-px bg-gray-200" />

              <input
                className="flex-1 bg-transparent px-4 py-4 text-base font-medium text-black outline-none placeholder:text-gray-400"
                placeholder="9123456789"
                value={form.phone_number}
                onChange={(e) =>
                  setForm({ ...form, phone_number: e.target.value })
                }
              />
            </div>

            <div className="rounded-2xl bg-[#f7f7f5] p-4 text-sm text-gray-600">
              Selected date:{" "}
              <span className="font-semibold text-black">
                {form.date || "Choose from calendar"}
              </span>
            </div>

            <select
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 outline-none focus:border-black focus:bg-white"
              value={form.time}
              disabled={!form.date}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
            >
              <option value="">
                {form.date ? "Select a time" : "Select a date first"}
              </option>

              {timeSlots.map((slot) => {
                const isBooked = bookedTimes.includes(slot);

                return (
                  <option key={slot} value={slot} disabled={isBooked}>
                    {isBooked ? `${slot} — Booked` : slot}
                  </option>
                );
              })}
            </select>

            {form.date && (
              <div className="grid grid-cols-2 gap-3">
                {timeSlots.map((slot) => {
                  const isBooked = bookedTimes.includes(slot);
                  const isSelected = form.time === slot;

                  return (
                    <button
                      key={slot}
                      disabled={isBooked}
                      onClick={() => setForm({ ...form, time: slot })}
                      className={`rounded-2xl border p-4 text-sm font-medium transition ${
                        isBooked
                          ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400"
                          : isSelected
                          ? "border-black bg-black text-white"
                          : "border-gray-200 bg-white hover:border-black"
                      }`}
                    >
                      {slot}
                      {isBooked && (
                        <span className="block text-xs">Booked</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="rounded-3xl bg-[#f7f7f5] p-5 text-sm">
              <p className="font-semibold">Summary</p>
              <div className="mt-2 text-gray-600">
                <p>Name: {form.name || "-"}</p>
                <p>Email: {form.email || "-"}</p>
                <p>Service: {form.service || "-"}</p>
                <p>
                  Phone:{" "}
                  {form.phone_number
                    ? `${form.country_code}${form.phone_number}`
                    : "-"}
                </p>
                <p>Date: {form.date || "-"}</p>
                <p>Time: {form.time || "-"}</p>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full rounded-2xl bg-black p-4 font-semibold text-white hover:bg-gray-800 disabled:bg-gray-400"
            >
              {loading ? "Booking..." : "Confirm Booking"}
            </button>
          </div>
        </div>
      </section>

      {confirmedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[2rem] bg-[#f4f1ea] p-6 shadow-2xl">
            <div className="rounded-[1.5rem] bg-white p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.25em] text-gray-500">
                    Confirmed
                  </p>
                  <h3 className="mt-2 text-3xl font-semibold">
                    You're booked.
                  </h3>
                </div>

                <button
                  onClick={() => setConfirmedBooking(null)}
                  className="rounded-full bg-gray-100 px-3 py-1 text-sm hover:bg-gray-200"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 rounded-2xl bg-[#f7f7f5] p-5 text-sm">
                <p>Name: {confirmedBooking.name}</p>
                <p>Email: {confirmedBooking.email}</p>
                <p>Service: {confirmedBooking.service}</p>
                <p>Phone: {confirmedBooking.phone_number}</p>
                <p>Date: {confirmedBooking.date}</p>
                <p>Time: {confirmedBooking.time}</p>
              </div>

              <p className="mt-5 text-sm leading-6 text-gray-600">
                Your appointment has been saved and added to the calendar.
              </p>

              <button
                onClick={() => setConfirmedBooking(null)}
                className="mt-6 w-full rounded-2xl bg-black p-4 font-semibold text-white hover:bg-gray-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
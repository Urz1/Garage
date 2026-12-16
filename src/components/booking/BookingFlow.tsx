"use client";

import { useEffect, useMemo, useState } from "react";
import { MOCK_PLATES, SERVICES } from "@/content/brand";
import {
  findFastestSlot,
  generate14DayAvailability,
} from "@/lib/availability";
import { downloadBookingICS } from "@/lib/ics";
import { useAppStore } from "@/lib/store";

export function BookingFlow({ onDone }: { onDone?: () => void }) {
  const bookingStep = useAppStore((s) => s.bookingStep);
  const setBookingStep = useAppStore((s) => s.setBookingStep);
  const selectedServiceIds = useAppStore((s) => s.selectedServiceIds);
  const toggleService = useAppStore((s) => s.toggleService);
  const selectedDateISO = useAppStore((s) => s.selectedDateISO);
  const selectedTime = useAppStore((s) => s.selectedTime);
  const setSelectedSlot = useAppStore((s) => s.setSelectedSlot);
  const bookings = useAppStore((s) => s.bookings);
  const submitBooking = useAppStore((s) => s.submitBooking);
  const lastBooking = useAppStore((s) => s.lastBooking);
  const closeBooking = useAppStore((s) => s.closeBooking);

  const chosenServices = useMemo(
    () => SERVICES.filter((s) => selectedServiceIds.includes(s.id)),
    [selectedServiceIds]
  );

  const totalDuration = chosenServices.reduce((a, s) => a + s.durationMin, 0);
  const totalPriceFrom = chosenServices.reduce((a, s) => a + s.priceFrom, 0);

  const [baseDateISO, setBaseDateISO] = useState<string>("2026-12-16");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setBaseDateISO(new Date().toISOString().slice(0, 10));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const days = useMemo(
    () => generate14DayAvailability(totalDuration, bookings, baseDateISO),
    [totalDuration, bookings, baseDateISO]
  );

  const activeDayISO =
    selectedDateISO && days.some((d) => d.dateISO === selectedDateISO)
      ? selectedDateISO
      : days.find((d) => !d.closed)?.dateISO ?? days[0]?.dateISO;

  const activeDay = days.find((d) => d.dateISO === activeDayISO);

  // Step 3 form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [plate, setPlate] = useState("");
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [plateMatched, setPlateMatched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handlePlateChange = (val: string) => {
    const upper = val.toUpperCase();
    setPlate(upper);
    const clean = upper.replace(/\s+/g, "");
    const match = MOCK_PLATES.find(
      (p) => p.plate.replace(/\s+/g, "") === clean
    );
    if (match) {
      setYear(String(match.year));
      setMake(match.make);
      setModel(match.model);
      setPlateMatched(true);
    } else {
      setPlateMatched(false);
    }
  };

  const handleFastest = () => {
    const fastest = findFastestSlot(days);
    if (fastest) {
      setSelectedSlot(fastest.dateISO, fastest.time);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, "").length < 7) {
      setErrorMsg("Please enter a valid phone number.");
      return;
    }
    if (!email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!plate.trim()) {
      setErrorMsg("Please enter your licence plate.");
      return;
    }
    setErrorMsg("");
    submitBooking({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      plate: plate.trim().toUpperCase(),
      year: year.trim() || "2020",
      make: make.trim() || "Vehicle",
      model: model.trim(),
    });
  };

  return (
    <div className="space-y-5">
      {/* Stepper indicator */}
      {bookingStep < 4 && (
        <div className="flex items-center justify-between border-b border-[#2A313B] pb-3">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider">
            {[
              { n: 1 as const, label: "Service" },
              { n: 2 as const, label: "Time" },
              { n: 3 as const, label: "Details" },
            ].map((step) => (
              <button
                key={step.n}
                type="button"
                disabled={step.n > bookingStep}
                onClick={() => setBookingStep(step.n)}
                className={`rounded-full px-3 py-1 transition-colors cursor-pointer disabled:cursor-default ${
                  bookingStep === step.n
                    ? "bg-[#FF5A1F] text-[#0B0F14] font-semibold"
                    : step.n < bookingStep
                      ? "bg-[#2A313B] text-[#6FD3C1]"
                      : "text-[#C9D1D9]/50"
                }`}
              >
                {step.n}. {step.label}
              </button>
            ))}
          </div>
          <div className="font-mono-tech text-xs text-[#C9D1D9]">
            {totalDuration} min ·{" "}
            <span className="text-[#F4F1EA] font-semibold">
              {totalPriceFrom === 0 ? "Free" : `from $${totalPriceFrom}`}
            </span>
          </div>
        </div>
      )}

      {/* STEP 1: SERVICE */}
      {bookingStep === 1 && (
        <div className="space-y-4">
          <div>
            <h3 className="font-display text-xl font-bold text-[#F4F1EA]">
              What does your car need?
            </h3>
            <p className="text-xs text-[#C9D1D9]">
              Select one or more services. Duration and starting price update
              live.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SERVICES.map((svc) => {
              const selected = selectedServiceIds.includes(svc.id);
              return (
                <button
                  key={svc.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleService(svc.id)}
                  className={`text-left rounded-[14px] border p-3.5 transition-all cursor-pointer ${
                    selected
                      ? "border-[#FF5A1F] bg-[#FF5A1F]/12"
                      : "border-[#2A313B] bg-[#0B0F14]/50 hover:border-[#6FD3C1]/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-[#F4F1EA]">
                      {svc.name}
                    </span>
                    <span
                      className={`font-mono-tech text-xs shrink-0 ${
                        selected ? "text-[#FF5A1F]" : "text-[#6FD3C1]"
                      }`}
                    >
                      {svc.priceLabel}
                    </span>
                  </div>
                  <div className="mt-1 font-mono-tech text-[11px] text-[#C9D1D9]/70">
                    {svc.durationMin} min
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs font-mono-tech text-[#6FD3C1]">
              +{Math.max(100, totalPriceFrom * 10)} Saltline pts
            </span>
            <button
              type="button"
              disabled={chosenServices.length === 0}
              onClick={() => setBookingStep(2)}
              className="rounded-full bg-[#FF5A1F] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0B0F14] disabled:opacity-40 cursor-pointer"
            >
              Pick a time →
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: TIME */}
      {bookingStep === 2 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-xl font-bold text-[#F4F1EA]">
                Choose a bay time
              </h3>
              <p className="text-xs text-[#C9D1D9]">
                Mon–Fri 8–6 · Sat 9–3 · Needs {totalDuration} min
              </p>
            </div>
            <button
              type="button"
              onClick={handleFastest}
              className="rounded-full border border-[#6FD3C1]/60 bg-[#6FD3C1]/10 px-3.5 py-1.5 text-xs font-mono-tech text-[#6FD3C1] hover:bg-[#6FD3C1]/20 cursor-pointer"
            >
              ⚡ Fastest
            </button>
          </div>

          {/* 14-day horizontal strip */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map((day) => {
              const isSelected = day.dateISO === activeDayISO;
              return (
                <button
                  key={day.dateISO}
                  type="button"
                  disabled={day.closed}
                  onClick={() =>
                    setSelectedSlot(day.dateISO, selectedTime || "")
                  }
                  className={`shrink-0 rounded-[12px] border px-3 py-2 text-center transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                    isSelected
                      ? "border-[#FF5A1F] bg-[#FF5A1F]/15 text-[#F4F1EA]"
                      : "border-[#2A313B] bg-[#0B0F14]/60 text-[#C9D1D9] hover:border-[#6FD3C1]/40"
                  }`}
                >
                  <div className="font-mono-tech text-[10px] uppercase">
                    {day.labelDay}
                  </div>
                  <div className="text-xs font-semibold whitespace-nowrap">
                    {day.labelDate}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 30-min slot grid */}
          {activeDay?.closed ? (
            <p className="text-sm text-[#C9D1D9] py-4">
              Closed Sundays. Select another day above.
            </p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
              {activeDay?.slots.map((slot) => {
                const isChosen =
                  selectedDateISO === activeDay.dateISO &&
                  selectedTime === slot.time;
                const disabled = slot.status !== "available";
                return (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedSlot(activeDay.dateISO, slot.time)}
                    className={`rounded-full border py-2 text-xs font-mono-tech transition-all cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed ${
                      isChosen
                        ? "border-[#FF5A1F] bg-[#FF5A1F] text-[#0B0F14] font-bold"
                        : "border-[#2A313B] bg-[#0B0F14]/60 text-[#F4F1EA] hover:border-[#6FD3C1]"
                    }`}
                  >
                    {slot.time}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setBookingStep(1)}
              className="text-xs font-mono-tech text-[#C9D1D9] hover:text-[#F4F1EA] cursor-pointer"
            >
              ← Back
            </button>
            <button
              type="button"
              disabled={!selectedDateISO || !selectedTime}
              onClick={() => setBookingStep(3)}
              className="rounded-full bg-[#FF5A1F] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0B0F14] disabled:opacity-40 cursor-pointer"
            >
              Your details →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: YOU AND YOUR CAR */}
      {bookingStep === 3 && (
        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <div>
            <h3 className="font-display text-xl font-bold text-[#F4F1EA]">
              You &amp; your vehicle
            </h3>
            <p className="text-xs text-[#C9D1D9]">
              Try demo plate{" "}
              <button
                type="button"
                onClick={() => handlePlateChange("HFX 412")}
                className="font-mono-tech text-[#6FD3C1] underline cursor-pointer"
              >
                HFX 412
              </button>{" "}
              or{" "}
              <button
                type="button"
                onClick={() => handlePlateChange("SLG 105")}
                className="font-mono-tech text-[#6FD3C1] underline cursor-pointer"
              >
                SLG 105
              </button>{" "}
              for instant lookup.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs text-[#C9D1D9]">
              Full Name
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan MacLeod"
                className="mt-1 w-full rounded-[10px] border border-[#2A313B] bg-[#0B0F14] px-3 py-2 text-sm text-[#F4F1EA]"
              />
            </label>
            <label className="block text-xs text-[#C9D1D9]">
              Phone
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(902) 555-0192"
                className="mt-1 w-full rounded-[10px] border border-[#2A313B] bg-[#0B0F14] px-3 py-2 text-sm text-[#F4F1EA]"
              />
            </label>
            <label className="block text-xs text-[#C9D1D9]">
              Email
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jordan@example.ca"
                className="mt-1 w-full rounded-[10px] border border-[#2A313B] bg-[#0B0F14] px-3 py-2 text-sm text-[#F4F1EA]"
              />
            </label>
            <label className="block text-xs text-[#C9D1D9]">
              Licence Plate
              <input
                type="text"
                required
                value={plate}
                onChange={(e) => handlePlateChange(e.target.value)}
                placeholder="HFX 412"
                className="mt-1 w-full rounded-[10px] border border-[#2A313B] bg-[#0B0F14] px-3 py-2 text-sm font-mono-tech uppercase text-[#F4F1EA]"
              />
            </label>
          </div>

          {plateMatched && (
            <p className="text-xs font-mono-tech text-[#4ADE80]">
              ✓ Plate matched — vehicle prefilled (editable)
            </p>
          )}

          <div className="grid grid-cols-3 gap-2.5">
            <label className="block text-xs text-[#C9D1D9]">
              Year
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2021"
                className="mt-1 w-full rounded-[10px] border border-[#2A313B] bg-[#0B0F14] px-3 py-2 text-sm text-[#F4F1EA]"
              />
            </label>
            <label className="block text-xs text-[#C9D1D9]">
              Make
              <input
                type="text"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                placeholder="Subaru"
                className="mt-1 w-full rounded-[10px] border border-[#2A313B] bg-[#0B0F14] px-3 py-2 text-sm text-[#F4F1EA]"
              />
            </label>
            <label className="block text-xs text-[#C9D1D9]">
              Model
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Crosstrek"
                className="mt-1 w-full rounded-[10px] border border-[#2A313B] bg-[#0B0F14] px-3 py-2 text-sm text-[#F4F1EA]"
              />
            </label>
          </div>

          <div aria-live="polite" className="min-h-4 text-xs text-[#F87171]">
            {errorMsg}
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setBookingStep(2)}
              className="text-xs font-mono-tech text-[#C9D1D9] hover:text-[#F4F1EA] cursor-pointer"
            >
              ← Back
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#FF5A1F] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0B0F14] cursor-pointer"
            >
              Confirm bay
            </button>
          </div>
        </form>
      )}

      {/* STEP 4: CONFIRMATION TICKET */}
      {bookingStep === 4 && lastBooking && (
        <div className="space-y-4 animate-[fadeIn_0.45s_ease-out]">
          <div className="rounded-[14px] border border-[#6FD3C1]/50 bg-[#0B0F14] p-5 space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-dashed border-[#2A313B] pb-3">
              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#4ADE80]">
                  BAY CONFIRMED
                </span>
                <div className="font-mono-tech text-2xl font-bold text-[#F4F1EA]">
                  {lastBooking.code}
                </div>
              </div>
              <div className="text-right font-mono-tech text-xs text-[#C9D1D9]">
                <div>{lastBooking.dateISO}</div>
                <div className="text-[#6FD3C1] font-semibold">
                  {lastBooking.time}
                </div>
              </div>
            </div>

            <div className="text-xs text-[#C9D1D9] space-y-1">
              <div className="font-semibold text-[#F4F1EA]">
                {lastBooking.customer.year} {lastBooking.customer.make}{" "}
                {lastBooking.customer.model} ({lastBooking.customer.plate})
              </div>
              <div>
                {SERVICES.filter((s) =>
                  lastBooking.serviceIds.includes(s.id)
                )
                  .map((s) => s.name)
                  .join(" · ")}
              </div>
              <div className="font-mono-tech text-[#4ADE80] pt-1">
                +{lastBooking.pointsEarned.toLocaleString()} Saltline pts earned
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => downloadBookingICS(lastBooking)}
              className="rounded-full border border-[#6FD3C1]/60 bg-[#6FD3C1]/10 px-4 py-2 text-xs font-mono-tech text-[#6FD3C1] hover:bg-[#6FD3C1]/20 cursor-pointer"
            >
              Add to calendar (.ics)
            </button>
            <a
              href="#loyalty-section"
              onClick={() => {
                closeBooking();
                onDone?.();
              }}
              className="rounded-full bg-[#FF5A1F] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#0B0F14]"
            >
              See my Saltline Card
            </a>
            <button
              type="button"
              onClick={() => setBookingStep(1)}
              className="ml-auto text-xs font-mono-tech text-[#C9D1D9] hover:text-[#F4F1EA] cursor-pointer"
            >
              Book another
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import { BRAND, SERVICES } from "@/content/brand";
import { BookingRecord } from "./store";

function formatICSDate(dateISO: string, timeHHMM: string, addMinutes = 0): string {
  const [y, m, d] = dateISO.split("-").map(Number);
  const [hh, mm] = timeHHMM.split(":").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, hh, mm + addMinutes));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(
    dt.getUTCDate()
  )}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00`;
}

export function downloadBookingICS(booking: BookingRecord) {
  const chosenNames = SERVICES.filter((s) =>
    booking.serviceIds.includes(s.id)
  ).map((s) => s.name);

  const dtStart = formatICSDate(booking.dateISO, booking.time, 0);
  const dtEnd = formatICSDate(
    booking.dateISO,
    booking.time,
    booking.totalDurationMin
  );

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Saltline Garage//Booking//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${booking.id}@saltlinegarage.ca`,
    `DTSTAMP:${formatICSDate(new Date().toISOString().slice(0, 10), "12:00")}`,
    `DTSTART;TZID=${BRAND.timezone}:${dtStart}`,
    `DTEND;TZID=${BRAND.timezone}:${dtEnd}`,
    `SUMMARY:${BRAND.name} — ${chosenNames.join(", ")}`,
    `LOCATION:${BRAND.address}`,
    `DESCRIPTION:Booking Code: ${booking.code}\\nVehicle: ${booking.customer.year} ${booking.customer.make} ${booking.customer.model} (${booking.customer.plate})\\nServices: ${chosenNames.join(", ")}\\nEstimated from $${booking.totalPriceFrom}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `saltline-${booking.code.toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

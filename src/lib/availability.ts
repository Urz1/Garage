import { BRAND } from "@/content/brand";
import { BookingRecord } from "./store";

export interface TimeSlot {
  time: string; // "HH:MM"
  minutesFromMidnight: number;
  status: "available" | "taken" | "insufficient";
}

export interface DayAvailability {
  dateISO: string;
  labelDay: string;
  labelDate: string;
  closed: boolean;
  slots: TimeSlot[];
}

function seededRandom(seedStr: string): number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function generate14DayAvailability(
  durationMin: number,
  existingBookings: BookingRecord[],
  baseDateISO: string
): DayAvailability[] {
  const days: DayAvailability[] = [];
  const today = new Date(`${baseDateISO}T12:00:00`);
  const effectiveDuration = Math.max(30, durationMin);

  for (let offset = 0; offset < 14; offset++) {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    const dateISO = d.toISOString().slice(0, 10);
    const dow = d.getDay(); // 0 = Sun, 6 = Sat

    const labelDay =
      offset === 0
        ? "Today"
        : d.toLocaleDateString("en-CA", { weekday: "short" });
    const labelDate = d.toLocaleDateString("en-CA", {
      month: "short",
      day: "numeric",
    });

    if (dow === 0) {
      days.push({ dateISO, labelDay, labelDate, closed: true, slots: [] });
      continue;
    }

    const openHour =
      dow === 6 ? BRAND.hours.saturday.open : BRAND.hours.weekday.open;
    const closeHour =
      dow === 6 ? BRAND.hours.saturday.close : BRAND.hours.weekday.close;

    const openMin = openHour * 60;
    const closeMin = closeHour * 60;

    // Collect blocked intervals from user's persisted bookings on this date
    const userBlocked = existingBookings
      .filter((b) => b.dateISO === dateISO)
      .map((b) => {
        const start = toMinutes(b.time);
        return { start, end: start + b.totalDurationMin };
      });

    // Generate 30-min slots
    const rawSlots: { time: string; min: number; taken: boolean }[] = [];
    for (let m = openMin; m < closeMin; m += 30) {
      const time = formatTime(m);
      const seededTaken = seededRandom(`${dateISO}-${time}`) < 0.4;
      const bookedTaken = userBlocked.some(
        (iv) => m >= iv.start && m < iv.end
      );
      rawSlots.push({ time, min: m, taken: seededTaken || bookedTaken });
    }

    // Check if slot can fit the entire requested duration without hitting closing or a taken slot
    const slots: TimeSlot[] = rawSlots.map((slot, idx) => {
      if (slot.taken) {
        return {
          time: slot.time,
          minutesFromMidnight: slot.min,
          status: "taken",
        };
      }
      if (slot.min + effectiveDuration > closeMin) {
        return {
          time: slot.time,
          minutesFromMidnight: slot.min,
          status: "insufficient",
        };
      }
      const blocksNeeded = Math.ceil(effectiveDuration / 30);
      for (let k = 1; k < blocksNeeded; k++) {
        if (!rawSlots[idx + k] || rawSlots[idx + k].taken) {
          return {
            time: slot.time,
            minutesFromMidnight: slot.min,
            status: "insufficient",
          };
        }
      }
      return {
        time: slot.time,
        minutesFromMidnight: slot.min,
        status: "available",
      };
    });

    days.push({ dateISO, labelDay, labelDate, closed: false, slots });
  }

  return days;
}

export function findFastestSlot(
  days: DayAvailability[]
): { dateISO: string; time: string } | null {
  for (const day of days) {
    if (day.closed) continue;
    const first = day.slots.find((s) => s.status === "available");
    if (first) {
      return { dateISO: day.dateISO, time: first.time };
    }
  }
  return null;
}

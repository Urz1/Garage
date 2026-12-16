"use client";

import { create } from "zustand";
import {
  LOYALTY_REWARDS,
  LOYALTY_TIERS,
  MOCK_MEMBER,
  SERVICES,
  VisitRecord,
} from "@/content/brand";

export interface BookingRecord {
  id: string;
  code: string;
  dateISO: string;
  time: string;
  serviceIds: string[];
  totalDurationMin: number;
  totalPriceFrom: number;
  pointsEarned: number;
  customer: {
    name: string;
    phone: string;
    email: string;
    plate: string;
    year: string;
    make: string;
    model: string;
  };
  createdAt: string;
}

export interface LoyaltyState {
  isMemberLoaded: boolean;
  memberName: string;
  memberId: string;
  points: number;
  pendingPoints: number;
  visits: VisitRecord[];
  redeemedRewardIds: string[];
}

interface AppState {
  // Story & UI state
  activeChapterIndex: number;
  scrollProgress: number;
  soundEnabled: boolean;
  lowPerfMode: boolean;
  reducedMotion: boolean;
  isLoaded: boolean;
  loadProgress: number;

  // Booking sheet state
  bookingOpen: boolean;
  bookingStep: 1 | 2 | 3 | 4; // 4 = confirmation ticket
  selectedServiceIds: string[];
  selectedDateISO: string | null;
  selectedTime: string | null;
  lastBooking: BookingRecord | null;
  bookings: BookingRecord[];

  // Loyalty state
  loyalty: LoyaltyState;
  hydrated: boolean;

  // Actions
  setActiveChapterIndex: (idx: number) => void;
  setScrollProgress: (p: number) => void;
  toggleSound: () => void;
  setLowPerfMode: (v: boolean) => void;
  setReducedMotion: (v: boolean) => void;
  setLoadProgress: (p: number) => void;
  setIsLoaded: (v: boolean) => void;

  openBooking: (opts?: {
    serviceId?: string;
    dateISO?: string;
    time?: string;
    step?: 1 | 2 | 3;
  }) => void;
  closeBooking: () => void;
  setBookingStep: (step: 1 | 2 | 3 | 4) => void;
  toggleService: (serviceId: string) => void;
  setSelectedSlot: (dateISO: string, time: string) => void;
  submitBooking: (customer: BookingRecord["customer"]) => BookingRecord;

  loadMockMember: () => void;
  redeemReward: (rewardId: string) => boolean;
  hydrateFromStorage: () => void;
}

const STORAGE_BOOKINGS_KEY = "saltline_bookings_v1";
const STORAGE_LOYALTY_KEY = "saltline_loyalty_v1";

function generateBookingCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "SLG-";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function getTierForPoints(points: number) {
  let current = LOYALTY_TIERS[0];
  for (const tier of LOYALTY_TIERS) {
    if (points >= tier.minPoints) {
      current = tier;
    }
  }
  const currentIdx = LOYALTY_TIERS.findIndex((t) => t.id === current.id);
  const next =
    currentIdx < LOYALTY_TIERS.length - 1 ? LOYALTY_TIERS[currentIdx + 1] : null;
  return { current, next };
}

const DEFAULT_LOYALTY: LoyaltyState = {
  isMemberLoaded: false,
  memberName: "Guest Driver",
  memberId: "SLG-GUEST",
  points: 0,
  pendingPoints: 0,
  visits: [],
  redeemedRewardIds: [],
};

export const useAppStore = create<AppState>((set, get) => ({
  activeChapterIndex: 0,
  scrollProgress: 0,
  soundEnabled: false,
  lowPerfMode: false,
  reducedMotion: false,
  isLoaded: false,
  loadProgress: 0,

  bookingOpen: false,
  bookingStep: 1,
  selectedServiceIds: ["tire-swap"],
  selectedDateISO: null,
  selectedTime: null,
  lastBooking: null,
  bookings: [],

  loyalty: DEFAULT_LOYALTY,
  hydrated: false,

  setActiveChapterIndex: (idx) => set({ activeChapterIndex: idx }),
  setScrollProgress: (p) => set({ scrollProgress: p }),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  setLowPerfMode: (v) => set({ lowPerfMode: v }),
  setReducedMotion: (v) => set({ reducedMotion: v }),
  setLoadProgress: (p) => set({ loadProgress: p }),
  setIsLoaded: (v) => set({ isLoaded: v }),

  openBooking: (opts) => {
    set((state) => {
      const nextServices = opts?.serviceId
        ? Array.from(new Set([opts.serviceId, ...state.selectedServiceIds]))
        : state.selectedServiceIds.length > 0
          ? state.selectedServiceIds
          : ["tire-swap"];
      return {
        bookingOpen: true,
        bookingStep: opts?.step ?? 1,
        selectedServiceIds: nextServices,
        selectedDateISO: opts?.dateISO ?? state.selectedDateISO,
        selectedTime: opts?.time ?? state.selectedTime,
      };
    });
  },

  closeBooking: () => set({ bookingOpen: false }),

  setBookingStep: (step) => set({ bookingStep: step }),

  toggleService: (serviceId) =>
    set((state) => {
      const exists = state.selectedServiceIds.includes(serviceId);
      const next = exists
        ? state.selectedServiceIds.filter((id) => id !== serviceId)
        : [...state.selectedServiceIds, serviceId];
      return { selectedServiceIds: next };
    }),

  setSelectedSlot: (dateISO, time) =>
    set({ selectedDateISO: dateISO, selectedTime: time }),

  submitBooking: (customer) => {
    const state = get();
    const chosen = SERVICES.filter((s) =>
      state.selectedServiceIds.includes(s.id)
    );
    const totalDurationMin = chosen.reduce((acc, s) => acc + s.durationMin, 0);
    const totalPriceFrom = chosen.reduce((acc, s) => acc + s.priceFrom, 0);
    const pointsEarned = Math.max(100, totalPriceFrom * 10);

    const booking: BookingRecord = {
      id: `bk-${Date.now()}`,
      code: generateBookingCode(),
      dateISO: state.selectedDateISO || new Date().toISOString().slice(0, 10),
      time: state.selectedTime || "09:30",
      serviceIds: state.selectedServiceIds,
      totalDurationMin,
      totalPriceFrom,
      pointsEarned,
      customer,
      createdAt: new Date().toISOString(),
    };

    const nextBookings = [booking, ...state.bookings];
    const nextLoyalty: LoyaltyState = {
      ...state.loyalty,
      isMemberLoaded: true,
      memberName:
        state.loyalty.isMemberLoaded &&
        state.loyalty.memberName !== "Guest Driver"
          ? state.loyalty.memberName
          : customer.name || "Guest Driver",
      memberId:
        state.loyalty.memberId === "SLG-GUEST"
          ? `SLG-${booking.code.slice(4)}`
          : state.loyalty.memberId,
      points: state.loyalty.points + pointsEarned,
      pendingPoints: state.loyalty.pendingPoints + pointsEarned,
      visits: [
        {
          id: booking.id,
          date: booking.dateISO,
          services: chosen.map((s) => s.name),
          vehicle: `${customer.year} ${customer.make} ${customer.model}`.trim(),
          pointsEarned,
          totalFrom: totalPriceFrom,
        },
        ...state.loyalty.visits,
      ],
    };

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(nextBookings));
        localStorage.setItem(STORAGE_LOYALTY_KEY, JSON.stringify(nextLoyalty));
      } catch {
        // Ignore storage quota errors
      }
    }

    set({
      bookings: nextBookings,
      lastBooking: booking,
      bookingStep: 4,
      loyalty: nextLoyalty,
    });

    return booking;
  },

  loadMockMember: () => {
    const nextLoyalty: LoyaltyState = {
      isMemberLoaded: true,
      memberName: MOCK_MEMBER.name,
      memberId: MOCK_MEMBER.memberId,
      points: MOCK_MEMBER.points,
      pendingPoints: 0,
      visits: MOCK_MEMBER.visits,
      redeemedRewardIds: [],
    };
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_LOYALTY_KEY, JSON.stringify(nextLoyalty));
      } catch {
        // Ignore
      }
    }
    set({ loyalty: nextLoyalty });
  },

  redeemReward: (rewardId) => {
    const state = get();
    const reward = LOYALTY_REWARDS.find((r) => r.id === rewardId);
    if (!reward) return false;
    if (state.loyalty.points < reward.pointsCost) return false;

    const nextLoyalty: LoyaltyState = {
      ...state.loyalty,
      points: state.loyalty.points - reward.pointsCost,
      redeemedRewardIds: [...state.loyalty.redeemedRewardIds, rewardId],
    };
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_LOYALTY_KEY, JSON.stringify(nextLoyalty));
      } catch {
        // Ignore
      }
    }
    set({ loyalty: nextLoyalty });
    return true;
  },

  hydrateFromStorage: () => {
    if (typeof window === "undefined") return;
    try {
      const rawBookings = localStorage.getItem(STORAGE_BOOKINGS_KEY);
      const rawLoyalty = localStorage.getItem(STORAGE_LOYALTY_KEY);
      const bookings: BookingRecord[] = rawBookings
        ? JSON.parse(rawBookings)
        : [];
      const loyalty: LoyaltyState = rawLoyalty
        ? JSON.parse(rawLoyalty)
        : DEFAULT_LOYALTY;
      set({ bookings, loyalty, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },
}));

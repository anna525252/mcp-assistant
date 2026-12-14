import type { Booking } from "@/types";

const ACTIVE = ["booked", "checked_in"];

export type Day = {
    iso: string;
    dayNumber: number;
    weekday: string;
    busy: boolean;
};

export function buildDays(cabinId: number, bookings: Booking[], count = 14): Day[] {
    const mine = bookings.filter(
        (b) => b.cabin_id === cabinId && ACTIVE.includes(b.status),
    );
    const today = new Date();
    const days: Day[] = [];
    for (let i = 0; i < count; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const iso = d.toLocaleDateString("sv-SE");
        const busy = mine.some((b) => b.check_in <= iso && iso < b.check_out);
        days.push({
            iso,
            dayNumber: d.getDate(),
            weekday: d.toLocaleDateString("ru-RU", { weekday: "short" }),
            busy,
        });
    }
    return days;
}
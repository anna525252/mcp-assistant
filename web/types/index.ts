export type BookingStatus = "booked" | "checked_in" | "checked_out" | "cancelled";

export type Booking = {
    id: number,
    cabin_id: number;
    cabin_name: string;
    guest_name: string;
    guests_count: number,
    check_in: string;
    check_out: string;
    status: BookingStatus;
};

export const STATUS_LABELS: Record<BookingStatus, string> = {
    booked: "Забронирована",
    checked_in: "Заселён",
    checked_out: "Выселен",
    cancelled: "Отменена",
};
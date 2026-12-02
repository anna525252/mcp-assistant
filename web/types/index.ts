export type BookingStatus =
  | "booked"
  | "checked_in"
  | "checked_out"
  | "cancelled";

export type Booking = {
  id: number;
  cabin_id: number;
  cabin_name: string;
  guest_name: string;
  guests_count: number;
  check_in: string;
  check_out: string;
  status: BookingStatus;
};

export type BookingService = {
  service_id: number;
  name: string;
  price: number;
  quantity: number;
};

export type BookingTotals = {
  nights: number;
  stay_total: number;
  services_total: number;
  total: number;
};

export type BookingCard = Booking & {
  created_at: string;
  services: BookingService[];
  totals: BookingTotals;
};

export const STATUS_LABELS: Record<BookingStatus, string> = {
  booked: "Забронирована",
  checked_in: "Заселён",
  checked_out: "Выселен",
  cancelled: "Отменена",
};

export type ActionState = {
  message: string | null;
  error: boolean;
};

export type Service = {
  id: number;
  name: string;
  price: number;
};

export type Cabin = {
    id: number;
    name: string;
    capacity: number;
    price_per_night: number;
    description: string;
};
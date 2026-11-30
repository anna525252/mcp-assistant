import Link from "next/link";
import { describeError } from "@/lib/error";
import { openMcp } from "@/lib/mcp";
import { STATUS_LABELS, type Booking } from "@/types";

export const dynamic = "force-dynamic";

async function loadBookings(): Promise<Booking[]> {
    const mcp = await openMcp();
    try {
        const result = await mcp.readResource({ uri: "bookings://list" });
        const first = result.contents[0];
        return typeof first?.text === "string" ? JSON.parse(first.text) : [];
    } finally {
        await mcp.close();
    }
}

export default async function BookingsPage() {
    let bookings: Booking[] = [];
    let problem: string | null = null;
    try {
        bookings = await loadBookings();
    } catch (error) {
        problem = describeError(error);
    }
    return (
        <>
            <h1>Все брони:</h1>
            <p>
                <Link href="/bookings/new">Забронировать</Link>
            </p>
            {problem && <p>{problem}</p>}
            {!problem && bookings.length === 0 && <p>Броней пока нет.</p>}
            {bookings.length > 0 && (
                <ul>
                    {bookings.map((booking) => (
                        <li key={booking.id}>
                            <Link href={`/bookings/${booking.id}`}>
                                Бронь №{booking.id}: {booking.guest_name}
                            </Link>
                            <p>
                                {booking.cabin_name}, гостей: {booking.guests_count}
                            </p>
                            <p>
                                {booking.check_in} - {booking.check_out}
                            </p>
                            <p>{STATUS_LABELS[booking.status]}</p>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}
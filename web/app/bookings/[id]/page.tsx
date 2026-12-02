import Link from "next/link";
import { notFound } from "next/navigation";
import { describeError } from "@/lib/error";
import { openMcp } from "@/lib/mcp";
import ActionForm from "@/app/components/ActionForm";
import { cancelAction, checkInAction, checkOutAction } from "@/app/bookings/actions";
import { STATUS_LABELS, type BookingCard, type Service } from "@/types";
import AddServiceForm from "@/app/components/AddServiceForm";
import { readJson } from "@/lib/resource";

export const dynamic = "force-dynamic";

async function loadBooking(id: string): Promise<BookingCard> {
    const mcp = await openMcp();
    try {
        const result = await mcp.readResource({ uri: `bookings://${id}` });
        const first = result.contents[0];
        if (typeof first?.text !== "string") {
            throw new Error("Пустая карточка брони.");
        }
        return JSON.parse(first.text);
    } finally {
        await mcp.close();
    }
}

export default async function BookingPage({
    params,
}: PageProps<"/bookings/[id]">) {
    const { id } = await params;
    if (!/^\d+$/.test(id)) {
        notFound();
    }
    let booking: BookingCard | null = null;
    let services: Service[] = [];
    let problem: string | null = null;
    try {
        booking = await loadBooking(id);
        services = await readJson<Service[]>("services://list");
    } catch (error) {
        const text = error instanceof Error ? error.message : "";
        if (text.includes("Error creating resource from template")) {
            notFound();
        }
        problem = describeError(error);
    }
    if (!booking) {
        return (
            <>
                <p>
                    <Link href="/bookings">Все брони</Link>
                </p>
                <h1>Бронь №{id}</h1>
                <p>{problem}</p>
            </>
        );
    }

    return (
        <>
            <p>
                <Link href="/bookings">Все брони</Link>
            </p>
            <h1>Бронь №{booking.id}</h1>
            <p>Гость: {booking.guest_name}</p>
            <p>Домик: {booking.cabin_name}</p>
            <p>Гостей: {booking.guests_count}</p>
            <p>Заезд: {booking.check_in}</p>
            <p>Выезд: {booking.check_out}</p>
            <p>Статус: {STATUS_LABELS[booking.status]}</p>
            {booking.status === "booked" && (
                <ActionForm action={checkInAction} bookingId={booking.id} label="Заселить" />
            )}
            {booking.status === "checked_in" && (
                <ActionForm action={checkOutAction} bookingId={booking.id} label="Выселить" />
            )}
            {booking.status === "booked" && (
                <ActionForm action={cancelAction} bookingId={booking.id} label="Отменить бронь" confirmText={`Отменить бронь №${booking.id}?`} />
            )}
            <h2>Доп. услуги</h2>
            {booking.services.length === 0 ? (
                <p>Доп. услуг нет.</p>
            ) : (
                <ul>
                    {booking.services.map((service) => (
                        <li key={service.service_id}>
                            {service.name} в количестве {service.quantity}, {service.price * service.quantity} рублей.
                        </li>
                    ))}
                </ul>
            )}
            {(booking.status === "booked" || booking.status === "checked_in") && (
                <AddServiceForm bookingId={booking.id} services={services} />
            )}
            <h2>Стоимость</h2>
            <p>Ночей: {booking.totals.nights}</p>
            <p>Проживание: {booking.totals.stay_total}</p>
            <p>Доп. услуги: {booking.totals.services_total} рублей</p>
            <p>Итого: {booking.totals.total}</p>
        </>
    );
}
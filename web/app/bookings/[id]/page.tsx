import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { describeError } from "@/lib/error";
import { openMcp } from "@/lib/mcp";
import ActionForm from "@/app/components/ActionForm";
import AddServiceForm from "@/app/components/AddServiceForm";
import { cancelAction, checkInAction, checkOutAction } from "@/app/bookings/actions";
import { readJson } from "@/lib/resource";
import { STATUS_LABELS, type BookingCard, type Service } from "@/types";
import { NEEDS_APPROVAL } from "@/lib/approval";

export const dynamic = "force-dynamic";

const PHOTOS: Record<number, string> = {
    1: "/cabins/1.jpg",
    2: "/cabins/2.jpg",
    3: "/cabins/3.jpg",
    4: "/cabins/4.jpg",
    5: "/cabins/5.jpg",
    6: "/cabins/6.jpg",
};

function formatDate(value: string) {
    return new Date(value).toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    });
}

function statusStyle(status: BookingCard["status"]) {
    switch (status) {
        case "booked":
            return "border-milk/50 bg-stone/70 text-milk";
        case "checked_in":
            return "border-milk/50 bg-moss/70 text-white";
        case "checked_out":
            return "border-milk/30 bg-stone/50 text-milk/80";
        case "cancelled":
            return "border-milk/50 bg-clay/70 text-white";
        default:
            return "border-milk/50 bg-stone/70 text-milk";
    }
}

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

export default async function BookingPage({ params }: PageProps<"/bookings/[id]">) {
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
            <section className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-24 sm:px-8 xl:px-20 xl:pb-20 xl:pt-28 text-stone">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
                    <h1 className="text-4xl sm:text-5xl xl:text-[64px] font-bold leading-[1.1]">Бронь №{id}</h1>
                    <Link
                        href="/bookings"
                        className="shrink-0 rounded-3xl border-2 border-stone bg-stone px-7 py-3 text-xl font-semibold text-milk transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(47,58,64,0.25)]"
                    >
                        Все брони
                    </Link>
                </div>
                <p role="alert" className="mt-10 max-w-xl rounded-2xl border-2 border-clay p-5 text-xl font-semibold">
                    {problem}
                </p>
            </section>
        );
    }

    const photo = PHOTOS[booking.cabin_id];
    const active = booking.status === "booked" || booking.status === "checked_in";

    return (
        <section className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-24 sm:px-8 xl:px-20 xl:pb-20 xl:pt-28 text-stone">
            <style>{`@keyframes rise { from { opacity: 0; transform: translateY(24px); } }`}</style>

            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
                <h1 className="text-4xl sm:text-5xl xl:text-[64px] font-bold leading-[1.1]">Бронь №{booking.id}</h1>
                <Link
                    href="/bookings"
                    className="shrink-0 rounded-3xl border-2 border-stone bg-stone px-7 py-3 text-xl font-semibold text-milk transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(47,58,64,0.25)]"
                >
                    Все брони
                </Link>
            </div>

            <div className="mt-12 flex items-center justify-between border-b border-stone/20 pb-4">
                <p className="text-sm font-semibold uppercase tracking-widest text-stone/50">
                    Карточка брони
                </p>
                <div className="flex gap-3 text-sm font-semibold uppercase tracking-widest text-stone/50">
                    <p>Статус:</p>
                    <span className="text-stone">{STATUS_LABELS[booking.status]}</span>
                </div>
            </div>

            <div className="mt-7 grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="min-w-0 xl:col-span-7 animate-[rise_0.6s_ease-out_backwards]">
                    <div className="relative h-64 sm:h-[420px] overflow-hidden rounded-3xl bg-stone text-milk">
                        {photo && (
                            <Image
                                src={photo}
                                alt={`Домик ${booking.cabin_name}`}
                                fill
                                sizes="(min-width: 1280px) 60vw, 100vw"
                                className="object-cover"
                            />
                        )}
                        <span className="absolute inset-0 bg-linear-to-b from-stone/50 via-transparent to-stone/70" />
                        <span className="absolute left-5 right-5 top-5 flex items-start justify-between gap-2 text-sm font-semibold">
                            <span className="rounded-3xl border-2 border-milk/50 bg-stone/50 px-4 py-1 text-milk backdrop-blur-sm">
                                № {booking.id}
                            </span>
                            <span
                                className={`rounded-3xl border-2 px-4 py-1 backdrop-blur-sm ${statusStyle(booking.status)}`}
                            >
                                {STATUS_LABELS[booking.status]}
                            </span>
                        </span>
                        <span className="absolute bottom-5 left-6 right-6">
                            <span className="block text-3xl sm:text-5xl font-bold leading-tight drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]">
                                «{booking.cabin_name}»
                            </span>
                            <span className="block text-xl font-semibold drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]">
                                Гостей: {booking.guests_count}
                            </span>
                        </span>
                    </div>
                </div>

                <div
                    className="min-w-0 xl:col-span-5 flex animate-[rise_0.6s_ease-out_backwards] flex-col gap-5"
                    style={{ animationDelay: "60ms" }}
                >
                    <div className="rounded-3xl border-2 border-stone/15 bg-white/25 p-6">
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone">Гость</p>
                        <h2 className="mt-2 text-3xl font-bold leading-tight break-words">{booking.guest_name}</h2>

                        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl bg-stone/[0.05] p-4">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone/45">Заезд</p>
                                <p className="mt-2 text-lg font-bold">{formatDate(booking.check_in)}</p>
                            </div>
                            <div className="sm:text-right">
                                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone/45">Выезд</p>
                                <p className="mt-2 text-lg font-bold">{formatDate(booking.check_out)}</p>
                            </div>
                        </div>
                    </div>

                    {active && (
                        <div className="rounded-3xl border-2 border-stone/15 bg-white/25 p-6">
                            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone">Действия</p>
                            <div className="mt-4 flex flex-wrap items-center gap-4 text-lg font-semibold">
                                {booking.status === "booked" && (
                                    <ActionForm action={checkInAction} bookingId={booking.id} label="Заселить" />
                                )}
                                {booking.status === "checked_in" && (
                                    <ActionForm
                                        action={checkOutAction}
                                        bookingId={booking.id}
                                        label="Выселить"
                                        confirmText={NEEDS_APPROVAL.includes("check_out") ? `Выселить гостя ${booking.guest_name} из домика «${booking.cabin_name}» (бронь №${booking.id})?` : undefined}
                                    />
                                )}
                                {booking.status === "booked" && (
                                    <ActionForm
                                        action={cancelAction}
                                        bookingId={booking.id}
                                        label="Отменить бронь"
                                        confirmText={`Отменить бронь №${booking.id}?`}
                                    />
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-12 flex flex-wrap gap-3 items-end justify-between border-b border-stone/20 pb-4">
                <h2 className="text-2xl sm:text-4xl font-bold leading-tight">Услуги и стоимость</h2>
                <span className="text-sm font-semibold uppercase tracking-widest text-stone/50">
                    Услуг: <span className="text-stone">{booking.services.length}</span>
                </span>
            </div>

            <div className="mt-7 grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div
                    className="min-w-0 xl:col-span-7 flex animate-[rise_0.6s_ease-out_backwards] flex-col gap-5"
                    style={{ animationDelay: "120ms" }}
                >
                    {booking.services.length === 0 ? (
                        <div className="rounded-3xl border-2 border-stone/20 px-8 py-12 text-center">
                            <p className="text-2xl font-bold">Доп. услуг нет</p>
                            <p className="mt-3 text-stone/60">Добавленные услуги появятся здесь.</p>
                        </div>
                    ) : (
                        <ul className="flex flex-wrap gap-4 text-xl font-semibold">
                            {booking.services.map((service) => (
                                <li
                                    key={service.service_id}
                                    className="rounded-3xl border-2 border-stone/15 bg-white/25 px-6 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-stone/40 hover:bg-white/45"
                                >
                                    {service.name}, {service.quantity} шт., {(service.price * service.quantity).toLocaleString("ru-RU")} рублей
                                </li>
                            ))}
                        </ul>
                    )}

                    {active && <AddServiceForm bookingId={booking.id} services={services} />}
                </div>

                <div
                    className="min-w-0 xl:col-span-5 animate-[rise_0.6s_ease-out_backwards]"
                    style={{ animationDelay: "180ms" }}
                >
                    <div className="rounded-3xl border-2 border-milk/50 bg-stone p-6 text-milk">
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-milk/60">Стоимость</p>
                        <dl className="mt-4 flex flex-col gap-3 text-lg font-semibold">
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-milk/80">Ночей</dt>
                                <dd>{booking.totals.nights}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-milk/80">Проживание</dt>
                                <dd>{booking.totals.stay_total.toLocaleString("ru-RU")} рублей</dd>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-milk/80">Доп. услуги</dt>
                                <dd>{booking.totals.services_total.toLocaleString("ru-RU")} рублей</dd>
                            </div>
                        </dl>
                        <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-milk/30 pt-5">
                            <span className="text-xl font-semibold">Итого</span>
                            <span className="text-2xl sm:text-4xl font-bold">{booking.totals.total.toLocaleString("ru-RU")} рублей</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
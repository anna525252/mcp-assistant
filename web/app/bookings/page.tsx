import Image from "next/image";
import Link from "next/link";
import { describeError } from "@/lib/error";
import { readJson } from "@/lib/resource";
import { STATUS_LABELS, type Booking } from "@/types";

export const dynamic = "force-dynamic";

const PHOTOS: Record<number, string> = {
  1: "/cabins/1.jpg",
  2: "/cabins/2.jpg",
  3: "/cabins/3.jpg",
  4: "/cabins/4.jpg",
  5: "/cabins/5.jpg",
  6: "/cabins/6.jpg",
};

const FILTERS = [
  { value: "", label: "Все" },
  { value: "booked", label: "Забронированы" },
  { value: "checked_in", label: "Заселены" },
  { value: "checked_out", label: "Выселены" },
  { value: "cancelled", label: "Отменены" },
];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

function statusStyle(status: Booking["status"]) {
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

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;

  let bookings: Booking[] = [];
  let problem: string | null = null;
  try {
    bookings = await readJson<Booking[]>("bookings://list");
  } catch (error) {
    problem = describeError(error);
  }

  const today = new Date().toLocaleDateString("sv-SE");
  const currentFilter = FILTERS.find((f) => f.value === (status ?? "")) ?? FILTERS[0];
  const shown = [...bookings]
    .filter((b) => !status || b.status === status)
    .sort((a, b) => Number(a.id) - Number(b.id));

  return (
    <section className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-24 sm:px-8 xl:px-20 xl:pb-20 xl:pt-28 text-stone">
      <style>{`@keyframes rise { from { opacity: 0; transform: translateY(24px); } }`}</style>

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <h1 className="text-4xl sm:text-5xl xl:text-[64px] font-bold leading-[1.1]">Все брони</h1>
        <Link
          href="/bookings/new"
          className="shrink-0 rounded-3xl border-2 border-stone bg-stone px-7 py-3 text-xl font-semibold text-milk transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(47,58,64,0.25)]"
        >
          Забронировать
        </Link>
      </div>

      <div className="mt-8 flex flex-col items-start gap-4 pb-4 md:mt-12 md:flex-row md:items-center md:justify-between border-b border-stone/20">
        <p className="text-sm font-semibold uppercase tracking-widest text-stone/50">
          Список бронирований
        </p>

        <div className="flex flex-wrap items-center gap-4 sm:gap-8">
          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-3xl border-2 border-stone/30 px-5 py-2 text-base font-semibold transition-colors hover:border-stone [&::-webkit-details-marker]:hidden">
              Статус: {currentFilter.label}
              <Image
                src="/chevron.svg"
                alt=""
                width={12}
                height={12}
                className="transition-transform duration-300 group-open:rotate-180"
              />
            </summary>
            <ul className="absolute left-0 md:left-auto md:right-0 z-20 mt-2 w-60 rounded-2xl border-2 border-stone/20 bg-milk p-2 shadow-[0_12px_35px_rgba(47,58,64,0.15)]">
              {FILTERS.map((filter) => {
                const active = (status ?? "") === filter.value;
                return (
                  <li key={filter.value}>
                    <Link
                      href={filter.value ? `/bookings?status=${filter.value}` : "/bookings"}
                      className={`block rounded-xl px-4 py-2 text-base font-semibold transition-colors ${active ? "bg-stone text-milk" : "hover:bg-stone/10"
                        }`}
                    >
                      {filter.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </details>

          <div className="flex gap-3 text-sm font-semibold uppercase tracking-widest text-stone/50">
            <p>Всего:</p>
            <span className="text-stone">{bookings.length}</span>
          </div>
        </div>
      </div>

      {problem && (
        <p role="alert" className="mt-10 max-w-xl rounded-2xl border-2 border-[#a3492f] p-5 text-xl font-semibold">
          {problem}
        </p>
      )}

      {!problem && shown.length === 0 && (
        <div className="mt-10 rounded-3xl border-2 border-stone/20 px-8 py-16 text-center">
          <p className="text-2xl font-bold">{status ? "С таким статусом броней нет" : "Броней нет"}</p>
          <p className="mt-3 text-stone/60">
            {status ? "Выберите другой фильтр." : "Созданные бронирования появятся здесь."}
          </p>
        </div>
      )}

      {shown.length > 0 && (
        <ul className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((booking, index) => {
            const photo = PHOTOS[booking.cabin_id];
            const arrivesToday = booking.status === "booked" && booking.check_in === today;
            return (
              <li
                key={booking.id}
                className="animate-[rise_0.6s_ease-out_backwards]"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <Link
                  href={`/bookings/${booking.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border-2 border-stone/15 bg-white/25 transition-all duration-300 hover:-translate-y-1 hover:border-stone/40 hover:shadow-[0_12px_35px_rgba(47,58,64,0.15)]"
                >
                  <div className="relative h-40 overflow-hidden bg-stone">
                    {photo && (
                      <Image
                        src={photo}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute inset-0 bg-linear-to-b from-stone/50 via-transparent to-stone/60" />
                    <span className="absolute left-5 top-4 rounded-3xl border-2 border-milk/50 bg-stone/50 px-4 py-1 text-sm font-semibold text-milk backdrop-blur-sm">
                      № {booking.id}
                    </span>
                    <span
                      className={`absolute right-5 top-4 rounded-3xl border-2 px-4 py-1 text-sm font-semibold backdrop-blur-sm ${statusStyle(booking.status)}`}
                    >
                      {STATUS_LABELS[booking.status]}
                    </span>
                    <span className="absolute bottom-3 left-5 text-xl font-bold text-milk drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]">
                      «{booking.cabin_name}»
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="min-w-0 text-xl sm:text-2xl font-bold leading-tight break-words transition-colors group-hover:text-moss">
                        {booking.guest_name}
                      </h2>
                      <p className="shrink-0 pt-1 text-sm text-stone/60">до {booking.guests_count} гостей</p>
                    </div>

                    {arrivesToday && (
                      <span className="mt-3 w-fit rounded-full bg-stone px-3 py-1 text-xs font-bold text-milk">
                        Заезд сегодня
                      </span>
                    )}

                    <div className="mt-5 flex items-center justify-between rounded-2xl bg-stone/[0.05] p-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone/45">Заезд</p>
                        <p className="mt-2 text-base font-bold">{formatDate(booking.check_in)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone/45">Выезд</p>
                        <p className="mt-2 text-base font-bold">{formatDate(booking.check_out)}</p>
                      </div>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-6">
                      <span className="text-sm font-medium text-stone/45">Подробнее о брони</span>
                      <span className="flex size-9 items-center justify-center rounded-full border border-stone/20 transition-all duration-300 group-hover:border-stone group-hover:bg-stone">
                        <Image
                          src="/arrow.svg"
                          alt=""
                          width={16}
                          height={16}
                          className="transition-all duration-300 group-hover:brightness-0 group-hover:invert"
                        />
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
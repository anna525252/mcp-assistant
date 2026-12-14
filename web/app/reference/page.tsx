import Image from "next/image";
import Link from "next/link";
import { describeError } from "@/lib/error";
import { readJson } from "@/lib/resource";
import { buildDays } from "@/lib/availability";
import type { Cabin, Service, Booking } from "@/types";

export const dynamic = "force-dynamic";

const PHOTOS: Record<number, string> = {
  1: "/cabins/1.jpg",
  2: "/cabins/2.jpg",
  3: "/cabins/3.jpg",
  4: "/cabins/4.jpg",
  5: "/cabins/5.jpg",
  6: "/cabins/6.jpg",
};

const SPANS = [
  "md:col-span-7",
  "md:col-span-5",
  "md:col-span-5",
  "md:col-span-7",
  "md:col-span-6",
  "md:col-span-6",
];

const FILTERS = [
  { value: "", label: "Все" },
  { value: "free", label: "Свободны сегодня" },
  { value: "busy", label: "Заняты сегодня" },
];

export default async function ReferencePage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  const { show } = await searchParams;

  let cabins: Cabin[] = [];
  let services: Service[] = [];
  let bookings: Booking[] = [];
  let problem: string | null = null;
  try {
    cabins = await readJson<Cabin[]>("cabins://catalog");
    services = await readJson<Service[]>("services://list");
    bookings = await readJson<Booking[]>("bookings://list");
  } catch (error) {
    problem = describeError(error);
  }

  if (problem) {
    return (
      <div className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-24 sm:px-8 xl:px-20 xl:pb-16 xl:pt-28 text-stone">
        <h1 className="text-4xl sm:text-5xl xl:text-[64px] font-bold leading-[1.1]">Каталог</h1>
        <p role="alert" className="mt-6 max-w-xl rounded-2xl border-2 border-clay p-5 text-xl font-semibold">
          {problem}
        </p>
      </div>
    );
  }

  const withDays = cabins.map((cabin) => ({ cabin, days: buildDays(cabin.id, bookings) }));
  const freeToday = withDays.filter((item) => !item.days[0].busy).length;
  const shown = withDays.filter(
    (item) => !show || (show === "free" ? !item.days[0].busy : item.days[0].busy),
  );
  const currentFilter = FILTERS.find((f) => f.value === (show ?? "")) ?? FILTERS[0];

  return (
    <section className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-24 sm:px-8 xl:px-20 xl:pb-16 xl:pt-28 text-stone">
      <style>{`@keyframes rise { from { opacity: 0; transform: translateY(24px); } }`}</style>

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <h1 className="text-4xl sm:text-5xl xl:text-[64px] font-bold leading-[1.1]">Каталог</h1>
        <Link
          href="/bookings/new"
          className="shrink-0 rounded-3xl border-2 border-stone bg-stone px-7 py-3 text-xl font-semibold text-milk transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(47,58,64,0.25)]"
        >
          Забронировать
        </Link>
      </div>

      <div className="mt-8 flex flex-col items-start gap-4 border-b border-stone/20 pb-4 md:mt-12 md:flex-row md:items-center md:justify-between">
        <p className="text-sm font-semibold uppercase tracking-widest text-stone/50">
          Домики и услуги
        </p>

        <div className="flex flex-wrap items-center gap-4 sm:gap-8">
          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-3xl border-2 border-stone/30 px-5 py-2 text-base font-semibold transition-colors hover:border-stone [&::-webkit-details-marker]:hidden">
              Показать: {currentFilter.label}
              <Image
                src="/chevron.svg"
                alt=""
                width={12}
                height={12}
                className="transition-transform duration-300 group-open:rotate-180"
              />
            </summary>
            <ul className="absolute left-0 md:left-auto md:right-0 z-20 mt-2 w-64 rounded-2xl border-2 border-stone/20 bg-milk p-2 shadow-[0_12px_35px_rgba(47,58,64,0.15)]">
              {FILTERS.map((filter) => {
                const active = (show ?? "") === filter.value;
                return (
                  <li key={filter.value}>
                    <Link
                      href={filter.value ? `/reference?show=${filter.value}` : "/reference"}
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

          <div className="flex flex-wrap gap-6 text-sm font-semibold uppercase tracking-widest text-stone/50">
            <p>
              Всего: <span className="text-stone">{cabins.length}</span>
            </p>
            <p>
              Свободно: <span className="text-stone">{freeToday}</span>
            </p>
          </div>
        </div>
      </div>

      {shown.length === 0 && (
        <div className="mt-10 rounded-3xl border-2 border-stone/20 px-8 py-16 text-center">
          <p className="text-2xl font-bold">
            {cabins.length === 0 ? "Домиков нет" : "Подходящих домиков нет"}
          </p>
          <p className="mt-3 text-stone/60">
            {cabins.length === 0 ? "Каталог пока пуст." : "Выберите другой фильтр."}
          </p>
        </div>
      )}

      <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-12">
        {shown.map(({ cabin, days }, i) => {
          const id = `cabin-${cabin.id}`;
          const busyToday = days[0].busy;
          const photo = PHOTOS[cabin.id];

          return (
            <div
              key={cabin.id}
              className={`${SPANS[i % SPANS.length]} animate-[rise_0.6s_ease-out_backwards]`}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <button
                type="button"
                popoverTarget={id}
                className="group relative block h-80 w-full overflow-hidden rounded-3xl bg-stone text-left text-milk transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(47,58,64,0.25)]"
              >
                {photo && (
                  <Image
                    src={photo}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 60vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <span className="absolute inset-0 bg-linear-to-b from-stone/50 via-transparent to-stone/70" />
                <span className="absolute left-5 right-5 top-5 flex flex-wrap items-start justify-between gap-2 text-sm font-semibold">
                  <span
                    className={`rounded-3xl border-2 border-milk/50 px-4 py-1 text-white backdrop-blur-sm ${busyToday ? "bg-clay/70" : "bg-moss/70"
                      }`}
                  >
                    {busyToday ? "Занят сегодня" : "Свободен сегодня"}
                  </span>
                  <span className="rounded-3xl border-2 border-milk/50 bg-stone/50 px-4 py-1 text-milk backdrop-blur-sm">
                    {cabin.price_per_night.toLocaleString("ru-RU")} рублей / ночь
                  </span>
                </span>
                <span className="absolute bottom-5 left-6 right-6">
                  <span className="block text-2xl sm:text-4xl font-bold leading-tight drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]">
                    {cabin.name}
                  </span>
                  <span className="block text-xl font-semibold drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]">
                    до {cabin.capacity} гостей
                  </span>
                </span>
              </button>

              <div
                id={id}
                popover="auto"
                className="m-auto max-h-[90vh] w-[min(960px,92vw)] overflow-auto rounded-3xl border-2 border-milk/50 bg-stone p-0 text-milk backdrop:bg-black/60 backdrop:backdrop-blur-sm"
              >
                <div className="grid grid-cols-1 gap-6 p-4 md:grid-cols-2 md:p-6">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border-2 border-milk/50 bg-milk/10">
                    {photo && (
                      <Image
                        src={photo}
                        alt={`Домик ${cabin.name}`}
                        fill
                        sizes="480px"
                        className="object-cover"
                      />
                    )}
                  </div>

                  <div className="flex flex-col gap-5">
                    <div>
                      <h2 className="text-2xl sm:text-4xl font-bold leading-tight">{cabin.name}</h2>
                      <p className="mt-1 text-xl font-semibold text-milk/80">
                        до {cabin.capacity} гостей, {cabin.price_per_night.toLocaleString("ru-RU")} рублей за ночь
                      </p>
                    </div>

                    <p className="text-lg font-[450]">{cabin.description}</p>

                    <div>
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-lg font-semibold">Ближайшие 14 дней</p>
                        <span
                          className={`rounded-3xl border-2 border-milk/50 px-4 py-1 text-sm font-semibold text-white ${busyToday ? "bg-clay/70" : "bg-moss/70"
                            }`}
                        >
                          {busyToday ? "Занят сегодня" : "Свободен сегодня"}
                        </span>
                      </div>
                      <ul className="grid grid-cols-7 gap-1 sm:gap-1.5">
                        {days.map((day) => {
                          const label = `${day.dayNumber} ${day.weekday}: ${day.busy ? "занято" : "свободно"}`;
                          return (
                            <li
                              key={day.iso}
                              title={label}
                              aria-label={label}
                              className={`flex aspect-square flex-col items-center justify-center rounded-lg text-sm sm:text-base font-semibold leading-tight ${day.busy ? "bg-clay" : "border-2 border-milk/30 bg-milk/15"
                                }`}
                            >
                              {day.dayNumber}
                              <span className="text-[10px] font-normal opacity-70">{day.weekday}</span>
                            </li>
                          );
                        })}
                      </ul>
                      <p className="mt-2 text-sm text-milk/70">
                        Светлые клетки свободны, красные заняты.
                      </p>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center gap-5 sm:gap-8 pt-2 text-xl font-semibold">
                      <Link
                        href={`/bookings/new?cabin=${encodeURIComponent(cabin.name)}`}
                        className="w-56 rounded-3xl border-2 border-milk/50 bg-milk/20 px-5 py-2 text-center text-milk transition-all duration-300 hover:-translate-y-0.5 hover:bg-milk/30"
                      >
                        Забронировать
                      </Link>
                      <button
                        type="button"
                        popoverTarget={id}
                        popoverTargetAction="hide"
                        className="border-b-2 border-milk py-2 text-milk"
                      >
                        Закрыть
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-12 flex flex-wrap gap-3 items-end justify-between border-b border-stone/20 pb-4">
        <h2 className="text-2xl sm:text-4xl font-bold leading-tight">Дополнительные услуги</h2>
        <span className="text-sm font-semibold uppercase tracking-widest text-stone/50">
          Всего: <span className="text-stone">{services.length}</span>
        </span>
      </div>
      <ul className="mt-5 flex flex-wrap gap-4 text-xl font-semibold">
        {services.map((service) => (
          <li
            key={service.id}
            className="rounded-3xl border-2 border-stone/15 bg-white/25 px-6 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-stone/40 hover:bg-white/45"
          >
            {service.name}, {service.price.toLocaleString("ru-RU")} рублей
          </li>
        ))}
      </ul>
    </section>
  );
}
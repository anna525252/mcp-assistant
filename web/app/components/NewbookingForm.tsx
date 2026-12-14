"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createBookingAction } from "@/app/bookings/actions";
import type { ActionState, Cabin, Service } from "@/types";

type Initial = { cabin: string; check_in: string; check_out: string; guests_count: string };
type Values = {
  lastName: string;
  firstName: string;
  cabin: string;
  guests: string;
  checkIn: string;
  checkOut: string;
  services: string[];
};
type Errors = Partial<Record<keyof Values, string>>;
type TextKey = Exclude<keyof Values, "services">;

const MAX_NIGHTS = 60;
const NAME_RE = /^[A-Za-zА-Яа-яЁё]+(?:[-'’][A-Za-zА-Яа-яЁё]+)*$/;

function checkName(value: string, label: string, accusative: string): string | undefined {
  const v = value.trim();
  if (!v) return `Укажите ${accusative}.`;
  if (v.length < 2) return `${label}: минимум 2 буквы.`;
  if (v.length > 50) return `${label}: не длиннее 50 символов.`;
  if (!NAME_RE.test(v)) return `${label}: только буквы, дефис и апостроф.`;
}

function nightsBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
}

function nightWord(n: number) {
  if (n % 100 >= 11 && n % 100 <= 14) return "ночей";
  if (n % 10 === 1) return "ночь";
  if (n % 10 >= 2 && n % 10 <= 4) return "ночи";
  return "ночей";
}

function shortDate(value: string) {
  return new Date(value).toLocaleDateString("ru-RU", { day: "numeric", month: "long", timeZone: "UTC" });
}

function validate(v: Values, cabins: Cabin[], today: string): Errors {
  const e: Errors = {};
  const last = checkName(v.lastName, "Фамилия", "фамилию");
  const first = checkName(v.firstName, "Имя", "имя");
  if (last) e.lastName = last;
  if (first) e.firstName = first;

  const cabin = cabins.find((c) => c.name === v.cabin);
  if (!cabin) e.cabin = "Выберите домик.";

  const guests = Number(v.guests);
  const maxGuests = cabin?.capacity ?? 20;
  if (!v.guests || !Number.isInteger(guests) || guests < 1) e.guests = "Укажите число гостей от 1.";
  else if (guests > maxGuests) e.guests = `В этом домике не больше ${maxGuests} гостей.`;

  if (!v.checkIn) e.checkIn = "Укажите дату заезда.";
  else if (v.checkIn < today) e.checkIn = "Заезд не может быть в прошлом.";

  if (!v.checkOut) e.checkOut = "Укажите дату выезда.";
  else if (v.checkIn && v.checkOut <= v.checkIn) e.checkOut = "Выезд должен быть позже заезда.";
  else if (v.checkIn && nightsBetween(v.checkIn, v.checkOut) > MAX_NIGHTS)
    e.checkOut = `Не больше ${MAX_NIGHTS} ночей.`;

  return e;
}

const inputClass = (error?: string) =>
  `w-full min-w-0 rounded-2xl border-2 bg-white/40 px-4 py-3 text-lg font-medium outline-none transition-colors focus:border-stone ${
    error ? "border-[#a3492f]" : "border-stone/30"
  }`;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5">
      <h2 className="border-b border-stone/20 pb-3 text-sm font-semibold uppercase tracking-widest text-stone/50">
        {title}
      </h2>
      {children}
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-2">
      <span className="text-lg font-semibold">{label}</span>
      {children}
      {error && <span className="text-sm font-semibold text-[#a3492f]">{error}</span>}
    </label>
  );
}

export default function NewBookingForm({
  cabins,
  services,
  today,
  initial,
}: {
  cabins: Cabin[];
  services: Service[];
  today: string;
  initial: Initial;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(createBookingAction, {
    message: null,
    error: false,
  });
  const [values, setValues] = useState<Values>({
    lastName: "",
    firstName: "",
    cabin: cabins.some((c) => c.name === initial.cabin) ? initial.cabin : "",
    guests: initial.guests_count,
    checkIn: initial.check_in,
    checkOut: initial.check_out,
    services: [],
  });
  const [errors, setErrors] = useState<Errors>({});

  function set(key: TextKey, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function toggleService(name: string) {
    setValues((prev) => ({
      ...prev,
      services: prev.services.includes(name)
        ? prev.services.filter((s) => s !== name)
        : [...prev.services, name],
    }));
  }

  function handleAction(formData: FormData) {
    const found = validate(values, cabins, today);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    formData.set("guest_name", `${values.lastName.trim()} ${values.firstName.trim()}`);
    formAction(formData);
  }

  const selected = cabins.find((c) => c.name === values.cabin);
  const nights =
    values.checkIn && values.checkOut && values.checkOut > values.checkIn
      ? nightsBetween(values.checkIn, values.checkOut)
      : 0;
  const stayTotal = selected && nights ? selected.price_per_night * nights : 0;
  const servicesTotal = values.services.reduce(
    (sum, name) => sum + (services.find((s) => s.name === name)?.price ?? 0),
    0,
  );
  const total = stayTotal ? stayTotal + servicesTotal : 0;

  return (
    <div className="mt-7 grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
      <form
        action={handleAction}
        noValidate
        className="flex min-w-0 flex-col gap-8 rounded-3xl border-2 border-stone/20 bg-white/25 p-4 sm:p-8"
      >
        {state.message && (
          <p
            role={state.error ? "alert" : "status"}
            className={`rounded-2xl border-2 p-5 text-xl font-semibold ${
              state.error ? "border-[#a3492f]" : "border-moss bg-moss/10"
            }`}
          >
            {state.message}
            {!state.error && (
              <Link href="/bookings" className="ml-4 border-b-2 border-stone">
                Смотреть все брони
              </Link>
            )}
          </p>
        )}

        <Section title="Гость">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Фамилия" error={errors.lastName}>
              <input
                name="last_name"
                value={values.lastName}
                onChange={(e) => set("lastName", e.target.value)}
                autoComplete="family-name"
                maxLength={50}
                aria-invalid={Boolean(errors.lastName)}
                className={inputClass(errors.lastName)}
              />
            </Field>
            <Field label="Имя" error={errors.firstName}>
              <input
                name="first_name"
                value={values.firstName}
                onChange={(e) => set("firstName", e.target.value)}
                autoComplete="given-name"
                maxLength={50}
                aria-invalid={Boolean(errors.firstName)}
                className={inputClass(errors.firstName)}
              />
            </Field>
          </div>
        </Section>

        <Section title="Домик и даты">
          <Field label="Домик" error={errors.cabin}>
            <select
              name="cabin"
              value={values.cabin}
              onChange={(e) => set("cabin", e.target.value)}
              aria-invalid={Boolean(errors.cabin)}
              className={inputClass(errors.cabin)}
            >
              <option value="">Выберите домик</option>
              {cabins.map((cabin) => (
                <option key={cabin.id} value={cabin.name}>
                  {cabin.name}, до {cabin.capacity} гостей, {cabin.price_per_night.toLocaleString("ru-RU")} ₽ за ночь
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <Field label="Заезд" error={errors.checkIn}>
              <input
                type="date"
                name="check_in"
                min={today}
                value={values.checkIn}
                onChange={(e) => set("checkIn", e.target.value)}
                aria-invalid={Boolean(errors.checkIn)}
                className={inputClass(errors.checkIn)}
              />
            </Field>
            <Field label="Выезд" error={errors.checkOut}>
              <input
                type="date"
                name="check_out"
                min={values.checkIn || today}
                value={values.checkOut}
                onChange={(e) => set("checkOut", e.target.value)}
                aria-invalid={Boolean(errors.checkOut)}
                className={inputClass(errors.checkOut)}
              />
            </Field>
            <Field label="Число гостей" error={errors.guests}>
              <input
                type="number"
                name="guests_count"
                min={1}
                max={selected?.capacity ?? 20}
                value={values.guests}
                onChange={(e) => set("guests", e.target.value)}
                aria-invalid={Boolean(errors.guests)}
                className={inputClass(errors.guests)}
              />
            </Field>
          </div>
        </Section>

        <Section title="Дополнительные услуги">
          {services.length === 0 ? (
            <p className="text-lg text-stone/60">Услуг пока нет.</p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {services.map((service) => (
                <label key={service.id} className="cursor-pointer">
                  <input
                    type="checkbox"
                    name="services"
                    value={service.name}
                    checked={values.services.includes(service.name)}
                    onChange={() => toggleService(service.name)}
                    className="peer sr-only"
                  />
                  <span className="flex flex-wrap items-center gap-x-3 rounded-3xl border-2 border-stone/30 px-5 py-2 text-lg font-semibold transition-colors hover:border-stone peer-checked:border-stone peer-checked:bg-stone peer-checked:text-milk peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-stone">
                    {service.name}
                    <span className="font-medium opacity-70">+{service.price.toLocaleString("ru-RU")} ₽</span>
                  </span>
                </label>
              ))}
            </div>
          )}
        </Section>

        <button
          type="submit"
          disabled={pending}
          className="w-full sm:w-fit rounded-3xl border-2 border-stone bg-stone px-10 py-3 text-xl font-semibold text-milk transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(47,58,64,0.25)] disabled:opacity-60"
        >
          {pending ? "Бронирую..." : "Забронировать"}
        </button>
      </form>

      <aside className="flex min-w-0 flex-col gap-4 rounded-3xl bg-stone p-5 sm:p-7 xl:sticky xl:top-28 text-milk">
        <h2 className="text-3xl font-bold">Ваша бронь</h2>
        <div className="flex justify-between gap-4 border-b border-milk/30 pb-3 text-lg">
          <span>Домик</span>
          <span className="font-semibold">{selected ? selected.name : "не выбран"}</span>
        </div>
        <div className="flex justify-between gap-4 border-b border-milk/30 pb-3 text-lg">
          <span>Даты</span>
          <span className="font-semibold">
            {nights ? `${shortDate(values.checkIn)} – ${shortDate(values.checkOut)}` : "не выбраны"}
          </span>
        </div>
        <div className="flex justify-between gap-4 border-b border-milk/30 pb-3 text-lg">
          <span>Срок</span>
          <span className="font-semibold">{nights ? `${nights} ${nightWord(nights)}` : "-"}</span>
        </div>
        <div className="flex justify-between gap-4 border-b border-milk/30 pb-3 text-lg">
          <span>Услуги</span>
          <span className="text-right font-semibold">
            {values.services.length ? values.services.join(", ") : "не выбраны"}
          </span>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-4 pt-2">
          <span className="text-lg">Итого</span>
          <span className="text-3xl sm:text-4xl font-bold">{total ? `${total.toLocaleString("ru-RU")} ₽` : "-"}</span>
        </div>
        <p className="text-sm text-milk/70">Предварительный расчёт. Итоговую сумму подтвердит сервер.</p>
      </aside>
    </div>
  );
}
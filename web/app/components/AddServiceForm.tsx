"use client";

import { useActionState } from "react";
import { addServiceAction } from "@/app/bookings/actions";
import type { ActionState, Service } from "@/types";

type Props = {
  bookingId: number;
  services: Service[];
};

const initial: ActionState = { message: null, error: false };

export default function AddServiceForm({ bookingId, services }: Props) {
  const [state, formAction, pending] = useActionState(addServiceAction, initial);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-5 rounded-3xl border-2 border-stone/20 bg-white/25 p-4 sm:p-6 text-stone"
    >
      <h2 className="border-b border-stone/20 pb-3 text-sm font-semibold uppercase tracking-widest text-stone/50">
        Добавить услугу
      </h2>
      <input type="hidden" name="booking_id" value={bookingId} />

      {state.message && (
        <p
          role={state.error ? "alert" : "status"}
          className={`rounded-2xl border-2 p-4 text-lg font-semibold ${
            state.error ? "border-[#a3492f]" : "border-moss bg-moss/10"
          }`}
        >
          {state.message}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_140px]">
        <label className="flex min-w-0 flex-col gap-2">
          <span className="text-lg font-semibold">Услуга</span>
          <select
            name="service"
            required
            className="w-full min-w-0 rounded-2xl border-2 border-stone/30 bg-white/40 px-4 py-3 text-lg font-medium outline-none transition-colors focus:border-stone"
          >
            {services.map((service) => (
              <option key={service.id} value={service.name}>
                {service.name}, {service.price.toLocaleString("ru-RU")} ₽
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-2">
          <span className="text-lg font-semibold">Количество</span>
          <input
            type="number"
            name="quantity"
            min={1}
            max={20}
            defaultValue={1}
            required
            className="w-full min-w-0 rounded-2xl border-2 border-stone/30 bg-white/40 px-4 py-3 text-lg font-medium outline-none transition-colors focus:border-stone"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-fit rounded-3xl border-2 border-stone bg-stone px-8 py-2.5 text-lg font-semibold text-milk transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(47,58,64,0.25)] disabled:opacity-60"
      >
        {pending ? "Подождите..." : "Добавить"}
      </button>
    </form>
  );
}
"use client";

import { useActionState } from "react";
import { addServiceAction } from "@/app/bookings/actions";
import type { ActionState } from "@/types";

type Service = {
    id: number;
    name: string;
    price: number;
};

type Props = {
    bookingId: number;
    services: Service[];
};

const initial: ActionState = { message: null, error: false };

export default function AddServiceForm({ bookingId, services }: Props) {
    const [state, formAction, pending] = useActionState(
        addServiceAction,
        initial,
    );

    return (
        <form action={formAction}>
            <input type="hidden" name="booking_id" value={bookingId} />
            <label>
                Услуга
                <select name="service" required>
                    {services.map((service) => (
                        <option key={service.id} value={service.name}>
                            {service.name}, {service.price} рублей
                        </option>
                    ))}
                </select>
            </label>
            <label>
                Количество
                <input type="number" name="quantity" min={1} max={20} defaultValue={1} required />
            </label>
            <button type="submit" disabled={pending}>
                {pending ? "Подождите..." : "Добавить"}
            </button>
            {state.message && (
                <p role={state.error ? "alert" : "status"}>{state.message}</p>
            )}
        </form>
    );
}
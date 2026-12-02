"use client";

import { useActionState } from "react";
import { createBookingAction } from "@/app/bookings/actions";
import type { ActionState, Cabin } from "@/types";

const initial: ActionState = { message: null, error: false };

export default function NewBookingForm({ cabins }: { cabins: Cabin[] }) {
    const [state, formAction, pending] = useActionState(
        createBookingAction,
        initial,
    );

    return (
        <>
            {state.message && (
                <p role={state.error ? "alert" : "status"}>{state.message}</p>
            )}
            <form action={formAction}>
                <label>
                    Домик
                    <select name="cabin" required>
                        {cabins.map((cabin) => (
                            <option key={cabin.id} value={cabin.name}>
                                {cabin.name}, до {cabin.capacity} гостей, {cabin.price_per_night} ₽
                                за ночь
                            </option>
                        ))}
                    </select>
                </label>
                <label>
                    Имя гостя
                    <input type="text" name="guest_name" required />
                </label>
                <label>
                    Количество гостей
                    <input
                        type="number"
                        name="guests_count"
                        min={1}
                        max={20}
                        defaultValue={1}
                        required
                    />
                </label>
                <label>
                    Заезд
                    <input type="date" name="check_in" required />
                </label>
                <label>
                    Выезд
                    <input type="date" name="check_out" required />
                </label>
                <button type="submit" disabled={pending}>
                    {pending ? "Подождите..." : "Забронировать"}
                </button>
            </form>
        </>
    );
}
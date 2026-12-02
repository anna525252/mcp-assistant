"use client";

import { useActionState, useState } from "react";
import type { ActionState } from "@/types";

type Props = {
    action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
    bookingId: number;
    label: string;
    confirmText?: string;
}

const initial: ActionState = { message: null, error: false };

export default function ActionForm({
    action,
    bookingId,
    label,
    confirmText,
}: Props) {
    const [state, formAction, pending] = useActionState(action, initial);
    const [asking, setAsking] = useState(false);

    return (
        <form action={formAction}>
            <input type="hidden" name="booking_id" value={bookingId} />
            {confirmText && asking ? (
                <>
                    <p>{confirmText}</p>
                    <button type="submit" disabled={pending}>
                        Подтверждаю
                    </button>
                    <button type="button" onClick={() => setAsking(false)}>
                        Нет
                    </button>
                </>
            ) : confirmText ? (
                <button type="button" onClick={() => setAsking(true)}>
                    {label}
                </button>
            ) : (
                <button type="submit" disabled={pending}>
                    {pending ? "Подождите..." : label}
                </button>
            )}
            {state.message && (
                <p role={state.error ? "alert" : "status"}>{state.message}</p>
            )}
        </form>
    );
}
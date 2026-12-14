"use client";

import { useActionState, useState } from "react";
import type { ActionState } from "@/types";

type Props = {
    action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
    bookingId: number;
    label: string;
    confirmText?: string;
};

const initial: ActionState = { message: null, error: false };

const primaryButton =
    "rounded-3xl border-2 border-stone bg-stone px-6 py-2 text-lg font-semibold text-milk transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(47,58,64,0.25)] disabled:pointer-events-none disabled:opacity-50";

const dangerOutlineButton =
    "rounded-3xl border-2 border-clay px-6 py-2 text-lg font-semibold text-clay transition-all duration-300 hover:-translate-y-0.5 hover:bg-clay hover:text-white hover:shadow-[0_12px_30px_rgba(163,73,47,0.3)]";

const dangerButton =
    "rounded-3xl border-2 border-clay bg-clay px-6 py-2 text-lg font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(163,73,47,0.3)] disabled:pointer-events-none disabled:opacity-50";

const neutralButton =
    "rounded-3xl border-2 border-stone/30 px-6 py-2 text-lg font-semibold transition-colors hover:border-stone disabled:pointer-events-none disabled:opacity-50";

export default function ActionForm({
    action,
    bookingId,
    label,
    confirmText,
}: Props) {
    const [state, formAction, pending] = useActionState(action, initial);
    const [asking, setAsking] = useState(false);

    return (
        <form
            action={formAction}
            className={confirmText && asking ? "flex w-full flex-col gap-4" : "flex flex-col gap-3"}
        >
            <input type="hidden" name="booking_id" value={bookingId} />

            {confirmText && asking ? (
                <>
                    <p className="text-lg sm:text-xl font-semibold leading-snug break-words">{confirmText}</p>
                    <div className="flex flex-wrap items-center gap-4">
                        <button type="submit" disabled={pending} className={dangerButton}>
                            {pending ? "Подождите..." : "Подтверждаю"}
                        </button>
                        <button
                            type="button"
                            disabled={pending}
                            onClick={() => setAsking(false)}
                            className={neutralButton}
                        >
                            Нет
                        </button>
                    </div>
                </>
            ) : confirmText ? (
                <button type="button" onClick={() => setAsking(true)} className={dangerOutlineButton}>
                    {label}
                </button>
            ) : (
                <button type="submit" disabled={pending} className={primaryButton}>
                    {pending ? "Подождите..." : label}
                </button>
            )}

            {state.message && (
                <p
                    role={state.error ? "alert" : "status"}
                    className={`text-base font-semibold ${state.error ? "text-clay" : "text-moss"}`}
                >
                    {state.message}
                </p>
            )}
        </form>
    );
}
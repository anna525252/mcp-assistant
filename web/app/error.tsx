"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
    return (
        <section className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-24 sm:px-8 xl:px-20 xl:pb-20 xl:pt-28 text-stone">
            <h1 className="text-3xl sm:text-5xl xl:text-[64px] font-bold leading-[1.1] break-words">Не удалось загрузить данные</h1>
            <p role="alert" className="mt-6 max-w-xl rounded-2xl border-2 border-clay p-5 text-xl font-semibold">
                Сервер бронирования недоступен или не принял запрос. Проверьте, что он запущен, и повторите попытку.
            </p>
            <button
                type="button"
                onClick={reset}
                className="mt-8 w-full sm:w-auto rounded-3xl border-2 border-stone bg-stone px-8 py-3 text-xl font-semibold text-milk transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(47,58,64,0.25)]"
            >
                Повторить
            </button>
        </section>
    );
}
"use client";

import { useChat } from "@ai-sdk/react";
import {
    DefaultChatTransport,
    lastAssistantMessageIsCompleteWithApprovalResponses,
} from "ai";
import { useState } from "react";
import { planStayPrompt } from "./actions";
import Image from "next/image";

const primaryButton =
    "rounded-3xl border-2 border-stone bg-stone px-7 py-3 text-xl font-semibold text-milk transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(47,58,64,0.25)] disabled:pointer-events-none disabled:opacity-50";

const dangerButton =
    "rounded-3xl border-2 border-clay bg-clay px-6 py-2 text-lg font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(163,73,47,0.3)]";

const neutralButton =
    "rounded-3xl border-2 border-stone/30 px-6 py-2 text-lg font-semibold transition-colors hover:border-stone";

const inputClass =
    "w-full rounded-2xl border-2 border-stone/20 bg-white/25 px-4 py-2 text-base font-semibold outline-none transition-colors placeholder:font-normal placeholder:text-stone/40 focus:border-stone";

const labelClass = "block text-[10px] font-bold uppercase tracking-[0.15em] text-stone/45";

function readToolOutput(output: unknown): { text: string; isError: boolean } {
    const result = output as {
        content?: { type: string; text?: string }[];
        isError?: boolean;
    } | null;
    const text = result?.content?.find((part) => part.type === "text")?.text ?? "";
    return { text, isError: Boolean(result?.isError) };
}

function approvalQuestion(toolName: string, input: unknown): string {
    const data = input as { booking_id?: number } | null;
    if (toolName === "cancel_booking" && data?.booking_id) {
        return `Отменить бронь №${data.booking_id}?`;
    }
    if (toolName === "check_out_guest" && data?.booking_id) {
        return `Выселить гостя по брони №${data.booking_id}?`;
    }
    return `Выполнить действие «${toolName}»?`;
}

export default function ChatPage() {
    const [text, setText] = useState("");
    const [guests, setGuests] = useState("2");
    const [checkIn, setCheckIn] = useState("");
    const [checkOut, setCheckOut] = useState("");
    const [promptError, setPromptError] = useState<string | null>(null);
    const { messages, sendMessage, addToolApprovalResponse, status, error } =
        useChat({
            transport: new DefaultChatTransport({ api: "/api/chat" }),
            sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
        });

    const busy = status === "submitted" || status === "streaming";

    function submit(event: React.FormEvent) {
        event.preventDefault();
        const value = text.trim();
        if (!value || busy) {
            return;
        }
        sendMessage({ text: value });
        setText("");
    }

    async function submitPlanStay(event: React.FormEvent) {
        event.preventDefault();
        if (busy) {
            return;
        }
        setPromptError(null);
        const result = await planStayPrompt(guests, checkIn, checkOut);
        if (result.error || !result.text) {
            setPromptError(result.error ?? "Не удалось получить текст запроса.");
            return;
        }
        sendMessage({ text: result.text });
    }

    return (
        <section className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-24 sm:px-8 xl:px-20 xl:pb-20 xl:pt-28 text-stone">
            <style>{`@keyframes rise { from { opacity: 0; transform: translateY(24px); } }`}</style>

            <div className="flex items-end justify-between gap-8">
                <h1 className="text-4xl sm:text-5xl xl:text-[64px] font-bold leading-[1.1]">Ассистент</h1>
            </div>

            <div className="mt-8 flex flex-wrap gap-3 items-center justify-between md:mt-12 border-b border-stone/20 pb-4">
                <p className="text-sm font-semibold uppercase tracking-widest text-stone/50">
                    Чат с ассистентом
                </p>
                <div className="flex gap-3 text-sm font-semibold uppercase tracking-widest text-stone/50">
                    <p>Сообщений:</p>
                    <span className="text-stone">{messages.length}</span>
                </div>
            </div>

            <div className="mt-7 grid grid-cols-1 xl:grid-cols-12 items-start gap-5">
                <div className=" min-w-0 xl:col-span-4 animate-[rise_0.6s_ease-out_backwards]">
                    <form
                        onSubmit={submitPlanStay}
                        className="flex flex-col gap-5 rounded-3xl border-2 border-stone/15 bg-white/25 p-6"
                    >
                        <div>
                            <p className={labelClass}>Подобрать поездку</p>
                            <p className="mt-2 text-lg font-semibold text-stone/70">
                                Укажите даты и число гостей, ассистент подберёт домики.
                            </p>
                        </div>

                        <label className="flex min-w-0 flex-col gap-2">
                            <span className={labelClass}>Гостей</span>
                            <input
                                type="number"
                                min={1}
                                max={20}
                                value={guests}
                                onChange={(event) => setGuests(event.target.value)}
                                required
                                className={inputClass}
                            />
                        </label>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className="flex min-w-0 flex-col gap-2">
                                <span className={labelClass}>Заезд</span>
                                <input
                                    type="date"
                                    value={checkIn}
                                    onChange={(event) => setCheckIn(event.target.value)}
                                    required
                                    className={inputClass}
                                />
                            </label>
                            <label className="flex min-w-0 flex-col gap-2">
                                <span className={labelClass}>Выезд</span>
                                <input
                                    type="date"
                                    value={checkOut}
                                    onChange={(event) => setCheckOut(event.target.value)}
                                    required
                                    className={inputClass}
                                />
                            </label>
                        </div>

                        <button type="submit" disabled={busy} className={primaryButton}>
                            Подобрать
                        </button>

                        {promptError && (
                            <p role="alert" className="text-base font-semibold text-clay">
                                {promptError}
                            </p>
                        )}
                    </form>
                </div>

                <div
                    className="min-w-0 xl:col-span-8 flex animate-[rise_0.6s_ease-out_backwards] flex-col gap-5"
                    style={{ animationDelay: "60ms" }}
                >
                    {messages.length === 0 && (
                        <div className="rounded-3xl border-2 border-stone/20 px-8 py-16 text-center">
                            <p className="text-2xl font-bold">Сообщений пока нет</p>
                            <p className="mt-3 text-stone/60">
                                Напишите вопрос ниже или воспользуйтесь подбором поездки.
                            </p>
                        </div>
                    )}

                    {messages.map((message) => {
                        const isUser = message.role === "user";
                        return (
                            <div
                                key={message.id}
                                className={`flex flex-col gap-3 ${isUser ? "items-end" : "items-start"}`}
                            >
                                <p className="px-2 text-[10px] font-bold uppercase tracking-[0.15em] text-stone/45">
                                    {isUser ? "Вы" : "Ассистент"}
                                </p>

                                {message.parts.map((part, index) => {
                                    if (part.type === "text") {
                                        return (
                                            <p
                                                key={index}
                                                className={`max-w-[95%] sm:max-w-[85%] whitespace-pre-line break-words rounded-3xl px-4 py-3 text-base sm:px-6 sm:py-4 sm:text-lg font-semibold leading-snug ${isUser
                                                    ? "bg-stone text-milk"
                                                    : "border-2 border-stone/15 bg-white/25"
                                                    }`}
                                            >
                                                {part.text}
                                            </p>
                                        );
                                    }
                                    if (part.type !== "dynamic-tool") {
                                        return null;
                                    }
                                    const input = JSON.stringify(part.input);

                                    if (part.state === "approval-requested") {
                                        return (
                                            <div
                                                key={index}
                                                className="flex w-full max-w-[95%] sm:max-w-[85%] flex-col gap-4 rounded-3xl border-2 border-clay/60 bg-clay/10 p-6"
                                            >
                                                <p className="text-xl font-semibold leading-snug">
                                                    {approvalQuestion(part.toolName, part.input)}
                                                </p>
                                                <p className="break-all font-mono text-sm text-stone/70">
                                                    {part.toolName} {input}</p>
                                                <div className="flex flex-wrap items-center gap-4">
                                                    <button
                                                        type="button"
                                                        className={dangerButton}
                                                        onClick={() =>
                                                            addToolApprovalResponse({
                                                                id: part.approval.id,
                                                                approved: true,
                                                            })
                                                        }
                                                    >
                                                        Да, подтверждаю
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={neutralButton}
                                                        onClick={() =>
                                                            addToolApprovalResponse({
                                                                id: part.approval.id,
                                                                approved: false,
                                                            })
                                                        }
                                                    >
                                                        Нет
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    }
                                    if (part.state === "output-denied") {
                                        return (
                                            <p
                                                key={index}
                                                className="max-w-[95%] sm:max-w-[85%] rounded-2xl border-2 border-stone/15 px-5 py-3 text-base font-semibold text-stone/70"
                                            >
                                                Вы отклонили действие «{part.toolName}».
                                            </p>
                                        );
                                    }
                                    if (part.state === "output-error") {
                                        return (
                                            <p
                                                key={index}
                                                role="alert"
                                                className="max-w-[95%] sm:max-w-[85%] rounded-2xl border-2 border-clay p-5 text-base font-semibold"
                                            >
                                                Ошибка инструмента «{part.toolName}»: {part.errorText}
                                            </p>
                                        );
                                    }
                                    if (part.state === "output-available") {
                                        const result = readToolOutput(part.output);
                                        if (result.isError) {
                                            return (
                                                <p key={index} role="alert" className="max-w-[95%] break-words rounded-2xl border-2 border-clay p-5 text-base font-semibold">
                                                    Отказ инструмента «{part.toolName}» ({input}): {result.text}
                                                </p>
                                            );
                                        }
                                        return (
                                            <details
                                                key={index}
                                                className="group w-full max-w-[95%] sm:max-w-[85%] rounded-2xl border-2 border-stone/15 bg-white/25 px-5 py-3"
                                            >
                                                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-base font-semibold [&::-webkit-details-marker]:hidden">
                                                    Вызван инструмент «{part.toolName}»
                                                    <Image src="/chevron.svg" alt="" width={12} height={12} className="shrink-0 transition-transform duration-300 group-open:rotate-180" />
                                                </summary>
                                                <div className="mt-4 flex flex-col gap-3 text-sm">
                                                    <div>
                                                        <p className={labelClass}>Параметры</p>
                                                        <p className="mt-1 break-all rounded-xl bg-stone/[0.05] p-3 font-mono text-stone/80">
                                                            {input}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className={labelClass}>Ответ</p>
                                                        <p className="mt-1 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-stone/[0.05] p-3 font-mono text-stone/80">
                                                            {result.text}
                                                        </p>
                                                    </div>
                                                </div>
                                            </details>
                                        );
                                    }
                                    return (
                                        <p
                                            key={index}
                                            className="max-w-[85%] animate-pulse rounded-2xl border-2 border-stone/15 px-5 py-3 text-base font-semibold text-stone/60"
                                        >
                                            Выполняется «{part.toolName}»...
                                        </p>
                                    );
                                })}
                            </div>
                        );
                    })}

                    {status === "submitted" && (
                        <p className="animate-pulse px-2 text-base font-semibold text-stone/60">
                            Ассистент думает...
                        </p>
                    )}

                    {error && (
                        <p role="alert" className="max-w-xl rounded-2xl border-2 border-clay p-5 text-xl font-semibold">
                            {error.message}
                        </p>
                    )}

                    <form
                        onSubmit={submit}
                        className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center rounded-3xl border-2 border-stone/15 bg-white/25 p-3 sm:pl-6"
                    >
                        <input
                            type="text"
                            disabled={busy}
                            value={text}
                            onChange={(event) => setText(event.target.value)}
                            placeholder="Например: какие домики свободны на 20–23 декабря для 3 гостей?"
                            className="w-full min-w-0 bg-transparent py-2 text-base sm:text-lg font-semibold outline-none placeholder:font-normal placeholder:text-stone/40"
                        />
                        <button type="submit" disabled={busy} className={`shrink-0 ${primaryButton}`}>
                            Отправить
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
}
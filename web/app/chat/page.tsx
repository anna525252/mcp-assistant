"use client";

import { useChat } from "@ai-sdk/react";
import {
    DefaultChatTransport,
    lastAssistantMessageIsCompleteWithApprovalResponses,
} from "ai";
import { useState } from "react";
import { planStayPrompt } from "./actions";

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
        <>
            <section className="pt-20">
                <h1>Ассистент</h1>
                <form onSubmit={submitPlanStay}>
                    <p>Подобрать поездку</p>
                    <label>
                        Гостей
                        <input type="number" min={1} max={20} value={guests} onChange={(event) => setGuests(event.target.value)} required />
                    </label>
                    <label>
                        Заезд
                        <input type="date" value={checkIn} onChange={(event) => setCheckIn(event.target.value)} required />
                    </label>
                    <label>
                        Выезд
                        <input type="date" value={checkOut} onChange={(event) => setCheckOut(event.target.value)} required />
                    </label>
                    <button type="submit" disabled={busy}>Подобрать</button>
                </form>
                {promptError && <p role="alert">{promptError}</p>}
                <div>
                    {messages.map((message) => (
                        <div key={message.id}>
                            <p>{message.role === "user" ? "Вы" : "Ассистент"}</p>
                            {message.parts.map((part, index) => {
                                if (part.type === "text") {
                                    return <p className="whitespace-pre-line" key={index}>{part.text}</p>;
                                }
                                if (part.type !== "dynamic-tool") {
                                    return null;
                                }
                                const input = JSON.stringify(part.input);

                                if (part.state === "approval-requested") {
                                    return (
                                        <div key={index}>
                                            <p>{approvalQuestion(part.toolName, part.input)}</p>
                                            <button
                                                type="button"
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
                                    );
                                }
                                if (part.state === "output-denied") {
                                    return (
                                        <p key={index}>Вы отклонили действие «{part.toolName}».</p>
                                    );
                                }
                                if (part.state === "output-error") {
                                    return (
                                        <p key={index} role="alert">
                                            Ошибка инструмента «{part.toolName}»: {part.errorText}
                                        </p>
                                    );
                                }
                                if (part.state === "output-available") {
                                    const result = readToolOutput(part.output);
                                    if (result.isError) {
                                        return null;
                                    }
                                    return (
                                        <details key={index}>
                                            <summary>Вызван инструмент «{part.toolName}»</summary>
                                            <p>Параметры: {input}</p>
                                            <p>Ответ: {result.text}</p>
                                        </details>
                                    );
                                }
                                return <p key={index}>Выполняется «{part.toolName}»...</p>;
                            })}
                        </div>
                    ))}
                </div>
                {status === "submitted" && <p>Ассистент думает...</p>}
                {error && <p role="alert">{error.message}</p>}
                <form onSubmit={submit}>
                    <input
                        type="text"
                        value={text}
                        onChange={(event) => setText(event.target.value)}
                        placeholder="Например: какие домики свободны на 20–23 декабря для 3 гостей?"
                    />
                    <button type="submit" disabled={busy}>
                        Отправить
                    </button>
                </form>
            </section>
        </>
    );
}
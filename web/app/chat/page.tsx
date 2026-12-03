"use client";

import { useChat } from "@ai-sdk/react";
import {
    DefaultChatTransport,
    lastAssistantMessageIsCompleteWithApprovalResponses,
} from "ai";
import { useState } from "react";

function readToolOutput(output: unknown): { text: string; isError: boolean } {
    const result = output as {
        content?: { type: string; text?: string }[];
        isError?: boolean;
    } | null;
    const text = result?.content?.find((part) => part.type === "text")?.text ?? "";
    return { text, isError: Boolean(result?.isError) };
}

export default function ChatPage() {
    const [text, setText] = useState("");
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

    return (
        <>
            <h1>Ассистент</h1>
            <div>
                {messages.map((message) => (
                    <div key={message.id}>
                        <p>{message.role === "user" ? "Вы" : "Ассистент"}</p>
                        {message.parts.map((part, index) => {
                            if (part.type === "text") {
                                return <p key={index}>{part.text}</p>;
                            }
                            if (part.type !== "dynamic-tool") {
                                return null;
                            }
                            const input = JSON.stringify(part.input);

                            if (part.state === "approval-requested") {
                                return (
                                    <div key={index}>
                                        <p>
                                            Ассистент хочет выполнить «{part.toolName}» с параметрами{" "}
                                            {input}. Разрешить?
                                        </p>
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
                                    return (
                                        <p key={index} role="alert">
                                            Инструмент «{part.toolName}» вернул ошибку: {result.text}
                                        </p>
                                    );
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
        </>
    );
}
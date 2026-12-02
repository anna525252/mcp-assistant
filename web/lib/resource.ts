import "server-only";
import { openMcp } from "@/lib/mcp";

export async function readJson<T>(uri: string): Promise<T> {
    const mcp = await openMcp();
    try {
        const result = await mcp.readResource({ uri });
        const first = result.contents[0];
        if (typeof first?.text !== "string") {
            throw new Error("Сервер вернул пустой ответ.");
        }
        return JSON.parse(first.text) as T;
    } finally {
        await mcp.close();
    }
}
"use server";

import { describeError } from "@/lib/error";
import { openMcp } from "@/lib/mcp";

type PropmtResult = {
  text: string | null;
  error: string | null;
};

export async function planStayPrompt(
  guests: string,
  checkIn: string,
  checkOut: string,
): Promise<PropmtResult> {
  let mcp: Awaited<ReturnType<typeof openMcp>> | null = null;
  try {
    mcp = await openMcp();
    const result = await mcp.experimental_getPrompt({
      name: "plan_stay",
      arguments: { guests, check_in: checkIn, check_out: checkOut },
    });
    const content = result.messages[0]?.content as
      | { type: string; text?: string }
      | undefined;
    if (content?.type !== "text" || !content.text) {
      return { text: null, error: "Сервер не вернул текст запроса." };
    }
    return { text: content.text, error: null };
  } catch (error) {
    return { text: null, error: describeError(error) };
  } finally {
    await mcp?.close();
  }
}
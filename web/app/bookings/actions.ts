"use server";

import { revalidatePath } from "next/cache";
import { describeError } from "@/lib/error";
import { openMcp } from "@/lib/mcp";
import type { ActionState } from "@/types";

function textOf(result: unknown): string {
  if (!result || typeof result !== "object") return "";

  const data = result as { content?: unknown };

  if (!Array.isArray(data.content)) return "";

  const textPart = data.content.find(
    (part): part is { type: string; text: string } =>
      typeof part === "object" &&
      part !== null &&
      "type" in part &&
      part.type === "text" &&
      "text" in part &&
      typeof part.text === "string",
  );

  return textPart?.text ?? "";
}

async function runTool(
  name: string,
  args: Record<string, unknown>,
): Promise<ActionState> {
  let mcp: Awaited<ReturnType<typeof openMcp>> | null = null;
  try {
    mcp = await openMcp();
    const result = await mcp.callTool({ name, arguments: args });
    const text = textOf(result);
    if (result.isError) {
      return {
        message: text || "Сервер не смог выполнить действие.",
        error: true,
      };
    }
    revalidatePath("/bookings", "layout");
    return { message: text, error: false };
  } catch (error) {
    return { message: describeError(error), error: true };
  } finally {
    await mcp?.close();
  }
}

function bookingId(formData: FormData): number {
  return Number(formData.get("booking_id"));
}

export async function checkInAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runTool("check_in_guest", { booking_id: bookingId(formData) });
}

export async function checkOutAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runTool("check_out_guest", { booking_id: bookingId(formData) });
}

export async function cancelAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runTool("cancel_booking", { booking_id: bookingId(formData) });
}

export async function addServiceAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runTool("add_service", {
    booking_id: bookingId(formData),
    service: String(formData.get("service") ?? ""),
    quantity: Number(formData.get("quantity") ?? 1),
  });
}

export async function createBookingAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const services = formData.getAll("services").map(String);
  let mcp: Awaited<ReturnType<typeof openMcp>> | null = null;
  try {
    mcp = await openMcp();
    const created = await mcp.callTool({
      name: "create_booking",
      arguments: {
        cabin: String(formData.get("cabin") ?? ""),
        guest_name: String(formData.get("guest_name") ?? ""),
        guests_count: Number(formData.get("guests_count") ?? 1),
        check_in: String(formData.get("check_in") ?? ""),
        check_out: String(formData.get("check_out") ?? ""),
      },
    });
    const createdText = textOf(created);
    if (created.isError) {
      return {
        message: createdText || "Сервер не смог создать бронь.",
        error: true,
      };
    }

    revalidatePath("/bookings", "layout");
    if (services.length === 0) {
      return { message: createdText, error: false };
    }

    const id = /№(\d+)/.exec(createdText)?.[1];
    if (!id) {
      return {
        message: createdText,
        error: true,
      };
    }

    const failed: string[] = [];
    for (const service of services) {
      const added = await mcp.callTool({
        name: "add_service",
        arguments: { booking_id: Number(id), service, quantity: 1 },
      });
      if (added.isError) {
        failed.push(`${service}: ${textOf(added)}`);
      }
    }
    revalidatePath("/bookings", "layout");
    if (failed.length > 0) {
      return {
        message: `${createdText} Бронь создана, но не все услуги добавлены. ${failed.join(" ")}`,
        error: true,
      };
    }
    return {
      message: `${createdText} Услуги: ${services.join(", ")}.`,
      error: false,
    };
  } catch (error) {
    return { message: describeError(error), error: true };
  } finally {
    await mcp?.close();
  }
}

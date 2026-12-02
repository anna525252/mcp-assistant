"use server";

import { revalidatePath } from "next/cache";
import { describeError } from "@/lib/error";
import { openMcp } from "@/lib/mcp";
import type { ActionState } from "@/types";

async function runTool(
  name: string,
  args: Record<string, unknown>,
): Promise<ActionState> {
  let mcp: Awaited<ReturnType<typeof openMcp>> | null = null;
  try {
    mcp = await openMcp();
    const result = await mcp.callTool({ name, arguments: args });
    const content = result.content as
      | { type: string; text?: string }[]
      | undefined;
    const text = content?.find((part) => part.type === "text")?.text ?? "";
    if (result.isError) {
      return {
        message: text || "Сервер не смог выполнить действие.",
        error: true,
      };
    }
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
    bookingId: bookingId(formData),
    service: String(formData.get("service") ?? ""),
    quantity: Number(formData.get("quantity") ?? 1),
  });
}

export async function createBookingAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runTool("create_booking", {
    cabin: String(formData.get("cabin") ?? ""),
    guest_name: String(formData.get("guest_name") ?? ""),
    guests_count: Number(formData.get("guests_count") ?? 1),
    check_in: String(formData.get("check_in") ?? ""),
    check_out: String(formData.get("check_out") ?? ""),
  });
}
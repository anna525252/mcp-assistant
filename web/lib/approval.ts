export const NEEDS_APPROVAL: string[] = ["cancel_booking", "check_out_guest"];

export const TOOL_APPROVAL: Record<string, "user-approval"> =
  Object.fromEntries(
    NEEDS_APPROVAL.map((name) => [name, "user-approval" as const]),
  );

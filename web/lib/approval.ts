export const NEEDS_APPROVAl: string[] = ["cancel_booking"];

export const TOOL_APPROVAL: Record<string, "user-approval"> =
  Object.fromEntries(
    NEEDS_APPROVAl.map((name) => [name, "user-approval" as const]),
  );

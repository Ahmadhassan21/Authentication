import { ApiError } from "@/lib/api";

export function getErrorMessage(error: unknown, fallback = "Something went wrong") {
  if (error instanceof ApiError) {
    if (error.errors?.length) {
      return error.errors.map((item) => item.message).join(". ");
    }
    return error.message || fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

export function getFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError) || !error.errors?.length) return {};

  return error.errors.reduce<Record<string, string>>((acc, item) => {
    const key = item.field?.split(".").pop() || item.field;
    if (key && !acc[key]) acc[key] = item.message;
    return acc;
  }, {});
}

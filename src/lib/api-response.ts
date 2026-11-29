
import { NextResponse } from "next/server";
import type { ApiResponse } from "@/types/api";

export function successResponse<T>(
  data: T,
  message = "Request successful",
  status = 200
) {
  const response: ApiResponse<T> = {
    success: true,
    message,
    data,
  };

  return NextResponse.json(response, { status });
}

export function errorResponse(
  message: string,
  status = 400,
  error?: string
) {
  const response: ApiResponse<never> = {
    success: false,
    message,
    ...(error ? { error } : {}),
  };

  return NextResponse.json(response, { status });
}

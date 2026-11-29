import axios from "axios";
import { ApiErrorResponse } from "@/types";

export function formatPrice(priceInCents: number): string {
  const value = (priceInCents / 100).toFixed(2);
  const [integerPart, decimalPart] = value.split(".");
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `R$ ${formattedInteger},${decimalPart}`;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return (
      error.response?.data?.error ||
      error.response?.data?.errors?.[0]?.message ||
      error.response?.data?.message ||
      fallback
    );
  }

  return fallback;
}

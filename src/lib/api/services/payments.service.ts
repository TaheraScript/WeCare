import { apiClient } from "../client";
import type {
  Payment,
  PaymentCheckoutInput,
  PaymentCheckoutResponse,
  PaymentCheckoutResult,
  PaymentReceipt,
  PaymentReceiptResponse,
  PaymentResponse,
  PaymentsResponse,
} from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export interface PaymentReceiptResult {
  receipt: PaymentReceipt;
  payment: Payment;
  message: string;
}

export const paymentsService = {
  listMine(options?: ApiServiceOptions): Promise<ApiResult<Payment[]>> {
    return mapApiResult(
      apiClient.get<PaymentsResponse>("/v1/payments/me", options),
      (response) => response.payments
    );
  },

  getById(
    paymentId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Payment>> {
    return mapApiResult(
      apiClient.get<PaymentResponse>(
        `/v1/payments/${encodeURIComponent(paymentId)}`,
        options
      ),
      (response) => response.payment
    );
  },

  getByAppointment(
    appointmentId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Payment>> {
    return mapApiResult(
      apiClient.get<PaymentResponse>(
        `/v1/payments/appointment/${encodeURIComponent(appointmentId)}`,
        options
      ),
      (response) => response.payment
    );
  },

  createCheckout(
    input: PaymentCheckoutInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<PaymentCheckoutResult>> {
    return mapApiResult(
      apiClient.post<PaymentCheckoutResponse>(
        "/v1/payments/create-checkout-session",
        input,
        options
      ),
      (response) => ({
        checkoutUrl: response.checkoutUrl ?? response.url ?? "",
        sessionId: response.sessionId ?? null,
        bookingReference: response.bookingReference ?? null,
        payment: response.payment,
        message:
          response.message ?? "Checkout session created successfully",
      })
    );
  },

  getReceipt(
    paymentId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<PaymentReceiptResult>> {
    return mapApiResult(
      apiClient.get<PaymentReceiptResponse>(
        `/v1/payments/${encodeURIComponent(paymentId)}/receipt`,
        options
      ),
      (response) => ({
        receipt: response.receipt,
        payment: response.payment,
        message: response.message,
      })
    );
  },
};

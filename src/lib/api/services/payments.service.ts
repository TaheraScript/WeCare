import { apiClient } from "../client";
import type {
  Payment,
  PaymentReceipt,
  PaymentReceiptResponse,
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

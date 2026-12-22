import { apiClient } from "../client";
import type {
  SupportTicket,
  SupportTicketCreateInput,
  SupportTicketResponse,
} from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export interface SupportTicketSubmission {
  ticketId: string;
  ticket: SupportTicket;
  message: string;
}

export const supportService = {
  submit(
    input: SupportTicketCreateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<SupportTicketSubmission>> {
    return mapApiResult(
      apiClient.post<SupportTicketResponse>("/v1/support", input, {
        auth: false,
        ...options,
      }),
      (response) => ({
        ticketId: response.ticketId,
        ticket: response.ticket,
        message: response.message,
      })
    );
  },
};

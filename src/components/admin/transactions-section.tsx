"use client";

import { useEffect, useState } from "react";
import {
  CircleAlert,
  CreditCard,
  Loader2,
  ReceiptText,
  RotateCcw,
} from "lucide-react";

import {
  loadAdminTransactions,
  type AdminTransactionFilters,
} from "@/components/admin/admin-data";
import {
  formatPatientDate,
  formatPatientMoney,
} from "@/components/patient/patient-format";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApiAction } from "@/hooks/use-api-action";
import type {
  PaymentMethod,
  PaymentStatus,
} from "@/lib/api/models";

const paymentStatusLabels: Record<PaymentStatus, string> = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
  cancelled: "Cancelled",
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  paid: "border-brand-200 bg-brand-50 text-brand-800",
  pending: "border-clay-200 bg-clay-50 text-clay-800",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
  refunded: "border-border bg-secondary text-secondary-foreground",
  cancelled: "border-border bg-muted text-muted-foreground",
};

const paymentMethodLabels: Record<PaymentMethod, string> = {
  card: "Card",
  cash: "Cash",
  bank_transfer: "Bank transfer",
  mobile_wallet: "Mobile wallet",
  other: "Other",
};

function isPaymentStatus(value: string): value is PaymentStatus | "all" {
  return (
    value === "all" ||
    value === "pending" ||
    value === "paid" ||
    value === "failed" ||
    value === "refunded" ||
    value === "cancelled"
  );
}

function isPaymentMethod(value: string): value is PaymentMethod | "all" {
  return (
    value === "all" ||
    value === "card" ||
    value === "cash" ||
    value === "bank_transfer" ||
    value === "mobile_wallet" ||
    value === "other"
  );
}

function formatAuditDateTime(value: string | null | undefined): string {
  if (!value) {
    return "Not listed";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge variant="outline" className={paymentStatusStyles[status]}>
      {paymentStatusLabels[status]}
    </Badge>
  );
}

export function AdminTransactionsSection() {
  const {
    execute: loadTransactions,
    status,
    data: transactions,
    error,
  } = useApiAction(loadAdminTransactions);

  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "all">(
    "all"
  );
  const [methodFilter, setMethodFilter] = useState<PaymentMethod | "all">(
    "all"
  );

  const filters: AdminTransactionFilters = {
    status: statusFilter,
    method: methodFilter,
  };

  useEffect(() => {
    void loadTransactions({
      status: statusFilter,
      method: methodFilter,
    });
  }, [loadTransactions, statusFilter, methodFilter]);

  const records = transactions ?? [];
  const isInitialLoading =
    status === "idle" || (status === "loading" && !transactions);
  const isRefreshing = status === "loading" && Boolean(transactions);

  return (
    <section
      aria-labelledby="admin-transactions-heading"
      className="rounded-panel border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
            <ReceiptText className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="admin-transactions-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Transaction audit
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
              Payment activity with linked patient, specialist, and appointment
              context from WeCare-Server.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void loadTransactions(filters);
          }}
          disabled={status === "loading"}
        >
          {isRefreshing ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <RotateCcw className="size-4" aria-hidden="true" />
          )}
          {isRefreshing ? "Refreshing..." : "Refresh audit"}
        </Button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[11rem_11rem_auto] lg:items-end">
        <div className="grid gap-2">
          <Label htmlFor="admin-transaction-status-filter">Status</Label>
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              if (isPaymentStatus(value)) {
                setStatusFilter(value);
              }
            }}
          >
            <SelectTrigger
              id="admin-transaction-status-filter"
              className="w-full"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="admin-transaction-method-filter">Method</Label>
          <Select
            value={methodFilter}
            onValueChange={(value) => {
              if (isPaymentMethod(value)) {
                setMethodFilter(value);
              }
            }}
          >
            <SelectTrigger
              id="admin-transaction-method-filter"
              className="w-full"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All methods</SelectItem>
              <SelectItem value="card">Card</SelectItem>
              <SelectItem value="cash">Cash</SelectItem>
              <SelectItem value="bank_transfer">Bank transfer</SelectItem>
              <SelectItem value="mobile_wallet">Mobile wallet</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <p className="font-mono text-xs text-muted-foreground lg:pb-3">
          {status === "loading" && transactions
            ? "Updating..."
            : `${records.length} ${records.length === 1 ? "transaction" : "transactions"} shown`}
        </p>
      </div>

      {isInitialLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 grid gap-3"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-panel bg-muted"
            />
          ))}
          <span className="sr-only">Loading transaction audit...</span>
        </div>
      ) : error && records.length === 0 ? (
        <div className="mt-5 max-w-xl">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load transaction audit</AlertTitle>
            <AlertDescription>
              {error.message || "Please try again in a moment."}
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void loadTransactions(filters);
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : records.length === 0 ? (
        <p className="mt-5 rounded-panel border border-dashed border-border bg-background px-5 py-8 text-sm text-muted-foreground">
          No transactions match these filters.
        </p>
      ) : (
        <>
          {error ? (
            <div className="mt-5">
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Audit refresh failed</AlertTitle>
                <AlertDescription>
                  {error.message || "Showing the last loaded transactions."}
                </AlertDescription>
              </Alert>
            </div>
          ) : null}

          <div className="mt-5 overflow-x-auto rounded-panel border border-border">
            <table className="w-full min-w-[980px] border-collapse text-left text-sm">
              <thead className="border-b border-border bg-background text-xs font-medium tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Transaction
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Patient
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Specialist
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Appointment
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Amount
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Method
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Activity
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {records.map((transaction) => (
                  <tr key={transaction.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-medium break-all">
                        {transaction.transactionId || transaction.id}
                      </p>
                      {transaction.transactionId ? (
                        <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                          Payment {transaction.id}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {transaction.patient?.name?.trim() || "Unknown patient"}
                      </p>
                      {transaction.patient?.email ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {transaction.patient.email}
                        </p>
                      ) : (
                        <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                          {transaction.patientId || "No patient id"}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {transaction.doctor?.specialization?.trim() ||
                          "Not listed"}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {transaction.doctor?.location?.trim() || "Location not listed"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {transaction.appointmentId ? (
                        <p className="font-mono text-[11px] break-all text-muted-foreground">
                          {transaction.appointmentId}
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          Not linked
                        </p>
                      )}
                      {transaction.appointmentStatus ? (
                        <Badge
                          variant="secondary"
                          className="mt-1.5 font-normal capitalize"
                        >
                          {transaction.appointmentStatus.replace(/_/g, " ")}
                        </Badge>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 font-medium whitespace-nowrap">
                      {formatPatientMoney(
                        transaction.amount,
                        transaction.currency
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-2 whitespace-nowrap">
                        <CreditCard
                          className="size-3.5 text-muted-foreground"
                          aria-hidden="true"
                        />
                        {transaction.method
                          ? paymentMethodLabels[transaction.method]
                          : "Unknown"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <PaymentStatusBadge status={transaction.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      <p>
                        Created{" "}
                        {formatPatientDate(transaction.createdAt)}
                      </p>
                      {transaction.paidAt ? (
                        <p className="mt-1">
                          Paid {formatAuditDateTime(transaction.paidAt)}
                        </p>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";

import { PaymentStatus } from "@/components/payment/payment-status";

export const metadata: Metadata = { title: "Payment Cancelled" };

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={null}>
      <PaymentStatus status="cancel" />
    </Suspense>
  );
}

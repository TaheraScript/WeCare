import type { Metadata } from "next";
import { Suspense } from "react";

import { PaymentStatus } from "@/components/payment/payment-status";

export const metadata: Metadata = { title: "Payment Successful" };

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={null}>
      <PaymentStatus status="success" />
    </Suspense>
  );
}

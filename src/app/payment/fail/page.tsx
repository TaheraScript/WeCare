import type { Metadata } from "next";
import { Suspense } from "react";

import { PaymentStatus } from "@/components/payment/payment-status";

export const metadata: Metadata = { title: "Payment Failed" };

export default function PaymentFailPage() {
  return (
    <Suspense fallback={null}>
      <PaymentStatus status="fail" />
    </Suspense>
  );
}

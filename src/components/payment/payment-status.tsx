"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, CircleAlert, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

const CONFIG = {
  success: {
    title: "Payment completed",
    description:
      "Thank you. Your payment is being verified by the WeCare server. Your appointment status and receipt will appear in your patient dashboard.",
    icon: CheckCircle2,
    styles: "text-brand-700",
  },
  cancel: {
    title: "Payment cancelled",
    description:
      "Your checkout was cancelled and no payment was taken. You can return to your appointments and try again.",
    icon: CircleAlert,
    styles: "text-clay-600",
  },
  fail: {
    title: "Payment failed",
    description:
      "The payment could not be completed. Please review your payment details and try again from your appointments page.",
    icon: XCircle,
    styles: "text-destructive",
  },
} as const;

export function PaymentStatus({ status }: { status: keyof typeof CONFIG }) {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const config = CONFIG[status];
  const Icon = config.icon;

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-20 sm:px-6">
      <div className="rounded-panel border border-border bg-card p-8">
        <Icon className={`size-10 ${config.styles}`} aria-hidden="true" />
        <h1 className="mt-4 font-display text-4xl font-medium tracking-tight">
          {config.title}
        </h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          {config.description}
        </p>
        {sessionId ? (
          <p className="mt-4 break-all font-mono text-xs text-muted-foreground">
            Checkout session: {sessionId}
          </p>
        ) : null}
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/dashboard/patient">Go to patient dashboard</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/specialists">Find a specialist</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

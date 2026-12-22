import type { Route } from "next";
import Link from "next/link";
import { ArrowRight, CircleAlert, Loader2, LogIn, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export function AuthGuardLoading({ message }: { message: string }) {
  return (
    <section
      role="status"
      aria-live="polite"
      className="mx-auto flex w-full max-w-6xl flex-col items-center justify-center gap-4 px-4 py-24 text-center sm:px-6"
    >
      <Loader2 className="size-7 animate-spin text-brand-600" aria-hidden="true" />
      <p className="text-sm font-medium text-muted-foreground">{message}</p>
    </section>
  );
}

export function AuthGuardError({
  onRetry,
}: {
  onRetry: () => void;
}) {
  return (
    <section className="mx-auto flex w-full max-w-xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <div className="flex size-14 items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/10 text-destructive">
        <CircleAlert className="size-7" aria-hidden="true" />
      </div>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
        We couldn&apos;t verify your session
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
        The authentication service did not respond. Protected pages stay hidden
        until your session is confirmed. Check your connection and try again.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={onRetry}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </Button>
        <Button asChild variant="outline">
          <Link href={"/login" as Route}>
            <LogIn className="size-4" aria-hidden="true" />
            Go to login
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
}

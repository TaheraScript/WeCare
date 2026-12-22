import type { Route } from "next";
import Link from "next/link";
import { CircleAlert, Loader2, LogIn, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export function AuthGuardLoading({ message }: { message: string }) {
  return (
    <section
      role="status"
      aria-live="polite"
      className="mx-auto flex w-full max-w-6xl flex-col items-center justify-center gap-4 px-4 py-24 text-center sm:px-6"
    >
      <Loader2
        className="size-7 animate-spin text-brand-700"
        aria-hidden="true"
      />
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
    <section className="mx-auto flex w-full max-w-xl flex-col items-start px-4 py-20 text-start sm:px-6">
      <div className="flex size-12 items-center justify-center rounded-control border border-destructive/25 bg-destructive/10 text-destructive">
        <CircleAlert className="size-6" aria-hidden="true" />
      </div>
      <h1 className="mt-5 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
        We couldn&apos;t verify your session
      </h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
        The authentication service did not respond. Protected pages stay hidden
        until your session is confirmed. Check your connection and try again.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Button type="button" onClick={onRetry}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </Button>
        <Button asChild variant="outline">
          <Link href={"/login" as Route}>
            <LogIn className="size-4" aria-hidden="true" />
            Go to login
          </Link>
        </Button>
      </div>
    </section>
  );
}

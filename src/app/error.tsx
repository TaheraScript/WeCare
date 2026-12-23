"use client";

import Link from "next/link";
import { CircleAlert, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col items-start px-4 py-24 sm:px-6">
      <CircleAlert className="size-10 text-destructive" aria-hidden="true" />
      <h1 className="mt-5 font-display text-4xl font-medium tracking-tight">
        Something went wrong.
      </h1>
      <p className="mt-3 max-w-lg text-base leading-7 text-muted-foreground">
        {error.message || "An unexpected error occurred while loading this page."}
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Button type="button" onClick={reset}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

export function PagePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-background">
      <div
        className="bg-ledger-grid mask-fade-bottom pointer-events-none absolute inset-0 -z-10 opacity-30"
        aria-hidden="true"
      />
      <div className="mx-auto flex w-full max-w-4xl flex-col items-start px-4 py-16 sm:px-6 lg:py-24">
        <span
          className="h-px w-14 bg-clay-500"
          aria-hidden="true"
        />
        <h1 className="mt-6 font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-pretty text-muted-foreground">
          {description}
        </p>
        <div className="mt-8 border-t border-border pt-6">
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to home
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

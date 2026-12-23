import Link from "next/link";
import { ArrowLeft, MapPinOff } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col items-start px-4 py-24 sm:px-6">
      <MapPinOff className="size-10 text-brand-700" aria-hidden="true" />
      <p className="mt-5 font-mono text-xs font-medium text-muted-foreground">
        404 · Page not found
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
        We could not find that page.
      </h1>
      <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground">
        The link may be outdated, or the specialist or appointment may no longer
        be available.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/">Back to home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/specialists">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Find specialists
          </Link>
        </Button>
      </div>
    </section>
  );
}

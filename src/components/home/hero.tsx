"use client";

import { useEffect, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  CalendarCheck2,
  HeartPulse,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildSpecialistSearchHref,
} from "@/lib/specialist-search";
import { departmentsService } from "@/lib/api/services/departments.service";
import { useApiAction } from "@/hooks/use-api-action";

const EASE_SETTLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Hero() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [specialty, setSpecialty] = useState("all");
  const [city, setCity] = useState("");
  const { execute: loadDepartments, data: departments } = useApiAction(
    departmentsService.list
  );

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  const liveDepartments = (departments ?? []).flatMap((department) => {
    const name = department.name?.trim();
    return name ? [{ ...department, name }] : [];
  });

  const entrance = (delay: number) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, delay, ease: EASE_SETTLE },
  });

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(
      buildSpecialistSearchHref({
        specialty,
        location: city,
      })
    );
  }

  return (
    <section className="relative isolate overflow-hidden border-b border-border bg-background">
      <div
        className="bg-ledger-grid mask-fade-bottom pointer-events-none absolute inset-0 -z-10 opacity-60"
        aria-hidden="true"
      />

      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-16 lg:pt-24 lg:pb-24">
        <div className="max-w-2xl">
          <motion.h1
            {...entrance(0)}
            className="font-display text-5xl font-medium tracking-tight text-balance text-foreground sm:text-6xl lg:text-7xl"
          >
            Find the right care, without the runaround.
          </motion.h1>

          <motion.p
            {...entrance(0.08)}
            className="mt-6 max-w-xl text-base leading-7 text-pretty text-muted-foreground sm:text-lg sm:leading-8"
          >
            Search verified specialists by specialty and city, compare real
            profiles, and keep the next care step in one clear place.
          </motion.p>

          <motion.form
            {...entrance(0.16)}
            onSubmit={handleSearch}
            noValidate
            className="mt-8 rounded-panel border border-border bg-card p-4 shadow-lift sm:p-5"
          >
            <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
              <div className="grid gap-2">
                <Label htmlFor="hero-specialty">Specialty</Label>
                <Select value={specialty} onValueChange={setSpecialty}>
                  <SelectTrigger id="hero-specialty" className="w-full">
                    <SelectValue placeholder="All specialties" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All specialties</SelectItem>
                    {liveDepartments.map((department) => (
                      <SelectItem
                        key={department.id}
                        value={department.name}
                      >
                        {department.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="hero-city">City</Label>
                <Input
                  id="hero-city"
                  name="location"
                  placeholder="e.g. Toronto"
                  autoComplete="address-level2"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                />
              </div>

              <Button type="submit" className="w-full md:w-auto">
                <Search className="size-4" aria-hidden="true" />
                Search specialists
              </Button>
            </div>

            {liveDepartments.length > 0 ? (
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-xs">
                <span className="text-muted-foreground">Popular:</span>
                {liveDepartments.slice(0, 4).map((department) => (
                  <Link
                    key={department.id}
                    href={buildSpecialistSearchHref({
                      specialty: department.name,
                    })}
                    className="inline-flex min-h-11 items-center rounded-control px-1 font-medium text-brand-800 outline-none transition-colors hover:text-clay-700 hover:underline focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    {department.name}
                  </Link>
                ))}
              </div>
            ) : null}

            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Search opens the verified specialist directory with your filters
              applied.
            </p>
          </motion.form>
        </div>

        <motion.aside
          aria-label="WeCare specialist search overview"
          initial={
            shouldReduceMotion ? false : { opacity: 0, y: 22, scale: 0.99 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.12, ease: EASE_SETTLE }}
          className="w-full lg:justify-self-end"
        >
          <div className="overflow-hidden rounded-stage border border-brand-800 bg-brand-950 p-6 text-brand-50 shadow-lift sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-brand-50/70">
                <HeartPulse
                  className="size-4 text-clay-400"
                  aria-hidden="true"
                />
                WeCare care search
              </span>
              <span className="rounded-control border border-brand-50/20 px-2.5 py-1 font-mono text-xs text-brand-50/70">
                Live directory
              </span>
            </div>

            <div className="flex items-center justify-center py-5 sm:py-7">
              <svg
                viewBox="0 0 32 32"
                className="size-40 sm:size-48"
                aria-hidden="true"
              >
                <g
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path
                    d="M16 24.5C14.2 23.4 8 19 8 13.5C8 10.8 10.1 8.8 12.7 8.8C14.2 8.8 15.4 9.5 16 10.7C16.6 9.5 17.8 8.8 19.3 8.8C21.9 8.8 24 10.8 24 13.5C24 19 17.8 23.4 16 24.5Z"
                    stroke="var(--color-brand-50)"
                    strokeWidth="1.25"
                  />
                  <path
                    d="M8.4 16H12.4L13.2 17.4L14.8 12.8L16.5 18.2L17.5 16H23.6"
                    stroke="var(--color-clay-400)"
                    strokeWidth="1.15"
                  />
                </g>
              </svg>
            </div>

            <ul className="grid gap-3 border-t border-brand-50/15 pt-5 text-sm text-brand-50/80">
              <li className="flex items-start gap-3">
                <Search
                  className="mt-0.5 size-4 shrink-0 text-clay-400"
                  aria-hidden="true"
                />
                Search verified specialists by specialty and city
              </li>
              <li className="flex items-start gap-3">
                <BadgeCheck
                  className="mt-0.5 size-4 shrink-0 text-clay-400"
                  aria-hidden="true"
                />
                Compare real profiles, consultation fees, and availability
              </li>
              <li className="flex items-start gap-3">
                <CalendarCheck2
                  className="mt-0.5 size-4 shrink-0 text-clay-400"
                  aria-hidden="true"
                />
                Keep the next care step organized in one place
              </li>
            </ul>
          </div>
        </motion.aside>
      </div>
    </section>
  );
}

"use client";

import type { Route } from "next";
import Link from "next/link";
import { Bookmark, CalendarDays, HeartPulse } from "lucide-react";

import { PatientAppointmentsSection } from "@/components/patient/appointments-section";
import { PatientConsultationsSection } from "@/components/patient/consultations-section";
import { PatientPaymentsSection } from "@/components/patient/payments-section";
import { PatientPrescriptionsSection } from "@/components/patient/prescriptions-section";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/auth-provider";

export function PatientDashboard() {
  const { user } = useAuth();

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-col gap-5 border-b border-border pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium text-muted-foreground">
            Patient dashboard
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl">
            {user?.name ? `Welcome back, ${user.name}` : "Your care, at a glance"}
          </h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            Track appointments, payments, prescriptions, and consultation notes in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/specialists">
              <HeartPulse className="size-4" aria-hidden="true" />
              Find a specialist
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={"/saved-specialists" as Route}>
              <Bookmark className="size-4" aria-hidden="true" />
              Saved specialists
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={"/appointments" as Route}>
              <CalendarDays className="size-4" aria-hidden="true" />
              My appointments
            </Link>
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-6">
        <PatientAppointmentsSection />
        <PatientPaymentsSection />
        <div className="grid gap-6 lg:grid-cols-2">
          <PatientPrescriptionsSection />
          <PatientConsultationsSection />
        </div>
      </div>
    </section>
  );
}

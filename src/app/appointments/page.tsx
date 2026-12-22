import type { Metadata } from "next";
import type { ReactNode } from "react";

import { RoleGuard } from "@/components/auth/role-guard";
import { PatientAppointmentsSection } from "@/components/patient/appointments-section";
import { PatientPaymentsSection } from "@/components/patient/payments-section";

export const metadata: Metadata = { title: "My Appointments" };

export default function AppointmentsPage() {
  return (
    <RoleGuard allowedRoles={["patient"]}>
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="border-b border-border pb-8">
          <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
            My appointments
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
            Manage upcoming visits, cancel eligible appointments, review payment
            records, and download receipts.
          </p>
        </div>
        <div className="mt-8 grid gap-6">
          <PatientAppointmentsSection />
          <PatientPaymentsSection />
        </div>
      </section>
    </RoleGuard>
  );
}

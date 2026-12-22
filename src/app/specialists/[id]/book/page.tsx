import type { Metadata } from "next";
import { Suspense } from "react";

import {
  BookingClient,
  BookingSkeleton,
} from "@/components/specialists/booking-client";

export const metadata: Metadata = { title: "Book Appointment" };

export default function BookAppointmentPage() {
  return (
    <Suspense fallback={<BookingSkeleton />}>
      <BookingClient />
    </Suspense>
  );
}

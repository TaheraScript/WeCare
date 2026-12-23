import type { Metadata } from "next";
import {
  Map,
  MapPinned,
  MessageSquareText,
  PhoneCall,
  Siren,
} from "lucide-react";

import { ContactForm } from "@/components/contact/contact-form";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Contact and Support",
  description:
    "Submit a WeCare support request, review support options, and find guidance for urgent medical concerns.",
};

export default function ContactPage() {
  const supportHotline = env.supportHotline.trim();
  const emergencyHelpline = env.emergencyHelpline.trim();
  const mapEmbedUrl = env.mapEmbedUrl.trim();

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-border bg-background">
        <div
          className="bg-ledger-grid mask-fade-bottom pointer-events-none absolute inset-0 -z-10 opacity-45"
          aria-hidden="true"
        />
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <h1 className="font-display text-5xl font-medium tracking-tight text-balance text-foreground sm:text-6xl">
            We&apos;re here to help.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-pretty text-muted-foreground sm:text-lg sm:leading-8">
            Submit a support request to the WeCare team, review support
            options, and find the right path for urgent medical concerns.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
          <div
            id="support-form"
            className="rounded-panel border border-border bg-card p-5 sm:p-6"
          >
            <div className="flex items-start gap-3 border-b border-border pb-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
                <MessageSquareText className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Submit a support request
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  Share the details below and submit a ticket directly to
                  WeCare-Server.
                </p>
              </div>
            </div>

            <div className="mt-5">
              <ContactForm />
            </div>
          </div>

          <aside className="flex flex-col gap-5">
            <div className="rounded-panel border border-border bg-card p-5">
              <PhoneCall
                className="size-5 text-brand-700"
                aria-hidden="true"
              />
              <h2 className="mt-3 text-base font-semibold tracking-tight">
                Support hotline
              </h2>
              {supportHotline ? (
                <p className="mt-3 text-sm leading-6">
                  <a
                    href={`tel:${supportHotline.replace(/[^\d+]/g, "")}`}
                    className="rounded-control font-semibold text-brand-800 underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    {supportHotline}
                  </a>
                </p>
              ) : (
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  A public support hotline number is not published yet. Submit
                  a support ticket with a reachable email so the team can
                  follow up on your request.
                </p>
              )}
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                Use this path for account, appointment, profile, or specialist
                directory questions.
              </p>
            </div>

            <div className="rounded-panel border border-destructive/25 bg-destructive/5 p-5">
              <div className="flex items-center gap-2 text-destructive">
                <Siren className="size-5" aria-hidden="true" />
                <h2 className="text-base font-semibold tracking-tight">
                  Emergency helpline
                </h2>
              </div>
              <p className="mt-3 text-sm leading-6 text-foreground">
                If you believe you may be experiencing a medical emergency,
                call your local emergency services immediately.
              </p>
              {emergencyHelpline ? (
                <p className="mt-2 text-sm leading-6">
                  <a
                    href={`tel:${emergencyHelpline.replace(/[^\d+]/g, "")}`}
                    className="rounded-control font-semibold text-destructive underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    {emergencyHelpline}
                  </a>
                </p>
              ) : null}
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                WeCare is not an emergency service. The support form is not
                monitored for urgent medical needs and cannot provide emergency
                treatment.
              </p>
            </div>
          </aside>
        </div>

        <div className="mt-8 rounded-panel border border-border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
                <MapPinned className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Interactive map
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Use the map controls to pan and zoom. WeCare physical center
                  locations are not published yet.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 overflow-hidden rounded-panel border border-border bg-muted">
            {mapEmbedUrl ? (
              <iframe
                title="WeCare interactive support map"
                src={mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-80 w-full border-0 sm:h-96"
              />
            ) : (
              <div className="flex h-80 flex-col items-center justify-center gap-3 px-5 text-center sm:h-96">
                <Map
                  className="size-8 text-muted-foreground"
                  aria-hidden="true"
                />
                <p className="font-medium">
                  Interactive map unavailable
                </p>
                <p className="max-w-md text-sm leading-6 text-muted-foreground">
                  WeCare physical center locations are not published yet.
                  Support requests and contact options above remain available.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

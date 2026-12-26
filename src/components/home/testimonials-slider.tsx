"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Pause,
  Play,
  Quote,
  RotateCcw,
  Star,
} from "lucide-react";

import { formatPatientDate } from "@/components/patient/patient-format";
import {
  getDoctorDisplayName,
  getDoctorSpecialty,
} from "@/components/specialists/doctor-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApiAction } from "@/hooks/use-api-action";
import { testimonialsService } from "@/lib/api/services/testimonials.service";
import { cn } from "@/lib/utils";

const EASE_SETTLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function getPatientInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (parts[0] ?? "PT").slice(0, 2).toUpperCase();
}

export function TestimonialsSlider() {
  const shouldReduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isAutoPlayPaused, setIsAutoPlayPaused] = useState(false);

  const { execute: loadTestimonials, status, data, error } = useApiAction(
    testimonialsService.list
  );

  useEffect(() => {
    void loadTestimonials();
  }, [loadTestimonials]);

  const slides = data?.testimonials ?? [];
  const activeIndex = slides.length > 0 ? index % slides.length : 0;
  const activeSlide = slides[activeIndex];

  useEffect(() => {
    if (
      shouldReduceMotion ||
      isPaused ||
      isAutoPlayPaused ||
      slides.length <= 1
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((previous) => (previous + 1) % slides.length);
    }, 7000);

    return () => {
      window.clearInterval(timer);
    };
  }, [isAutoPlayPaused, isPaused, shouldReduceMotion, slides.length]);

  const isLoading = status === "idle" || status === "loading";

  function showPrevious() {
    setIndex((previous) => (previous - 1 + slides.length) % slides.length);
  }

  function showNext() {
    setIndex((previous) => (previous + 1) % slides.length);
  }

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="border-t border-border bg-secondary/35 py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2
            id="testimonials-heading"
            className="font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl"
          >
            Patient testimonials
          </h2>
          <p className="mt-3 text-base leading-7 text-pretty text-muted-foreground">
            Real feedback shared by patients after completed consultations at
            WeCare.
          </p>
        </div>

        <div className="mt-10">
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-panel border border-border bg-card p-6 sm:p-8"
            >
              <div className="h-8 w-8 animate-pulse rounded-control bg-muted" />
              <div className="mt-5 h-6 w-4/5 animate-pulse rounded-control bg-muted" />
              <div className="mt-3 h-6 w-3/5 animate-pulse rounded-control bg-muted" />
              <div className="mt-8 h-12 w-52 animate-pulse rounded-control bg-muted" />
              <span className="sr-only">Loading testimonials...</span>
            </div>
          ) : error ? (
            <div className="max-w-xl">
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Unable to load testimonials</AlertTitle>
                <AlertDescription>
                  {error.message || "Please try again in a moment."}
                </AlertDescription>
              </Alert>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => {
                  void loadTestimonials();
                }}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : !activeSlide ? (
            <div className="rounded-panel border border-dashed border-border bg-card px-5 py-12 text-center">
              <p className="font-medium">No patient testimonials yet.</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                Feedback shared after completed consultations will appear here
                from WeCare-Server. Patients can rate a visit from their
                dashboard.
              </p>
              <Button asChild variant="outline" className="mt-5">
                <Link href="/specialists">Find a specialist</Link>
              </Button>
            </div>
          ) : (
            <div
              role="group"
              aria-roledescription="carousel"
              aria-label="Patient testimonials"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onFocusCapture={() => setIsPaused(true)}
              onBlurCapture={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget as Node | null
                  )
                ) {
                  setIsPaused(false);
                }
              }}
              className="rounded-panel border border-border bg-card p-6 sm:p-8"
            >
              <div className="flex items-center justify-between gap-4">
                <Quote className="size-8 text-clay-500" aria-hidden="true" />
                <span className="font-mono text-xs text-muted-foreground">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(slides.length).padStart(2, "0")}
                </span>
              </div>

              <div className="relative mt-4 min-h-64 sm:min-h-56">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.blockquote
                    key={activeSlide.id}
                    initial={
                      shouldReduceMotion ? false : { opacity: 0, y: 8 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -8 }
                    }
                    transition={{ duration: 0.28, ease: EASE_SETTLE }}
                    className="flex h-full flex-col gap-6"
                  >
                    <div>
                      <div
                        className="flex items-center gap-1"
                        aria-label={`Rated ${activeSlide.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={cn(
                              "size-4",
                              star <= activeSlide.rating
                                ? "fill-clay-500 text-clay-500"
                                : "text-muted-foreground/30"
                            )}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <p className="mt-3 line-clamp-5 font-display text-2xl leading-snug tracking-tight text-foreground sm:text-3xl">
                        &ldquo;{activeSlide.feedback}&rdquo;
                      </p>
                    </div>

                    <footer className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-11">
                          {activeSlide.patient.image ? (
                            <AvatarImage
                              src={activeSlide.patient.image}
                              alt={activeSlide.patient.name}
                            />
                          ) : (
                            <AvatarFallback className="bg-brand-100 text-xs font-semibold text-brand-800">
                              {getPatientInitials(activeSlide.patient.name)}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        <div>
                          <p className="text-sm font-semibold">
                            {activeSlide.patient.name}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {activeSlide.doctor ? (
                              <>
                                Consulted{" "}
                                {getDoctorDisplayName(activeSlide.doctor)}
                                {" · "}
                                {getDoctorSpecialty(activeSlide.doctor)}
                                {activeSlide.doctor.department?.name
                                  ? ` · ${activeSlide.doctor.department.name}`
                                  : ""}
                              </>
                            ) : (
                              "Completed WeCare consultation"
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {activeSlide.submittedAt ? (
                          <span className="text-xs text-muted-foreground">
                            {formatPatientDate(activeSlide.submittedAt)}
                          </span>
                        ) : null}
                        <Badge
                          variant="outline"
                          className="border-brand-200 bg-brand-50 text-brand-800"
                        >
                          Verified patient
                        </Badge>
                      </div>
                    </footer>
                  </motion.blockquote>
                </AnimatePresence>
              </div>

              {slides.length > 1 ? (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
                  <div
                    role="group"
                    className="flex items-center gap-0.5"
                    aria-label="Choose testimonial"
                  >
                    {slides.map((slide, slideIndex) => (
                      <button
                        key={slide.id}
                        type="button"
                        aria-label={`Show testimonial from ${slide.patient.name}`}
                        aria-current={
                          slideIndex === activeIndex ? "true" : undefined
                        }
                        onClick={() => setIndex(slideIndex)}
                        className="flex size-11 items-center justify-center rounded-control outline-none focus-visible:ring-3 focus-visible:ring-ring"
                      >
                        <span
                          className={cn(
                            "h-2.5 rounded-full transition-all duration-200 ease-settle",
                            slideIndex === activeIndex
                              ? "w-6 bg-brand-800"
                              : "w-2.5 bg-border"
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label={
                        isAutoPlayPaused
                          ? "Resume testimonial rotation"
                          : "Pause testimonial rotation"
                      }
                      aria-pressed={isAutoPlayPaused}
                      onClick={() =>
                        setIsAutoPlayPaused((previous) => !previous)
                      }
                    >
                      {isAutoPlayPaused ? (
                        <Play className="size-4" aria-hidden="true" />
                      ) : (
                        <Pause className="size-4" aria-hidden="true" />
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label="Previous testimonial"
                      onClick={showPrevious}
                    >
                      <ChevronLeft className="size-4" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label="Next testimonial"
                      onClick={showNext}
                    >
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

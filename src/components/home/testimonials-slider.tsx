"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Pause,
  Play,
  Quote,
  RotateCcw,
} from "lucide-react";

import {
  getDoctorDisplayName,
  getDoctorImage,
  getDoctorInitials,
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
import { doctorsService } from "@/lib/api/services/doctors.service";
import { cn } from "@/lib/utils";

const EASE_SETTLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function TestimonialsSlider() {
  const shouldReduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isAutoPlayPaused, setIsAutoPlayPaused] = useState(false);

  const {
    execute: loadDoctors,
    status,
    data: doctors,
    error,
  } = useApiAction(doctorsService.list);

  useEffect(() => {
    void loadDoctors({ verified: true, limit: 50 });
  }, [loadDoctors]);

  const slides = (doctors ?? []).filter((doctor) =>
    Boolean(doctor.bio?.trim())
  );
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
    setIndex((previous) =>
      (previous - 1 + slides.length) % slides.length
    );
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
            Testimonials from verified specialists
          </h2>
          <p className="mt-3 text-base leading-7 text-pretty text-muted-foreground">
            Real profile notes from specialists listed in the WeCare
            directory, shared here to help you compare care options.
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
                  void loadDoctors({ verified: true, limit: 50 });
                }}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : !activeSlide ? (
            <div className="rounded-panel border border-dashed border-border bg-card px-5 py-12 text-center">
              <p className="font-medium">
                No specialist notes are published yet.
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                Verified specialists with profile notes will appear here from
                the live directory.
              </p>
            </div>
          ) : (
            <div
              role="group"
              aria-roledescription="carousel"
              aria-label="Verified specialist testimonials"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onFocusCapture={() => setIsPaused(true)}
              onBlurCapture={(event) => {
                if (
                  !event.currentTarget.contains(event.relatedTarget as Node | null)
                ) {
                  setIsPaused(false);
                }
              }}
              className="rounded-panel border border-border bg-card p-6 sm:p-8"
            >
              <div className="flex items-center justify-between gap-4">
                <Quote
                  className="size-8 text-clay-500"
                  aria-hidden="true"
                />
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
                      shouldReduceMotion
                        ? false
                        : { opacity: 0, y: 8 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -8 }
                    }
                    transition={{
                      duration: 0.28,
                      ease: EASE_SETTLE,
                    }}
                    className="flex h-full flex-col gap-6"
                  >
                    <p className="line-clamp-5 font-display text-2xl leading-snug tracking-tight text-foreground sm:text-3xl">
                      “{activeSlide.bio}”
                    </p>

                    <footer className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-11">
                          {getDoctorImage(activeSlide) ? (
                            <AvatarImage
                              src={getDoctorImage(activeSlide)}
                              alt={getDoctorDisplayName(activeSlide)}
                            />
                          ) : (
                            <AvatarFallback className="bg-brand-100 text-xs font-semibold text-brand-800">
                              {getDoctorInitials(
                                getDoctorDisplayName(activeSlide)
                              )}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        <div>
                          <p className="text-sm font-semibold">
                            {getDoctorDisplayName(activeSlide)}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {getDoctorSpecialty(activeSlide)}
                            {activeSlide.department?.name
                              ? ` · ${activeSlide.department.name}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <Badge
                        variant="outline"
                        className="border-brand-200 bg-brand-50 text-brand-800"
                      >
                        Verified specialist
                      </Badge>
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
                        aria-label={`Show testimonial from ${getDoctorDisplayName(
                          slide
                        )}`}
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
                      <ChevronLeft
                        className="size-4"
                        aria-hidden="true"
                      />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label="Next testimonial"
                      onClick={showNext}
                    >
                      <ChevronRight
                        className="size-4"
                        aria-hidden="true"
                      />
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

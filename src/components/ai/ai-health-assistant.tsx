"use client";

import {
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  CircleAlert,
  Clock3,
  HeartPulse,
  Info,
  Loader2,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

import { DoctorCard } from "@/components/specialists/doctor-card";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  aiService,
  type AiAssistantResult,
  type AiAssistantUrgency,
} from "@/lib/api/services/ai.service";
import { cn } from "@/lib/utils";

const STANDING_DISCLAIMER =
  "This information is for general educational purposes only and is not a medical diagnosis, treatment plan, or emergency care. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare professional about your symptoms. If you think you may be experiencing a medical emergency, contact your local emergency services immediately.";

const SUGGESTIONS = [
  {
    label: "Persistent headache",
    prompt:
      "I have had a persistent headache and mild sensitivity to light for two days. What general information should I know and which department might help?",
  },
  {
    label: "Chest tightness",
    prompt:
      "I feel chest tightness when climbing stairs. What warning signs should I look out for and who should I consult?",
  },
  {
    label: "Child fever",
    prompt:
      "My child has a fever and a sore throat. What general care information is available and which department should I look for?",
  },
];

const URGENCY_CONFIG: Record<
  AiAssistantUrgency,
  {
    label: string;
    description: string;
    icon: LucideIcon;
    badgeClass: string;
    alertClass: string;
  }
> = {
  emergency: {
    label: "Emergency warning",
    description:
      "Contact your local emergency services immediately. This assistant cannot provide emergency care or treatment instructions.",
    icon: ShieldAlert,
    badgeClass: "border-destructive/30 bg-destructive/10 text-destructive",
    alertClass: "border-destructive/30 bg-destructive/10 text-destructive",
  },
  urgent: {
    label: "Prompt medical attention",
    description:
      "Consider contacting a qualified healthcare professional promptly. This is general guidance, not a diagnosis.",
    icon: Clock3,
    badgeClass: "border-clay-200 bg-clay-50 text-clay-800",
    alertClass: "border-clay-200 bg-clay-50 text-clay-900",
  },
  routine: {
    label: "General guidance",
    description:
      "General educational information. Follow up with a qualified healthcare professional as needed.",
    icon: Info,
    badgeClass: "border-brand-200 bg-brand-50 text-brand-800",
    alertClass: "border-brand-200 bg-brand-50 text-brand-800",
  },
  self_care: {
    label: "Self-care information",
    description:
      "General educational information only. Seek professional care if symptoms change or worsen.",
    icon: HeartPulse,
    badgeClass: "border-brand-200 bg-brand-50 text-brand-800",
    alertClass: "border-brand-200 bg-brand-50 text-brand-800",
  },
};

interface AssistantTurn {
  id: string;
  question: string;
  result: AiAssistantResult;
}

function UrgencyBadge({
  urgency,
  className,
}: {
  urgency: AiAssistantUrgency;
  className?: string;
}) {
  const config = URGENCY_CONFIG[urgency];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn("whitespace-normal", config.badgeClass, className)}
    >
      <Icon aria-hidden="true" />
      {config.label}
    </Badge>
  );
}

function AssistantResponseCard({ turn }: { turn: AssistantTurn }) {
  const { result } = turn;
  const urgency = URGENCY_CONFIG[result.urgency];
  const UrgencyIcon = urgency.icon;
  const guidanceItems = result.guidance.filter(
    (item) => item.trim() !== result.summary.trim()
  );
  const hasRecommendation = Boolean(
    result.recommendedDepartment || result.recommendedSpecialist
  );
  const showUrgencyAlert =
    result.urgency === "emergency" || result.urgency === "urgent";

  return (
    <div className="rounded-panel border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
            <Bot className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-mono text-xs font-medium tracking-wide text-muted-foreground uppercase">
              You asked
            </p>
            <p className="mt-1 text-sm font-medium leading-6">{turn.question}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <UrgencyBadge urgency={result.urgency} />
          <Badge
            variant="outline"
            className="border-border bg-background text-muted-foreground"
          >
            <ShieldCheck aria-hidden="true" />
            Educational guidance — not a diagnosis
          </Badge>
        </div>
      </div>

      {showUrgencyAlert ? (
        <motion.div
          role="alert"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className={cn(
            "mt-4 flex items-start gap-3 rounded-panel border px-4 py-3.5 text-sm leading-6",
            urgency.alertClass
          )}
        >
          <UrgencyIcon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {result.urgency === "emergency"
                ? "Seek emergency care now"
                : "Prompt medical attention is recommended"}
            </p>
            <p className="mt-0.5">{urgency.description}</p>
          </div>
        </motion.div>
      ) : null}

      <div className="mt-5">
        <h3 className="text-base font-semibold tracking-tight">
          General guidance
        </h3>
        {result.summary ? (
          <p className="mt-2 text-sm leading-7 text-foreground">
            {result.summary}
          </p>
        ) : (
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            The assistant did not return a summary for this question.
          </p>
        )}

        {guidanceItems.length > 0 ? (
          <ul className="mt-4 grid gap-2.5">
            {guidanceItems.map((item, index) => (
              <li
                key={`${turn.id}-guidance-${index}`}
                className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground"
              >
                <CheckCircle2
                  className="mt-1 size-4 shrink-0 text-brand-700"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {result.redFlags.length > 0 ? (
        <div className="mt-5 rounded-panel border border-destructive/25 bg-destructive/5 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-destructive">
            <AlertTriangle className="size-4" aria-hidden="true" />
            Warning signs to watch for
          </p>
          <ul className="mt-2 grid gap-2 pl-1 text-sm leading-6 text-foreground">
            {result.redFlags.map((flag, index) => (
              <li key={`${turn.id}-red-flag-${index}`} className="flex gap-2">
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-destructive"
                  aria-hidden="true"
                />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-destructive/20 pt-2.5 text-xs leading-5 text-destructive">
            If you believe any of these apply, contact your local emergency
            services or a qualified healthcare professional promptly.
          </p>
        </div>
      ) : null}

      <div className="mt-5 border-t border-border pt-4">
        <div className="flex items-start gap-2.5">
          <Stethoscope
            className="mt-0.5 size-4 shrink-0 text-brand-700"
            aria-hidden="true"
          />
          <div>
            <h3 className="text-base font-semibold tracking-tight">
              Suggested care route
            </h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Returned by WeCare-Server as a suggestion, not a medical
              diagnosis.
            </p>
          </div>
        </div>

        {hasRecommendation ? (
          <>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {result.recommendedDepartment ? (
                <div className="rounded-panel border border-border bg-background p-3.5">
                  <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Building2 className="size-3.5" aria-hidden="true" />
                    Suggested department
                  </p>
                  <p className="mt-1.5 text-sm font-semibold">
                    {result.recommendedDepartment}
                  </p>
                </div>
              ) : null}
              {result.recommendedSpecialist ? (
                <div className="rounded-panel border border-border bg-background p-3.5">
                  <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Stethoscope className="size-3.5" aria-hidden="true" />
                    Specialist focus
                  </p>
                  <p className="mt-1.5 text-sm font-semibold">
                    {result.recommendedSpecialist}
                  </p>
                </div>
              ) : null}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link href="/specialists">
                  Find a specialist
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/departments">Browse departments</Link>
              </Button>
            </div>
          </>
        ) : (
          <p className="mt-3 rounded-panel border border-dashed border-border bg-background px-4 py-3 text-sm leading-6 text-muted-foreground">
            The assistant did not return a specific department or specialist
            recommendation for this question.
          </p>
        )}
      </div>

      {result.suggestedSpecialists.length > 0 ? (
        <div className="mt-5 border-t border-border pt-4">
          <div className="flex items-start gap-2.5">
            <Stethoscope
              className="mt-0.5 size-4 shrink-0 text-brand-700"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-base font-semibold tracking-tight">
                Available specialists on WeCare
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Verified specialists matching this suggestion, loaded from the
                WeCare directory.
              </p>
            </div>
          </div>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {result.suggestedSpecialists.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        </div>
      ) : null}

      <div
        role="note"
        aria-label="Medical disclaimer"
        className="mt-5 flex items-start gap-3 rounded-panel border border-clay-200 bg-clay-50/70 p-4 text-xs leading-5 text-clay-900"
      >
        <ShieldAlert
          className="mt-0.5 size-4 shrink-0 text-clay-700"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold tracking-wide uppercase">
            Medical disclaimer
          </p>
          <p className="mt-1">
            {result.disclaimer || STANDING_DISCLAIMER}
          </p>
        </div>
      </div>
    </div>
  );
}

export function AiHealthAssistant() {
  const reduceMotion = useReducedMotion();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const turnCounter = useRef(0);

  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState<string | null>(null);
  const [turns, setTurns] = useState<AssistantTurn[]>([]);

  const currentTurn = turns[0] ?? null;
  const earlierTurns = turns.slice(1);

  async function ask(question: string) {
    const trimmed = question.trim();

    if (trimmed.length < 2) {
      setFormError(
        "Describe your symptoms or health question in at least 2 characters."
      );
      return;
    }
    if (trimmed.length > 2000) {
      setFormError("Keep your question to 2000 characters or fewer.");
      return;
    }
    if (isLoading) {
      return;
    }

    setFormError(null);
    setRequestError(null);
    setIsLoading(true);
    setLastSubmitted(trimmed);

    try {
      const response = await aiService.ask({ message: trimmed });

      if (!response.success) {
        setRequestError(
          response.error.message ||
            "The AI Health Assistant is temporarily unavailable. Please try again later."
        );
        return;
      }

      const id = `assistant-turn-${turnCounter.current}`;
      turnCounter.current += 1;
      setTurns((previous) => [
        { id, question: trimmed, result: response.data },
        ...previous,
      ]);
      setMessage("");
    } catch (error) {
      setRequestError(
        error instanceof Error
          ? error.message
          : "Unable to reach the AI Health Assistant right now."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(message);
  }

  function handleSuggestionKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    prompt: string
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setMessage(prompt);
      setFormError(null);
      textareaRef.current?.focus();
    }
  }

  function handleRetry() {
    if (lastSubmitted && !isLoading) {
      void ask(lastSubmitted);
    }
  }

  const revealInitial = reduceMotion ? false : { opacity: 0, y: 18 };
  const revealTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.45, ease: "easeOut" as const };
  const swapTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.3, ease: "easeOut" as const };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <motion.div
        initial={revealInitial}
        animate={{ opacity: 1, y: 0 }}
        transition={revealTransition}
        className="border-b border-border pb-8"
      >
        <h1 className="flex items-center gap-2.5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          <Bot className="size-7 shrink-0 text-brand-700" aria-hidden="true" />
          AI Health Assistant
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-pretty text-muted-foreground">
          Share symptoms or a health-related question for general educational
          guidance and a suggested department or specialist focus from the
          WeCare backend. This assistant is not a medical diagnosis tool.
        </p>
      </motion.div>

      <motion.div
        role="note"
        aria-label="Medical disclaimer"
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={revealTransition}
        className="mt-6 flex items-start gap-3 rounded-panel border border-clay-200 bg-clay-50 px-4 py-3.5 text-sm leading-6 text-clay-900"
      >
        <ShieldAlert
          className="mt-0.5 size-5 shrink-0 text-clay-700"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold tracking-wide uppercase">
            Medical disclaimer
          </p>
          <p className="mt-1 text-clay-900/85">{STANDING_DISCLAIMER}</p>
        </div>
      </motion.div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
        <div className="min-w-0">
          <motion.form
            onSubmit={handleSubmit}
            noValidate
            aria-busy={isLoading}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={revealTransition}
            className="rounded-panel border border-border bg-card p-5 sm:p-6"
          >
            <div className="flex items-start gap-3 border-b border-border pb-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
                <HeartPulse className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Tell us what you are experiencing
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  Include your symptoms, how long they have lasted, and any
                  context you think is relevant.
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-2">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="ai-health-message">
                  Symptoms or health question
                </Label>
                <span className="font-mono text-xs text-muted-foreground">
                  {message.length}/2000
                </span>
              </div>
              <Textarea
                ref={textareaRef}
                id="ai-health-message"
                name="message"
                rows={5}
                maxLength={2000}
                placeholder="For example: I have had a sore throat and fever for three days..."
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  if (formError) {
                    setFormError(null);
                  }
                }}
                disabled={isLoading}
                aria-invalid={Boolean(formError) || undefined}
                aria-describedby={
                  formError ? "ai-health-form-error" : "ai-health-hint"
                }
                className="min-h-32 resize-y"
              />
              <p
                id="ai-health-hint"
                className="text-xs leading-5 text-muted-foreground"
              >
                Use 2 to 2000 characters. Avoid sharing unnecessary sensitive
                personal identifiers.
              </p>
            </div>

            <div className="mt-4">
              <p className="text-xs font-medium text-muted-foreground">
                Try a sample question
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <motion.button
                    key={suggestion.label}
                    type="button"
                    onClick={() => {
                      setMessage(suggestion.prompt);
                      setFormError(null);
                      textareaRef.current?.focus();
                    }}
                    onKeyDown={(event) =>
                      handleSuggestionKeyDown(event, suggestion.prompt)
                    }
                    whileHover={
                      reduceMotion ? undefined : { y: -2 }
                    }
                    whileTap={
                      reduceMotion ? undefined : { scale: 0.97 }
                    }
                    disabled={isLoading}
                    className="rounded-control border border-border bg-background px-3 py-2 text-left text-xs font-medium text-muted-foreground transition-colors outline-none hover:border-brand-300 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {suggestion.label}
                  </motion.button>
                ))}
              </div>
            </div>

            {formError ? (
              <p
                id="ai-health-form-error"
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-control border border-destructive/25 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive"
              >
                <CircleAlert
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{formError}</span>
              </p>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <p className="max-w-sm text-xs leading-5 text-muted-foreground">
                Responses come from WeCare-Server&apos;s AI endpoint and are for
                general education only. This assistant does not diagnose
                conditions.
              </p>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Send className="size-4" aria-hidden="true" />
                )}
                {isLoading ? "Reviewing your question..." : "Get general guidance"}
              </Button>
            </div>
          </motion.form>

          <div className="mt-6" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              {isLoading ? (
                <motion.div
                  key="ai-loading"
                  role="status"
                  initial={
                    reduceMotion ? false : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={swapTransition}
                  className="rounded-panel border border-border bg-card p-5 sm:p-6"
                >
                  <div className="flex items-start gap-3">
                    <motion.span
                      animate={
                        reduceMotion
                          ? undefined
                          : {
                              rotate: [0, 5, -5, 0],
                              scale: [1, 1.04, 1],
                            }
                      }
                      transition={
                        reduceMotion
                          ? undefined
                          : {
                              duration: 2.2,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }
                      }
                      className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700"
                    >
                      <Bot className="size-5" aria-hidden="true" />
                    </motion.span>
                    <div>
                      <h2 className="text-base font-semibold tracking-tight">
                        Reviewing your question
                      </h2>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        The assistant is preparing general guidance from
                        WeCare-Server. A suggested department or specialist
                        focus will appear when it is ready.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-2.5" aria-hidden="true">
                    <div className="h-3 w-11/12 animate-pulse rounded-full bg-muted" />
                    <div className="h-3 w-4/5 animate-pulse rounded-full bg-muted" />
                    <div className="h-3 w-2/3 animate-pulse rounded-full bg-muted" />
                    <div className="mt-2 h-20 animate-pulse rounded-panel bg-muted" />
                  </div>
                </motion.div>
              ) : requestError ? (
                <motion.div
                  key="ai-error"
                  initial={
                    reduceMotion ? false : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={swapTransition}
                  className="rounded-panel border border-border bg-card p-5 sm:p-6"
                >
                  <Alert variant="destructive">
                    <CircleAlert aria-hidden="true" />
                    <AlertTitle>Unable to get guidance</AlertTitle>
                    <AlertDescription>{requestError}</AlertDescription>
                  </Alert>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      onClick={handleRetry}
                      disabled={!lastSubmitted || isLoading}
                    >
                      <RotateCcw className="size-4" aria-hidden="true" />
                      Try again
                    </Button>
                    <Button asChild variant="outline">
                      <Link href="/contact">Contact support</Link>
                    </Button>
                  </div>
                </motion.div>
              ) : currentTurn ? (
                <motion.div
                  key={currentTurn.id}
                  initial={
                    reduceMotion ? false : { opacity: 0, y: 14 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={swapTransition}
                >
                  <AssistantResponseCard turn={currentTurn} />
                </motion.div>
              ) : (
                <motion.div
                  key="ai-empty"
                  initial={
                    reduceMotion ? false : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={swapTransition}
                  className="rounded-panel border border-dashed border-border bg-card px-5 py-10 text-center"
                >
                  <span className="mx-auto flex size-12 items-center justify-center rounded-panel border border-border bg-background text-brand-700">
                    <Bot className="size-6" aria-hidden="true" />
                  </span>
                  <p className="mt-4 font-semibold">No question yet</p>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                    Share symptoms or a health question above. General guidance
                    and any department or specialist recommendation will appear
                    here.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {earlierTurns.length > 0 ? (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={revealTransition}
              className="mt-6"
            >
              <h2 className="text-lg font-semibold tracking-tight">
                Earlier questions
              </h2>
              <ul className="mt-3 grid gap-2.5">
                {earlierTurns.map((turn) => (
                  <li
                    key={turn.id}
                    className="rounded-panel border border-border bg-card p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-medium leading-6">
                        {turn.question}
                      </p>
                      <UrgencyBadge urgency={turn.result.urgency} />
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
                      {turn.result.summary || "No summary available."}
                    </p>
                    {turn.result.recommendedDepartment ||
                    turn.result.recommendedSpecialist ? (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Suggested:{" "}
                        {[
                          turn.result.recommendedDepartment,
                          turn.result.recommendedSpecialist,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </motion.div>
          ) : null}
        </div>

        <aside className="flex flex-col gap-5">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              ...revealTransition,
              delay: reduceMotion ? 0 : 0.08,
            }}
            className="rounded-panel border border-border bg-card p-5"
          >
            <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight">
              <Info className="size-4 text-brand-700" aria-hidden="true" />
              How this works
            </h2>
            <ul className="mt-3 grid gap-2.5 text-sm leading-6 text-muted-foreground">
              <li className="flex gap-2">
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-600"
                  aria-hidden="true"
                />
                Describe symptoms and how long they have lasted.
              </li>
              <li className="flex gap-2">
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-600"
                  aria-hidden="true"
                />
                Receive general educational guidance from WeCare-Server.
              </li>
              <li className="flex gap-2">
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-600"
                  aria-hidden="true"
                />
                Use any suggested department or specialist focus to find care.
              </li>
            </ul>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              ...revealTransition,
              delay: reduceMotion ? 0 : 0.16,
            }}
            className="rounded-panel border border-clay-200 bg-clay-50 p-5 text-clay-900"
          >
            <ShieldAlert
              className="size-5 text-clay-700"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold tracking-tight">
              Emergencies need immediate human help
            </h2>
            <p className="mt-2 text-sm leading-6 text-clay-900/85">
              This assistant cannot provide emergency care and is not a
              substitute for professional evaluation. If you think you may be
              experiencing a medical emergency, contact your local emergency
              services immediately.
            </p>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              ...revealTransition,
              delay: reduceMotion ? 0 : 0.24,
            }}
            className="rounded-panel border border-border bg-card p-5"
          >
            <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight">
              <ShieldCheck
                className="size-4 text-brand-700"
                aria-hidden="true"
              />
              What this assistant is not
            </h2>
            <ul className="mt-3 grid gap-2.5 text-sm leading-6 text-muted-foreground">
              <li className="flex gap-2">
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-muted-foreground/50"
                  aria-hidden="true"
                />
                Not a medical diagnosis tool.
              </li>
              <li className="flex gap-2">
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-muted-foreground/50"
                  aria-hidden="true"
                />
                Not a prescription or treatment plan service.
              </li>
              <li className="flex gap-2">
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-muted-foreground/50"
                  aria-hidden="true"
                />
                Not a replacement for a qualified healthcare professional.
              </li>
            </ul>
          </motion.div>
        </aside>
      </div>
    </section>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bot,
  Loader2,
  Send,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  workspaceService,
  type AiAssistantResult,
} from "@/lib/api/services/workspace.service";

const SUGGESTIONS = [
  "I have had a mild headache and runny nose for two days.",
  "I feel chest tightness when climbing stairs. Who should I consult?",
  "My child has a fever and a sore throat. Which department is right?",
];

export function AiHealthAssistant() {
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiAssistantResult | null>(null);
  const [history, setHistory] = useState<
    Array<{ question: string; result: AiAssistantResult }>
  >([]);

  async function ask(question: string) {
    const trimmed = question.trim();
    if (trimmed.length < 2) {
      toast.error("Describe your symptoms or question first.");
      return;
    }
    setIsLoading(true);
    setError(null);
    const response = await workspaceService.aiAssistant(trimmed);
    if (response.success) {
      setResult(response.data);
      setHistory((previous) => [
        { question: trimmed, result: response.data },
        ...previous,
      ]);
      setMessage("");
      toast.success("Guidance ready.");
    } else {
      setError(
        response.error.message ||
          "The AI Health Assistant is temporarily unavailable."
      );
    }
    setIsLoading(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(message);
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="border-b border-border pb-8">
        <p className="font-mono text-xs font-medium text-muted-foreground">
          WeCare AI Health Assistant
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
          Describe how you feel
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
          Get preliminary triage guidance and a recommended medical department.
          This assistant does not diagnose or replace professional care.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 rounded-panel border border-border bg-card p-5"
      >
        <label htmlFor="ai-message" className="text-sm font-medium">
          Your symptoms or health question
        </label>
        <Textarea
          id="ai-message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="e.g. I have had a sore throat and fever for three days..."
          className="mt-2 min-h-28"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setMessage(suggestion)}
                className="rounded-control border border-border bg-background px-2.5 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:border-brand-300 hover:text-foreground"
              >
                {suggestion}
              </button>
            ))}
          </div>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
            {isLoading ? "Thinking..." : "Ask assistant"}
          </Button>
        </div>
      </form>

      {error ? (
        <div className="mt-5">
          <Alert variant="destructive">
            <ShieldAlert aria-hidden="true" />
            <AlertTitle>Assistant unavailable</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </div>
      ) : null}

      {result ? (
        <div className="mt-6 rounded-panel border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Bot className="size-5 text-brand-700" aria-hidden="true" />
              <h2 className="text-lg font-semibold tracking-tight">
                Preliminary guidance
              </h2>
            </div>
            <Badge variant="outline" className="capitalize">
              {result.urgency.replace("_", " ")}
            </Badge>
          </div>

          <p className="mt-4 text-sm leading-7">{result.summary}</p>

          {result.guidance.length > 0 ? (
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
              {result.guidance.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : null}

          {result.redFlags.length > 0 ? (
            <div className="mt-4 rounded-control border border-destructive/25 bg-destructive/5 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-destructive">
                <AlertTriangle className="size-4" aria-hidden="true" />
                Warning signs
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground">
                {result.redFlags.map((flag, index) => (
                  <li key={index}>{flag}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {result.recommendedDepartment || result.recommendedSpecialist ? (
            <div className="mt-4 flex flex-wrap gap-3 border-t border-border pt-4 text-sm">
              <span className="flex items-center gap-2">
                <Stethoscope className="size-4 text-brand-700" aria-hidden="true" />
                <span className="text-muted-foreground">Recommended department:</span>
                <span className="font-medium">
                  {result.recommendedDepartment ?? "General Medicine"}
                </span>
              </span>
              {result.recommendedSpecialist ? (
                <span>
                  <span className="text-muted-foreground">Specialist focus:</span>{" "}
                  <span className="font-medium">{result.recommendedSpecialist}</span>
                </span>
              ) : null}
            </div>
          ) : null}

          <p className="mt-4 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
            {result.disclaimer}
          </p>
        </div>
      ) : null}

      {history.length > 1 ? (
        <div className="mt-6">
          <h2 className="text-sm font-semibold">Earlier questions</h2>
          <ul className="mt-2 grid gap-2">
            {history.slice(1).map((entry, index) => (
              <li
                key={index}
                className="rounded-panel border border-border bg-card p-4 text-sm"
              >
                <p className="font-medium">{entry.question}</p>
                <p className="mt-1 text-muted-foreground">
                  {entry.result.summary}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

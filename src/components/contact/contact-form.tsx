"use client";

import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Loader2,
  Send,
} from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SupportTicketSubmission } from "@/lib/api/services/support.service";
import { supportService } from "@/lib/api/services/support.service";
import {
  validateContactForm,
  type ContactFormErrors,
  type ContactFormField,
  type ContactFormValues,
} from "@/lib/contact-validation";

const EMPTY_FORM: ContactFormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export function ContactForm() {
  const [form, setForm] = useState<ContactFormValues>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<ContactFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submission, setSubmission] =
    useState<SupportTicketSubmission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function clearFieldError(field: ContactFormField) {
    setFieldErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }

      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function updateField<K extends ContactFormField>(
    field: K,
    value: ContactFormValues[K]
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
    clearFieldError(field);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const errors = validateContactForm(form);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setFormError("Please fix the highlighted fields and try again.");
      return;
    }

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await supportService.submit({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });

      if (!result.success) {
        setFormError(
          result.error.message ||
            "Unable to submit your support request. Please try again."
        );
        return;
      }

      setSubmission(result.data);
      setForm(EMPTY_FORM);
      setFieldErrors({});
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to submit your support request. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submission) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-start gap-4 rounded-panel border border-brand-200 bg-brand-50 p-5 text-brand-900"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 size-5 shrink-0 text-brand-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">Support request submitted</p>
            <p className="mt-1 text-sm leading-6 text-brand-800">
              {submission.message} Your ticket number is{" "}
              <span className="font-mono font-semibold">
                {submission.ticket.ticketNumber}
              </span>
              .
            </p>
            <p className="mt-2 text-xs leading-5 text-brand-800/80">
              Keep this ticket number for follow-up. The request is stored with
              the email address you provided.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setSubmission(null)}
        >
          Send another request
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isSubmitting}
      className="grid gap-5"
    >
      <FormAlert
        title="Unable to submit support request"
        message={formError}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="contact-name">Name</Label>
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            maxLength={100}
            placeholder="Alex Morgan"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={
              fieldErrors.name ? "contact-name-error" : undefined
            }
          />
          {fieldErrors.name ? (
            <p id="contact-name-error" className="text-sm text-destructive">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="contact-email">Email</Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            placeholder="you@example.com"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? "contact-email-error" : undefined
            }
          />
          {fieldErrors.email ? (
            <p id="contact-email-error" className="text-sm text-destructive">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="contact-subject">Subject</Label>
        <Input
          id="contact-subject"
          name="subject"
          maxLength={200}
          placeholder="How can we help?"
          value={form.subject}
          onChange={(event) => updateField("subject", event.target.value)}
          disabled={isSubmitting}
          aria-invalid={Boolean(fieldErrors.subject)}
          aria-describedby={
            fieldErrors.subject ? "contact-subject-error" : undefined
          }
        />
        {fieldErrors.subject ? (
          <p id="contact-subject-error" className="text-sm text-destructive">
            {fieldErrors.subject}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="contact-message">Message</Label>
          <span className="font-mono text-xs text-muted-foreground">
            {form.message.length}/5000
          </span>
        </div>
        <Textarea
          id="contact-message"
          name="message"
          rows={6}
          maxLength={5000}
          placeholder="Tell us what happened and what you need help with."
          value={form.message}
          onChange={(event) => updateField("message", event.target.value)}
          disabled={isSubmitting}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={
            fieldErrors.message ? "contact-message-error" : undefined
          }
        />
        {fieldErrors.message ? (
          <p id="contact-message-error" className="text-sm text-destructive">
            {fieldErrors.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <p className="max-w-sm text-xs leading-5 text-muted-foreground">
          Do not use this form for medical emergencies. Share only the details
          needed to resolve your request.
        </p>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="size-4" aria-hidden="true" />
          )}
          {isSubmitting ? "Submitting request..." : "Submit support request"}
        </Button>
      </div>
    </form>
  );
}

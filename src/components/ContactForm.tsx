"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

const FORM_ENDPOINT =
  process.env.NEXT_PUBLIC_HL_WEBHOOK_URL || "HL_WEBHOOK_URL_PLACEHOLDER";

const PROGRAM_OPTIONS = [
  "Gym Membership / Free Trial",
  "Group Fitness Classes",
  "Personal Training",
  "Parisi Speed School",
  "General Question",
] as const;

type Attribution = {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  fbclid: string;
};

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  programInterest: string;
  message: string;
  marketingConsent: boolean;
  transactionalConsent: boolean;
};

type FieldErrors = Partial<
  Record<"firstName" | "lastName" | "email" | "phone" | "programInterest" | "message", string>
>;

const initialState: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  programInterest: "Gym Membership / Free Trial",
  message: "",
  marketingConsent: false,
  transactionalConsent: false,
};

const emptyAttribution: Attribution = {
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_content: "",
  fbclid: "",
};

function readAttribution(): Attribution {
  if (typeof window === "undefined") return emptyAttribution;
  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get("utm_source") || "",
    utm_medium: params.get("utm_medium") || "",
    utm_campaign: params.get("utm_campaign") || "",
    utm_content: params.get("utm_content") || "",
    fbclid: params.get("fbclid") || "",
  };
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function trackLead() {
  if (typeof window === "undefined") return;
  const fbq = (
    window as Window & {
      fbq?: (...args: unknown[]) => void;
    }
  ).fbq;
  if (typeof fbq === "function") {
    fbq("track", "Lead");
  }
}

export default function ContactForm() {
  const [form, setForm] = useState<FormState>(initialState);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key in fieldErrors) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key as keyof FieldErrors];
        return next;
      });
    }
  }

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();
    const message = form.message.trim();
    const wantsSms = form.marketingConsent || form.transactionalConsent;

    if (!firstName) errors.firstName = "Please enter your first name.";
    if (!lastName) errors.lastName = "Please enter your last name.";
    if (!email) errors.email = "Please enter your email address.";
    else if (!isValidEmail(email)) errors.email = "Please enter a valid email address.";
    if (!form.programInterest) {
      errors.programInterest = "Please select a program interest.";
    }
    if (!message) errors.message = "Please tell us how we can help.";
    if (wantsSms && !phone) {
      errors.phone = "Please provide a phone number to receive text messages.";
    }

    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    if (!FORM_ENDPOINT || FORM_ENDPOINT === "HL_WEBHOOK_URL_PLACEHOLDER") {
      setSubmitError(
        "Something went wrong sending your message. Please call 215-675-4535 or email info@horshamathletic.com."
      );
      return;
    }

    setSubmitting(true);

    const attribution = readAttribution();
    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      programInterest: form.programInterest,
      message: form.message.trim(),
      marketingConsent: form.marketingConsent,
      transactionalConsent: form.transactionalConsent,
      utm_source: attribution.utm_source || null,
      utm_medium: attribution.utm_medium || null,
      utm_campaign: attribution.utm_campaign || null,
      utm_content: attribution.utm_content || null,
      fbclid: attribution.fbclid || null,
      source: "HAC Meta Trial Ad",
    };

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      trackLead();
      setSuccess(true);
      setForm(initialState);
      setFieldErrors({});
    } catch {
      setSubmitError(
        "Something went wrong sending your message. Please call 215-675-4535 or email info@horshamathletic.com."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div
        className="rounded-xl border border-gold/40 bg-white px-6 py-10 text-center shadow-[0_10px_30px_rgba(0,0,0,0.04)]"
        role="status"
      >
        <p className="font-display text-2xl tracking-[0.08em] text-ink uppercase">
          You&apos;re In
        </p>
        <p className="mt-4 text-base text-slate/80">
          You&apos;re in! Our team will reach out shortly to schedule your first
          visit.
        </p>
        <button
          type="button"
          className="mt-6 text-sm font-semibold tracking-[0.12em] text-gold-deep uppercase hover:text-ink"
          onClick={() => setSuccess(false)}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-black/5 bg-surface/70 p-6 shadow-[0_10px_30px_rgba(0,0,0,0.04)] sm:p-8"
      noValidate
    >
      <div className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="firstName"
              className="mb-2 block text-xs font-semibold tracking-[0.16em] text-ink uppercase"
            >
              FIRST NAME
            </label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              required
              autoComplete="given-name"
              placeholder="John"
              value={form.firstName}
              onChange={(e) => updateField("firstName", e.target.value)}
              aria-invalid={fieldErrors.firstName ? true : undefined}
              aria-describedby={fieldErrors.firstName ? "firstName-error" : undefined}
              className="w-full rounded-lg border border-black/10 bg-cream px-4 py-3.5 text-base text-ink placeholder:text-muted/70"
            />
            {fieldErrors.firstName ? (
              <p id="firstName-error" className="mt-2 text-sm text-red-700" role="alert">
                {fieldErrors.firstName}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="lastName"
              className="mb-2 block text-xs font-semibold tracking-[0.16em] text-ink uppercase"
            >
              LAST NAME
            </label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              required
              autoComplete="family-name"
              placeholder="Doe"
              value={form.lastName}
              onChange={(e) => updateField("lastName", e.target.value)}
              aria-invalid={fieldErrors.lastName ? true : undefined}
              aria-describedby={fieldErrors.lastName ? "lastName-error" : undefined}
              className="w-full rounded-lg border border-black/10 bg-cream px-4 py-3.5 text-base text-ink placeholder:text-muted/70"
            />
            {fieldErrors.lastName ? (
              <p id="lastName-error" className="mt-2 text-sm text-red-700" role="alert">
                {fieldErrors.lastName}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-xs font-semibold tracking-[0.16em] text-ink uppercase"
          >
            EMAIL ADDRESS
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="john@example.com"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
            className="w-full rounded-lg border border-black/10 bg-cream px-4 py-3.5 text-base text-ink placeholder:text-muted/70"
          />
          {fieldErrors.email ? (
            <p id="email-error" className="mt-2 text-sm text-red-700" role="alert">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="phone"
            className="mb-2 block text-xs font-semibold tracking-[0.16em] text-ink uppercase"
          >
            PHONE NUMBER (OPTIONAL)
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+1 (555) 000-0000"
            value={form.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            aria-invalid={fieldErrors.phone ? true : undefined}
            aria-describedby={fieldErrors.phone ? "phone-error" : undefined}
            className="w-full rounded-lg border border-black/10 bg-cream px-4 py-3.5 text-base text-ink placeholder:text-muted/70"
          />
          {fieldErrors.phone ? (
            <p id="phone-error" className="mt-2 text-sm text-red-700" role="alert">
              {fieldErrors.phone}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="programInterest"
            className="mb-2 block text-xs font-semibold tracking-[0.16em] text-ink uppercase"
          >
            PROGRAM INTEREST
          </label>
          <select
            id="programInterest"
            name="programInterest"
            required
            value={form.programInterest}
            onChange={(e) => updateField("programInterest", e.target.value)}
            aria-invalid={fieldErrors.programInterest ? true : undefined}
            aria-describedby={
              fieldErrors.programInterest ? "programInterest-error" : undefined
            }
            className="w-full rounded-lg border border-black/10 bg-cream px-4 py-3.5 text-base text-ink"
          >
            {PROGRAM_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {fieldErrors.programInterest ? (
            <p
              id="programInterest-error"
              className="mt-2 text-sm text-red-700"
              role="alert"
            >
              {fieldErrors.programInterest}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="message"
            className="mb-2 block text-xs font-semibold tracking-[0.16em] text-ink uppercase"
          >
            HOW CAN WE HELP?
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={5}
            placeholder="Tell us about your fitness goals or which program you're interested in..."
            value={form.message}
            onChange={(e) => updateField("message", e.target.value)}
            aria-invalid={fieldErrors.message ? true : undefined}
            aria-describedby={fieldErrors.message ? "message-error" : undefined}
            className="w-full resize-y rounded-lg border border-black/10 bg-cream px-4 py-3.5 text-base text-ink placeholder:text-muted/70"
          />
          {fieldErrors.message ? (
            <p id="message-error" className="mt-2 text-sm text-red-700" role="alert">
              {fieldErrors.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-7 space-y-4">
        <div className="rounded-xl border border-black/10 bg-white p-4 sm:p-5">
          <label className="flex cursor-pointer gap-3">
            <input
              type="checkbox"
              name="marketingConsent"
              checked={form.marketingConsent}
              onChange={(e) => updateField("marketingConsent", e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 rounded border-black/30 text-gold accent-gold"
            />
            <span className="text-sm leading-relaxed text-slate/90">
              <strong>Marketing Updates:</strong> I consent to receive recurring
              automated promotional and personalized marketing text messages
              (e.g. SMS/MMS) from{" "}
              <strong>Newtown Racquetball INC DBA Horsham Athletic Club</strong>{" "}
              at the number provided. Message and data rates may apply. Message
              frequency varies. Reply STOP to cancel at any time. Reply HELP for
              help. My consent is not a condition of any purchase.
            </span>
          </label>
        </div>

        <div className="rounded-xl border border-black/10 bg-white p-4 sm:p-5">
          <label className="flex cursor-pointer gap-3">
            <input
              type="checkbox"
              name="transactionalConsent"
              checked={form.transactionalConsent}
              onChange={(e) =>
                updateField("transactionalConsent", e.target.checked)
              }
              className="mt-1 h-5 w-5 shrink-0 rounded border-black/30 text-gold accent-gold"
            />
            <span className="text-sm leading-relaxed text-slate/90">
              <strong>Transactional Updates:</strong> I consent to receive
              non-marketing text messages related to my account, membership
              updates, and facility alerts from{" "}
              <strong>Newtown Racquetball INC DBA Horsham Athletic Club</strong>.
              Message and data rates may apply. Message frequency varies. Reply
              STOP to cancel at any time. Reply HELP for help. My consent is not
              a condition of any purchase.
            </span>
          </label>
        </div>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-muted">
        View our{" "}
        <Link href="/privacy" className="underline hover:text-ink">
          Privacy Policy
        </Link>
        ,{" "}
        <Link href="/terms" className="underline hover:text-ink">
          Terms of Service
        </Link>
        , and{" "}
        <Link href="/sms-terms" className="underline hover:text-ink">
          SMS Terms & Conditions
        </Link>
        .
      </p>

      {submitError ? (
        <p className="mt-4 text-sm text-red-700" role="alert">
          {submitError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 w-full bg-ink px-6 py-4 text-sm font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-gold hover:text-ink disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {submitting ? "Sending..." : "Start Your Free Trial"}
      </button>
    </form>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  Check,
  CheckCircle2,
  Info,
  MessageSquareText,
  Star,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonStyles } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import { services } from "@/lib/demo-data";
import { useDemo } from "@/lib/store";
import {
  cn,
  formatDate,
  getFeedbackForBooking,
} from "@/lib/utils";

const ratingLabels: Record<number, string> = {
  1: "1 / 5 — Needs improvement",
  2: "2 / 5 — Below expectations",
  3: "3 / 5 — Okay",
  4: "4 / 5 — Good visit",
  5: "5 / 5 — Very satisfied",
};

const feedbackChips = [
  "On time",
  "Thorough work",
  "Clean finish",
  "Helpful care tips",
  "Minimal mess",
];

export default function FeedbackPage() {
  const params = useParams();
  const bookingId =
    typeof params.bookingId === "string"
      ? params.bookingId
      : params.bookingId?.[0];
  const { customer, dispatch } = useDemo();
  const booking = customer.bookings.find((item) => item.id === bookingId);
  const service = booking
    ? services.find((item) => item.id === booking.serviceId)
    : undefined;
  const existingFeedback = booking
    ? getFeedbackForBooking(customer.feedback, booking.id)
    : undefined;

  const [rating, setRating] = useState(existingFeedback?.rating ?? 0);
  const [tags, setTags] = useState<string[]>(existingFeedback?.tags ?? []);
  const [comment, setComment] = useState(existingFeedback?.comment ?? "");
  const [editMode, setEditMode] = useState<boolean | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [error, setError] = useState("");
  const editing = editMode ?? !existingFeedback;
  const starRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function moveRating(delta: number) {
    const base = rating > 0 ? rating : delta > 0 ? 0 : 6;
    const next = Math.min(5, Math.max(1, base + delta));
    setRating(next);
    setError("");
    starRefs.current[next - 1]?.focus();
  }

  function handleRatingKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        event.preventDefault();
        moveRating(1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        event.preventDefault();
        moveRating(-1);
        break;
      case "Home":
        event.preventDefault();
        setRating(1);
        setError("");
        starRefs.current[0]?.focus();
        break;
      case "End":
        event.preventDefault();
        setRating(5);
        setError("");
        starRefs.current[4]?.focus();
        break;
      default:
        break;
    }
  }

  if (!booking || !service) {
    return (
      <div className="px-5 pt-10">
        <PageHeader
          eyebrow="Feedback"
          title="Service not found"
          subtitle="This demo booking is not part of the selected customer profile."
          backHref="/services"
        />
        <Link
          href="/services"
          className={buttonStyles("primary") + " mt-5"}
        >
          Back to My Services
        </Link>
      </div>
    );
  }

  const activeBookingId = booking.id;

  function toggleTag(tag: string) {
    setTags((previous) =>
      previous.includes(tag)
        ? previous.filter((item) => item !== tag)
        : [...previous, tag],
    );
  }

  function startEditing() {
    setRating(existingFeedback?.rating ?? 0);
    setTags(existingFeedback?.tags ?? []);
    setComment(existingFeedback?.comment ?? "");
    setError("");
    setJustSaved(false);
    setEditMode(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating < 1) {
      setError("Choose a rating before submitting. Your feedback is optional.");
      return;
    }

    dispatch({
      type: "SAVE_FEEDBACK",
      feedback: {
        id: existingFeedback?.id ?? `fb-${activeBookingId}`,
        bookingId: activeBookingId,
        rating,
        tags,
        comment: comment.trim(),
        submittedAt: existingFeedback?.submittedAt ?? "",
      },
    });
    setError("");
    setJustSaved(true);
    setEditMode(false);
  }

  return (
    <div className="pb-10">
      <PageHeader
        eyebrow="Optional feedback"
        title="Service Feedback"
        subtitle={`${service.name} • ${formatDate(booking.completedOn)}`}
        backHref="/services"
      />

      <div className="mt-5 px-5">
        <div className="flex items-center gap-3 rounded-[22px] border border-line bg-paper p-3.5">
          <div className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-2xl bg-mist">
            <Image
              src={service.image}
              alt=""
              fill
              sizes="68px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <StatusPill tone="success">
              <CheckCircle2 size={9} aria-hidden="true" />
              Completed
            </StatusPill>
            <h2 className="mt-1.5 text-[14px] font-extrabold leading-[18px] text-ink">
              {service.name}
            </h2>
            <p className="mt-1 text-[10px] font-medium text-muted">
              {formatDate(booking.completedOn)}
            </p>
          </div>
        </div>
      </div>

      {justSaved && !editing && existingFeedback ? (
        <section
          aria-live="polite"
          className="mx-5 mt-5 rounded-[24px] border border-[#cfe4dc] bg-[#edf7f3] p-5 text-center"
        >
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-success">
            <CheckCircle2 size={28} aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-[18px] font-extrabold text-ink">
            Thank you for your feedback
          </h2>
          <p className="mt-1 text-[11px] leading-5 text-muted">
            Your rating helps tailor future care tips and maintenance reminders
            for your home.
          </p>
          <p className="mt-2 text-[10px] leading-4 text-muted">
            Saved in this browser demo. No feedback was sent to Urban Company or
            a service professional.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <Link href="/" className={buttonStyles("primary")}>
              Back to Home
            </Link>
            <Link href="/services" className={buttonStyles("secondary")}>
              View My Services
            </Link>
            <button
              type="button"
              onClick={startEditing}
              className="w-full text-center text-[10px] font-bold text-muted"
            >
              Edit feedback
            </button>
          </div>
        </section>
      ) : !editing && existingFeedback ? (
        <div className="mt-5 px-5">
          <div className="rounded-[24px] border border-line bg-paper p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-muted">
                  Your submitted feedback
                </p>
                <div className="mt-2 flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      size={18}
                      className={
                        index < existingFeedback.rating
                          ? "fill-[#b68532] text-[#b68532]"
                          : "text-line"
                      }
                      aria-hidden="true"
                    />
                  ))}
                  <span className="ml-1 text-[11px] font-bold text-ink">
                    {existingFeedback.rating}/5
                  </span>
                </div>
              </div>
              <StatusPill tone="neutral">
                {formatDate(existingFeedback.submittedAt.slice(0, 10))}
              </StatusPill>
            </div>

            {existingFeedback.tags.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {existingFeedback.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-line bg-mist px-2.5 py-1.5 text-[9px] font-bold text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}

            {existingFeedback.comment ? (
              <div className="mt-4 rounded-2xl bg-mist px-3.5 py-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.11em] text-ink-soft">
                  Your note
                </p>
                <p className="mt-1 text-[11px] leading-[17px] text-ink-soft">
                  {existingFeedback.comment}
                </p>
              </div>
            ) : (
              <p className="mt-4 text-[10px] italic text-ink-soft">
                No written note was added.
              </p>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link
              href="/services"
              className={buttonStyles("secondary")}
            >
              My Services
            </Link>
            <Button onClick={startEditing}>
              <MessageSquareText size={14} aria-hidden="true" />
              Edit feedback
            </Button>
          </div>

          <p className="mt-4 text-center text-[9px] leading-4 text-ink-soft">
            Feedback is stored only in this browser demo. There is no reward or
            incentive for a particular rating.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-5 px-5">
          <div className="rounded-[24px] border border-line bg-paper p-4">
            <label className="block text-[11px] font-extrabold text-ink">
              How was the service?
            </label>
            <div
              className="mt-3 flex items-center gap-1.5"
              role="radiogroup"
              aria-label="Service rating"
              onKeyDown={handleRatingKeyDown}
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  ref={(node) => {
                    starRefs.current[value - 1] = node;
                  }}
                  type="button"
                  role="radio"
                  onClick={() => {
                    setRating(value);
                    setError("");
                  }}
                  aria-label={`${value} out of 5 stars`}
                  aria-checked={rating === value}
                  tabIndex={
                    value === rating || (rating === 0 && value === 1) ? 0 : -1
                  }
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-full border transition-colors",
                    value <= rating
                      ? "border-[#e2cba2] bg-[#f8f0df] text-[#b68532]"
                      : "border-line bg-mist text-ink-soft hover:text-ink",
                  )}
                >
                  <Star
                    size={19}
                    fill={value <= rating ? "currentColor" : "none"}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
            <p className="mt-2 min-h-4 text-[10px] font-semibold text-muted">
              {rating > 0
                ? ratingLabels[rating]
                : "Choose one rating. A written note is optional."}
            </p>
          </div>

          <div className="rounded-[24px] border border-line bg-paper p-4">
            <p className="text-[11px] font-extrabold text-ink">
              What went well?
            </p>
            <p className="mt-1 text-[10px] leading-4 text-muted">
              Optional. Choose any that apply.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {feedbackChips.map((tag) => {
                const active = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-full border px-3 py-2 text-[10px] font-bold transition-colors",
                      active
                        ? "border-teal bg-teal-soft text-teal-dark"
                        : "border-line bg-mist text-muted hover:border-muted-soft",
                    )}
                  >
                    {active ? (
                      <Check
                        size={10}
                        className="mr-1 inline"
                        strokeWidth={3}
                        aria-hidden="true"
                      />
                    ) : null}
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-[24px] border border-line bg-paper p-4">
            <label
              htmlFor="feedback-note"
              className="text-[11px] font-extrabold text-ink"
            >
              Anything else to share? (optional)
            </label>
            <textarea
              id="feedback-note"
              value={comment}
              onChange={(event) => setComment(event.target.value.slice(0, 500))}
              rows={4}
              placeholder="Share what stood out or what could be better..."
              className="mt-2 w-full resize-none rounded-2xl border border-line bg-mist px-3.5 py-3 text-[12px] leading-5 text-ink outline-none focus:border-teal"
            />
            <p className="mt-1 text-right text-[9px] text-ink-soft">
              {comment.length}/500
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl bg-mist px-3.5 py-3 text-[10px] leading-[15px] text-ink-soft">
            <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>
              Feedback is stored locally for this demo. It is not sent to Urban
              Company, a professional or a real customer account.
            </p>
          </div>

          {error ? (
            <p role="alert" className="text-[11px] font-semibold text-danger">
              {error}
            </p>
          ) : null}

          <Button type="submit" className="w-full">
            Submit feedback
          </Button>
          {existingFeedback ? (
            <button
              type="button"
              onClick={() => setEditMode(false)}
              className="w-full text-center text-[10px] font-bold text-muted"
            >
              Cancel editing
            </button>
          ) : null}
        </form>
      )}
    </div>
  );
}

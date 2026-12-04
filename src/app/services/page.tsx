"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  MessageSquareText,
  Star,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ServiceThumbnail } from "@/components/services/service-visual";
import { buttonStyles } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import { services } from "@/lib/demo-data";
import { useDemo } from "@/lib/store";
import {
  formatDate,
  getFeedbackForBooking,
  sortBookings,
} from "@/lib/utils";

type Filter = "all" | "pending" | "reviewed";

export default function MyServicesPage() {
  const { customer } = useDemo();
  const [filter, setFilter] = useState<Filter>("all");
  const bookings = sortBookings(customer.bookings);
  const pendingCount = bookings.filter(
    (booking) => !getFeedbackForBooking(customer.feedback, booking.id),
  ).length;
  const reviewedCount = bookings.length - pendingCount;
  const visibleBookings = bookings.filter((booking) => {
    const hasFeedback = Boolean(
      getFeedbackForBooking(customer.feedback, booking.id),
    );
    if (filter === "pending") return !hasFeedback;
    if (filter === "reviewed") return hasFeedback;
    return true;
  });

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All", count: bookings.length },
    { id: "pending", label: "Needs feedback", count: pendingCount },
    { id: "reviewed", label: "Reviewed", count: reviewedCount },
  ];

  return (
    <div className="pb-10">
      <PageHeader
        eyebrow="Your history"
        title="My Services"
        subtitle="Completed services from this demo profile, with optional feedback in one place."
        action={
          <Link
            href="/explore"
            className="flex h-9 items-center gap-1.5 rounded-full border border-line bg-paper px-3 text-[10px] font-bold text-ink"
          >
            Explore
            <ChevronRight size={12} aria-hidden="true" />
          </Link>
        }
      />

      <div className="mt-5 px-5">
        <div className="grid grid-cols-3 gap-2 rounded-[20px] border border-line bg-mist p-2">
          <div className="rounded-2xl bg-paper px-3 py-3">
            <p className="text-[20px] font-extrabold tracking-[-0.04em] text-ink">
              {bookings.length}
            </p>
            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-muted">
              Completed
            </p>
          </div>
          <div className="rounded-2xl bg-paper px-3 py-3">
            <p className="text-[20px] font-extrabold tracking-[-0.04em] text-ink">
              {pendingCount}
            </p>
            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-muted">
              To review
            </p>
          </div>
          <div className="rounded-2xl bg-paper px-3 py-3">
            <p className="text-[20px] font-extrabold tracking-[-0.04em] text-ink">
              {reviewedCount}
            </p>
            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-muted">
              Reviewed
            </p>
          </div>
        </div>
      </div>

      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto px-5">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            aria-pressed={filter === item.id}
            className={
              filter === item.id
                ? "shrink-0 rounded-full bg-ink px-3.5 py-2 text-[10px] font-bold text-paper"
                : "shrink-0 rounded-full border border-line bg-paper px-3.5 py-2 text-[10px] font-bold text-muted"
            }
          >
            {item.label} · {item.count}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3 px-5">
        {visibleBookings.map((booking) => {
          const service = services.find(
            (item) => item.id === booking.serviceId,
          );
          const feedback = getFeedbackForBooking(
            customer.feedback,
            booking.id,
          );
          if (!service) return null;

          return (
            <article
              key={booking.id}
              className="rounded-[22px] border border-line bg-paper p-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 gap-3">
                  <ServiceThumbnail
                    service={service}
                    className="h-[72px] w-[72px]"
                  />
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-soft">
                      {service.group}
                    </p>
                    <h2 className="mt-1 text-[14px] font-extrabold leading-[18px] tracking-[-0.015em] text-ink">
                      {service.name}
                    </h2>
                    <p className="mt-1 text-[10px] font-medium text-muted">
                      {formatDate(booking.completedOn)}
                    </p>
                  </div>
                </div>
                {feedback ? (
                  <StatusPill tone="success">
                    <Star size={9} fill="currentColor" aria-hidden="true" />
                    {feedback.rating}/5
                  </StatusPill>
                ) : (
                  <StatusPill tone="sand">Optional</StatusPill>
                )}
              </div>

              <p className="mt-3 line-clamp-2 text-[11px] leading-[17px] text-muted">
                {booking.summary}
              </p>

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-success">
                  <CheckCircle2 size={12} aria-hidden="true" />
                  Completed
                </span>
                <Link
                  href={`/feedback/${booking.id}`}
                  className={buttonStyles(
                    feedback ? "secondary" : "primary",
                    "sm",
                  )}
                >
                  {feedback ? (
                    <>
                      <MessageSquareText size={13} aria-hidden="true" />
                      View feedback
                    </>
                  ) : (
                    <>
                      <CalendarCheck2 size={13} aria-hidden="true" />
                      Share feedback
                    </>
                  )}
                </Link>
              </div>
            </article>
          );
        })}

        {visibleBookings.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-muted-soft bg-mist px-5 py-10 text-center">
            <CheckCircle2
              size={28}
              className="mx-auto text-success"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-[15px] font-extrabold text-ink">
              Nothing waiting here
            </h2>
            <p className="mx-auto mt-1.5 max-w-[30ch] text-[11px] leading-4 text-muted">
              {filter === "pending"
                ? "You have reviewed every completed service in this demo profile."
                : "No reviewed feedback yet. Open a completed service to add some."}
            </p>
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={buttonStyles("secondary", "sm") + " mt-4"}
            >
              View all services
            </button>
          </div>
        ) : null}
      </div>

      <p className="mt-6 px-8 text-center text-[9px] leading-4 text-ink-soft">
        This prototype cannot book, reschedule or contact a service
        professional. Completed-service data is fictional.
      </p>
    </div>
  );
}

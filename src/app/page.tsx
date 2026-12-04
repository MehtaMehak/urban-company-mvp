"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Leaf,
  MapPin,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import { ServiceThumbnail } from "@/components/services/service-visual";
import { SectionHeader } from "@/components/ui/section-header";
import { StatusPill } from "@/components/ui/status-pill";
import {
  questBadges,
  seasonalTip,
  services,
} from "@/lib/demo-data";
import {
  getCareTip,
  getRecommendationHeading,
  getRecommendations,
} from "@/lib/recommendations";
import { useDemo } from "@/lib/store";
import {
  formatDate,
  getFeedbackForBooking,
  getReminderHref,
  getSeasonalReminderHref,
  getUpcomingReminders,
  sortBookings,
} from "@/lib/utils";

const TOTAL_QUEST_ACTIVITIES = 4;

export default function HomePage() {
  const { customer } = useDemo();
  const latestBooking = sortBookings(customer.bookings)[0];
  const latestService = services.find(
    (service) => service.id === latestBooking?.serviceId,
  );
  const recommendations = getRecommendations(customer);
  const heading = getRecommendationHeading(customer);
  const careTip = getCareTip(customer);
  const upcomingReminders = getUpcomingReminders(customer.reminders);
  const nextReminder =
    upcomingReminders.find((reminder) => reminder.source === "suggested") ??
    upcomingReminders[0];
  const questCompleted = customer.quest.completedActivityIds.length;
  const questDone = questCompleted >= TOTAL_QUEST_ACTIVITIES;
  const feedbackPending = sortBookings(customer.bookings).find(
    (booking) => !getFeedbackForBooking(customer.feedback, booking.id),
  );
  const pendingService = feedbackPending
    ? services.find((service) => service.id === feedbackPending.serviceId)
    : undefined;

  return (
    <div className="pb-8">
      <header className="px-5 pt-5">
        <div className="flex items-start justify-between gap-4">
          <Link href="/profile" className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-ink text-[10px] font-extrabold tracking-[-0.06em] text-paper">
                UC
              </span>
              <span className="text-[18px] font-extrabold tracking-[-0.035em] text-ink">
                Urban Company
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-muted">
              <MapPin size={13} className="text-teal-dark" aria-hidden="true" />
              <span>
                {customer.profile.area}, {customer.profile.city}
              </span>
              <ChevronRight size={12} aria-hidden="true" />
            </div>
          </Link>
          <Link
            href="/profile"
            aria-label="Open demo profile"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-mist text-[12px] font-extrabold text-ink transition-colors hover:border-muted-soft"
          >
            {customer.profile.initials}
          </Link>
        </div>

        <Link
          href="/explore"
          className="mt-4 flex h-12 items-center gap-3 rounded-2xl border border-line bg-mist px-4 text-[13px] font-medium text-ink-soft transition-colors hover:border-muted-soft hover:bg-[#efeee8]"
        >
          <Search size={18} strokeWidth={2} aria-hidden="true" />
          Search for a service
          <span className="ml-auto rounded-full bg-paper px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-ink-soft">
            Demo
          </span>
        </Link>
      </header>

      <div className="space-y-8 pt-7">
        <section className="px-5">
          <div className="mb-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal-dark">
              For your home
            </p>
            <h1 className="mt-1 text-[27px] font-extrabold leading-[1.15] tracking-[-0.035em] text-ink text-balance">
              Hello, {customer.profile.firstName}.
            </h1>
            <p className="mt-1.5 text-[13px] leading-5 text-muted">
              Your recent bookings, care ideas and a small reason to return.
            </p>
          </div>

          {latestBooking && latestService ? (
            <Link
              href="/services"
              className="group block rounded-[22px] border border-line bg-paper p-3.5 transition-colors hover:border-muted-soft"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-muted">
                  Your last service
                </p>
                <StatusPill tone="success">
                  <CheckCircle2 size={10} aria-hidden="true" />
                  Completed
                </StatusPill>
              </div>
              <div className="mt-3 flex items-center gap-3.5">
                <ServiceThumbnail
                  service={latestService}
                  className="h-[74px] w-[74px]"
                  priority
                />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-[15px] font-extrabold tracking-[-0.02em] text-ink">
                    {latestService.name}
                  </h2>
                  <p className="mt-1 text-[11px] font-medium text-muted">
                    {formatDate(latestBooking.completedOn)}
                  </p>
                  <p className="mt-1 line-clamp-1 text-[11px] text-ink-soft">
                    {latestBooking.summary}
                  </p>
                </div>
                <ChevronRight
                  size={17}
                  className="shrink-0 text-muted-soft transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ) : null}
        </section>

        <section>
          <div className="px-5">
            <SectionHeader
              title={heading}
              hint="Relevant to your own demo booking history — never an assumed need."
              actionLabel="See all"
              actionHref="/explore"
            />
          </div>
          <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
            {recommendations.map((recommendation) => (
              <Link
                key={recommendation.service.id}
                href={`/explore?service=${recommendation.service.id}`}
                className="flex w-[248px] shrink-0 gap-3 rounded-[20px] border border-line bg-paper p-3 transition-colors hover:border-muted-soft"
              >
                <ServiceThumbnail
                  service={recommendation.service}
                  className="h-[82px] w-[82px]"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-[13px] font-extrabold leading-[17px] tracking-[-0.01em] text-ink">
                    {recommendation.service.name}
                  </h3>
                  <p className="mt-1.5 text-[10px] leading-[15px] text-muted">
                    {recommendation.reason}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {customer.preferences.showSuggestedReminders && nextReminder ? (
          <section className="px-5">
            <SectionHeader
              title="A gentle nudge"
              hint="A starting point you can edit, complete or dismiss."
              actionLabel="All reminders"
              actionHref="/reminders"
            />
            <div className="rounded-[22px] border border-line bg-mist p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sand text-[#765d30]">
                    <CalendarDays size={19} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-extrabold leading-5 text-ink">
                      {nextReminder.title}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-muted">
                      Due {formatDate(nextReminder.dueDate)}
                    </p>
                    <p className="mt-2 text-[10px] leading-[15px] text-muted">
                      {nextReminder.note}
                    </p>
                  </div>
                </div>
                <StatusPill tone="sand">Suggestion</StatusPill>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <Link
                  href="/reminders"
                  className="text-[11px] font-bold text-teal-dark"
                >
                  Review reminder
                </Link>
                <Link
                  href={getReminderHref()}
                  className="rounded-full border border-line bg-paper px-3 py-1.5 text-[10px] font-bold text-ink"
                >
                  Add your own
                </Link>
              </div>
            </div>
          </section>
        ) : null}

        <section className="px-5">
          <Link
            href="/quest"
            className="relative block overflow-hidden rounded-[26px] bg-teal-dark p-5 text-paper shadow-[0_18px_42px_rgba(5,110,114,0.22)] transition-transform hover:-translate-y-0.5"
          >
            <span className="absolute -right-12 -top-12 h-36 w-36 rounded-full border border-white/10" />
            <span className="absolute -bottom-20 right-10 h-44 w-44 rounded-full border border-white/10" />
            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white">
                  Weekly Home Quest
                </p>
                <StatusPill
                  tone="neutral"
                  className="border-white/15 bg-white/10 text-white"
                >
                  {questDone ? "Complete" : `${questCompleted}/4 done`}
                </StatusPill>
              </div>
              <h2 className="mt-3 max-w-[16ch] text-[23px] font-extrabold leading-[1.15] tracking-[-0.03em]">
                {questDone
                  ? "A useful week of home care, complete."
                  : "Test your AC know-how this week."}
              </h2>
              <p className="mt-2 max-w-[34ch] text-[11px] leading-[17px] text-white">
                A short quiz, one practical fact, a tiny challenge and a
                seasonal tip. No streaks. No pressure.
              </p>
              <div
                className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/15"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={TOTAL_QUEST_ACTIVITIES}
                aria-valuenow={questCompleted}
                aria-label="Home Quest progress"
              >
                <div
                  className="h-full rounded-full bg-[#d9e7cf] transition-[width]"
                  style={{
                    width: `${(questCompleted / TOTAL_QUEST_ACTIVITIES) * 100}%`,
                  }}
                />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-[10px] font-semibold text-white">
                  {customer.quest.badges.length} of {questBadges.length} badges
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3.5 py-2 text-[11px] font-extrabold text-ink">
                  {questDone ? "Review week" : "Continue"}
                  <ArrowRight size={13} aria-hidden="true" />
                </span>
              </div>
            </div>
          </Link>
        </section>

        <section className="px-5">
          <SectionHeader
            title="Explore more services"
            hint="The catalogue from this demo, ready to filter and search."
            actionLabel="Explore"
            actionHref="/explore"
          />
          <div className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1">
            {services.map((service) => (
              <Link
                key={service.id}
                href={`/explore?service=${service.id}`}
                className="w-[106px] shrink-0 rounded-[18px] border border-line bg-paper p-2.5 transition-colors hover:border-muted-soft"
              >
                <ServiceThumbnail
                  service={service}
                  className="h-[68px] w-full rounded-[13px]"
                />
                <p className="mt-2 line-clamp-2 min-h-[30px] text-[10px] font-bold leading-[15px] text-ink">
                  {service.name}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="px-5">
          <div className="rounded-[22px] border border-line bg-mist p-4">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-teal-dark" aria-hidden="true" />
              <h2 className="text-[13px] font-extrabold text-ink">
                {careTip.title}
              </h2>
            </div>
            <p className="mt-2 text-[11px] leading-[17px] text-ink-soft">
              {careTip.body}
            </p>
            <Link
              href={getReminderHref(careTip.serviceId)}
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-teal-dark"
            >
              {careTip.actionLabel}
              <ArrowRight size={12} aria-hidden="true" />
            </Link>
          </div>
        </section>

        {customer.preferences.showSeasonalTips ? (
          <section className="px-5">
            <div className="relative overflow-hidden rounded-[24px] bg-sand p-5">
              <Leaf
                size={74}
                strokeWidth={1}
                className="absolute -bottom-4 -right-3 text-[#cfbea0]"
                aria-hidden="true"
              />
              <div className="relative max-w-[80%]">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#7a6030]">
                  {seasonalTip.eyebrow}
                </p>
                <h2 className="mt-1.5 text-[19px] font-extrabold leading-6 tracking-[-0.025em] text-ink">
                  {seasonalTip.title}
                </h2>
                <p className="mt-2 text-[11px] leading-[17px] text-[#6f6049]">
                  {seasonalTip.body}
                </p>
                <Link
                  href={getSeasonalReminderHref()}
                  className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#6b5128]"
                >
                  {seasonalTip.actionLabel}
                  <ArrowRight size={12} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        ) : null}

        {feedbackPending && pendingService ? (
          <section className="px-5">
            <Link
              href={`/feedback/${feedbackPending.id}`}
              className="flex items-center gap-3 rounded-[22px] border border-line bg-paper p-4 transition-colors hover:border-muted-soft"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f7f0dd] text-[#7e6731]">
                <Star size={19} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-extrabold text-ink">
                  How was your {pendingService.shortName}?
                </p>
                <p className="mt-1 text-[10px] leading-4 text-muted">
                  Feedback is optional and stays inside this browser demo.
                </p>
              </div>
              <ChevronRight size={16} className="text-muted-soft" aria-hidden="true" />
            </Link>
          </section>
        ) : null}
      </div>

      <footer className="mt-9 border-t border-line px-5 pt-5">
        <div className="flex items-start gap-2.5 rounded-2xl bg-mist px-3.5 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-[9px] font-extrabold tracking-[-0.05em] text-paper">
            UC
          </span>
          <p className="text-[10px] leading-[15px] text-muted">
            Independent MVP prototype — not the official Urban Company app.
            <span className="mt-1 block text-ink-soft">
              Demo data only. No booking, payment, messaging or real account
              actions.
            </span>
          </p>
        </div>
        <p className="mt-4 text-center text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
          Urban Company · Retention MVP
        </p>
      </footer>
    </div>
  );
}

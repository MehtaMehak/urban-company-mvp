"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Bell,
  CalendarCheck2,
  Check,
  Home,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonStyles } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import { Toggle } from "@/components/ui/toggle";
import { customerIds, services } from "@/lib/demo-data";
import { useDemo } from "@/lib/store";
import {
  formatDate,
  getLatestBooking,
  getUpcomingReminders,
  sortBookings,
} from "@/lib/utils";

export default function ProfilePage() {
  const { state, customer, customerId, dispatch } = useDemo();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const customerRadioRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const completedBookings = sortBookings(customer.bookings);
  const upcoming = getUpcomingReminders(customer.reminders).length;

  function switchCustomer(nextId: (typeof customerIds)[number]) {
    dispatch({ type: "SELECT_CUSTOMER", customerId: nextId });
    setConfirmReset(false);
    setResetMessage("");
  }

  function handleCustomerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const count = customerIds.length;
    if (count === 0) return;

    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;

    event.preventDefault();

    const currentIndex = customerIds.indexOf(customerId);
    const safeCurrent = currentIndex < 0 ? 0 : currentIndex;
    let nextIndex: number;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        nextIndex = (safeCurrent + 1) % count;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        nextIndex = (safeCurrent - 1 + count) % count;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = count - 1;
        break;
      default:
        return;
    }

    const nextId = customerIds[nextIndex];
    switchCustomer(nextId);
    customerRadioRefs.current[nextIndex]?.focus();
  }

  function resetDemo() {
    dispatch({ type: "RESET_DEMO" });
    setConfirmReset(false);
    setResetMessage("Demo data restored to its starting state.");
  }

  return (
    <div className="pb-10">
      <PageHeader
        eyebrow="Demo profile"
        title="Profile"
        subtitle="Switch between fictional customers to see how history changes recommendations, reminders and Home Quest."
      />

      <div className="mt-5 px-5">
        <div className="relative overflow-hidden rounded-[26px] bg-ink p-5 text-paper">
          <span className="absolute -right-8 -top-10 h-32 w-32 rounded-full border border-white/10" />
          <span className="absolute -bottom-12 right-14 h-28 w-28 rounded-full border border-white/10" />
          <div className="relative flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[20px] bg-paper text-[16px] font-extrabold text-ink">
              {customer.profile.initials}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[21px] font-extrabold tracking-[-0.03em]">
                  {customer.profile.name}
                </h2>
                <StatusPill
                  tone="neutral"
                  className="border-white/15 bg-white/10 text-paper"
                >
                  <BadgeCheck size={9} aria-hidden="true" />
                  Demo customer
                </StatusPill>
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-white/65">
                <MapPin size={12} aria-hidden="true" />
                {customer.profile.area}, {customer.profile.city}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] text-white/65">
                <Home size={12} aria-hidden="true" />
                {customer.profile.homeType} · Member since{" "}
                {customer.profile.memberSince}
              </p>
            </div>
          </div>
          <div className="relative mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
            <div>
              <p className="text-[18px] font-extrabold tracking-[-0.03em]">
                {completedBookings.length}
              </p>
              <p className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-white">
                Services
              </p>
            </div>
            <div>
              <p className="text-[18px] font-extrabold tracking-[-0.03em]">
                {upcoming}
              </p>
              <p className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-white">
                Reminders
              </p>
            </div>
            <div>
              <p className="text-[18px] font-extrabold tracking-[-0.03em]">
                {customer.quest.badges.length}
              </p>
              <p className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-white">
                Badges
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-7 px-5">
        <h2 className="text-[18px] font-extrabold tracking-[-0.025em] text-ink">
          Switch demo customer
        </h2>
        <p className="mt-1 text-[11px] leading-4 text-muted">
          Preview how recommendations adapt to different households.
        </p>
        <p className="mt-1 text-[11px] leading-4 text-muted">
          Only the fictional profiles and sample bookings in this prototype are
          used. No login is required.
        </p>
        <div
          className="mt-3 space-y-2.5"
          role="radiogroup"
          aria-label="Demo customer personas"
          onKeyDown={handleCustomerKeyDown}
        >
          {customerIds.map((id, index) => {
            const option = state.customers[id];
            const optionLatest = getLatestBooking(option);
            const optionService = optionLatest
              ? services.find(
                  (service) => service.id === optionLatest.serviceId,
                )
              : undefined;
            const active = id === customerId;

            return (
              <button
                key={id}
                type="button"
                onClick={() => switchCustomer(id)}
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                ref={(node) => {
                  customerRadioRefs.current[index] = node;
                }}
                className={
                  active
                    ? "flex w-full items-center gap-3 rounded-[20px] border border-ink bg-paper p-3.5 text-left"
                    : "flex w-full items-center gap-3 rounded-[20px] border border-line bg-paper p-3.5 text-left transition-colors hover:border-muted-soft"
                }
              >
                <span
                  className={
                    active
                      ? "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-extrabold text-paper"
                      : "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mist text-[11px] font-extrabold text-muted"
                  }
                >
                  {option.profile.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-extrabold text-ink">
                    {option.profile.name}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-muted">
                    {optionService
                      ? `${optionService.shortName} · ${formatDate(optionLatest!.completedOn)}`
                      : "No completed service"}
                  </p>
                </div>
                <span
                  className={
                    active
                      ? "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal text-white"
                      : "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line text-transparent"
                  }
                >
                  <Check size={13} strokeWidth={3} aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-7 px-5">
        <div className="rounded-[24px] border border-line bg-paper p-4">
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-teal-dark" aria-hidden="true" />
            <h2 className="text-[13px] font-extrabold text-ink">
              Care preferences
            </h2>
          </div>
          <p className="mt-1 text-[10px] leading-4 text-muted">
            These controls change what appears on Home for the selected demo
            customer.
          </p>
          <div className="mt-4 space-y-4">
            <Toggle
              label="Seasonal tips on Home"
              description="Show a small seasonal home-care note."
              checked={customer.preferences.showSeasonalTips}
              onChange={(value) =>
                dispatch({
                  type: "SET_PREFERENCE",
                  key: "showSeasonalTips",
                  value,
                })
              }
            />
            <div className="h-px bg-line" />
            <Toggle
              label="Suggested reminders on Home"
              description="Show the next editable reminder suggestion."
              checked={customer.preferences.showSuggestedReminders}
              onChange={(value) =>
                dispatch({
                  type: "SET_PREFERENCE",
                  key: "showSuggestedReminders",
                  value,
                })
              }
            />
          </div>
        </div>
      </section>

      <section className="mt-7 px-5">
        <h2 className="text-[18px] font-extrabold tracking-[-0.025em] text-ink">
          Your care snapshot
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <Link
            href="/services"
            className="rounded-[20px] border border-line bg-paper p-3.5 transition-colors hover:border-muted-soft"
          >
            <CalendarCheck2 size={18} className="text-teal-dark" aria-hidden="true" />
            <p className="mt-2 text-[11px] font-extrabold text-ink">
              My Services
            </p>
            <p className="mt-0.5 text-[9px] text-muted">
              {completedBookings.length} completed
            </p>
          </Link>
          <Link
            href="/reminders"
            className="rounded-[20px] border border-line bg-paper p-3.5 transition-colors hover:border-muted-soft"
          >
            <Bell size={18} className="text-teal-dark" aria-hidden="true" />
            <p className="mt-2 text-[11px] font-extrabold text-ink">Reminders</p>
            <p className="mt-0.5 text-[9px] text-muted">{upcoming} upcoming</p>
          </Link>
        </div>
      </section>

      <section className="mt-7 px-5">
        <div className="rounded-[24px] border border-line bg-mist p-4">
          <div className="flex items-start gap-2.5">
            <ShieldCheck
              size={17}
              className="mt-0.5 shrink-0 text-success"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-[12px] font-extrabold text-ink">
                Demo data and privacy
              </h2>
              <p className="mt-1 text-[10px] leading-4 text-muted">
                All names, homes and bookings are fictional. This prototype does
                not request account credentials, phone numbers or private
                booking information.
              </p>
            </div>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-bold text-danger"
            >
              <RotateCcw size={12} aria-hidden="true" />
              Reset demo data
            </button>
          ) : (
            <div className="mt-4 rounded-2xl border border-[#e8c9c1] bg-[#fbf1ee] p-3">
              <p className="text-[10px] font-semibold leading-4 text-[#7d4539]">
                This clears reminder, feedback and quest changes saved in this
                browser.
              </p>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={resetDemo}
                  className="flex-1"
                >
                  Reset
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {resetMessage ? (
            <p className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-semibold text-success">
              <Check size={12} aria-hidden="true" />
              {resetMessage}
            </p>
          ) : null}
        </div>
      </section>

      <div className="mt-7 px-5">
        <div className="rounded-2xl border border-line bg-paper px-4 py-4">
          <p className="text-[10px] leading-[16px] text-muted">
            Independent MVP prototype — not the official Urban Company app.
            Customer profiles, service histories, and recommendations are
            fictional demo data.
          </p>
          <p className="mt-1.5 text-[9px] leading-4 text-ink-soft">
            No real booking, payment, messaging, account action or customer data
            is used. Data stays in this browser.
          </p>
          <Link
            href="/"
            className={buttonStyles("secondary", "sm") + " mt-3"}
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

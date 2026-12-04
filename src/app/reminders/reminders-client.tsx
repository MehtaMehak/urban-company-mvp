"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BellRing,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Info,
  Pencil,
  Plus,
  RotateCcw,
  Undo2,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ReminderFormSheet } from "@/components/reminders/reminder-form-sheet";
import { buttonStyles } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import {
  getReminderPreset,
  seasonalTip,
  services,
} from "@/lib/demo-data";
import { useDemo } from "@/lib/store";
import type {
  Reminder,
  ReminderDraft,
  ReminderSource,
  ReminderStatus,
} from "@/lib/types";
import {
  addMonths,
  formatDate,
  formatInputDate,
} from "@/lib/utils";

const filters: { id: ReminderStatus; label: string }[] = [
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
  { id: "dismissed", label: "Dismissed" },
];

const sourceLabels: Record<ReminderSource, string> = {
  suggested: "Editable suggestion",
  seasonal: "Seasonal note",
  customer: "Your reminder",
};

function buildDraftFromQuery(
  action: string | null,
  serviceId: string | null,
  source: string | null,
): ReminderDraft | null {
  if (action !== "new") return null;

  const preset = getReminderPreset(serviceId ?? undefined);

  if (source === "seasonal") {
    return {
      title: "Winter home ventilation check",
      dueDate: formatInputDate(addMonths(new Date(), 1)),
      note: `${seasonalTip.body} This is a personal seasonal prompt, not a service recommendation.`,
      source: "seasonal",
    };
  }

  if (preset) {
    return {
      title: preset.title,
      dueDate: formatInputDate(addMonths(new Date(), preset.suggestedMonths)),
      serviceId: preset.serviceId,
      note: preset.note,
      source: "suggested",
    };
  }

  return {
    title: "",
    dueDate: formatInputDate(addMonths(new Date(), 1)),
    source: "customer",
  };
}

export function RemindersClient() {
  const { customer, dispatch } = useDemo();
  const searchParams = useSearchParams();
  const [filter, setFilter] = useState<ReminderStatus>("upcoming");
  const [initialDraft, setInitialDraft] = useState<ReminderDraft | null>(() =>
    buildDraftFromQuery(
      searchParams.get("action"),
      searchParams.get("service"),
      searchParams.get("source"),
    ),
  );
  const [undo, setUndo] = useState<{
    reminderId: string;
    status: ReminderStatus;
    message: string;
  } | null>(null);
  const formOpen = initialDraft !== null;

  function openNewReminder() {
    setInitialDraft({
      title: "",
      dueDate: formatInputDate(addMonths(new Date(), 1)),
      source: "customer",
    });
  }

  function openSeasonalReminder() {
    setInitialDraft({
      title: "Winter home ventilation check",
      dueDate: formatInputDate(addMonths(new Date(), 1)),
      note: `${seasonalTip.body} This is a personal seasonal prompt, not a service recommendation.`,
      source: "seasonal",
    });
  }

  function openEdit(reminder: Reminder) {
    setInitialDraft({ ...reminder });
  }

  function saveReminder(reminder: Reminder) {
    dispatch({ type: "UPSERT_REMINDER", reminder });
    setInitialDraft(null);
  }

  function setStatus(reminder: Reminder, status: ReminderStatus) {
    dispatch({
      type: "SET_REMINDER_STATUS",
      reminderId: reminder.id,
      status,
    });
    setUndo({
      reminderId: reminder.id,
      status: reminder.status,
      message:
        status === "completed"
          ? "Reminder marked complete."
          : status === "dismissed"
            ? "Reminder dismissed."
            : "Reminder restored.",
    });
  }

  const visibleReminders = customer.reminders
    .filter((reminder) => reminder.status === filter)
    .sort((a, b) =>
      filter === "upcoming"
        ? a.dueDate.localeCompare(b.dueDate)
        : b.dueDate.localeCompare(a.dueDate),
    );

  const counts = {
    upcoming: customer.reminders.filter((item) => item.status === "upcoming")
      .length,
    completed: customer.reminders.filter((item) => item.status === "completed")
      .length,
    dismissed: customer.reminders.filter((item) => item.status === "dismissed")
      .length,
  };

  return (
    <div className="pb-10">
      <PageHeader
        eyebrow="Home care"
        title="Reminders"
        subtitle="Personal notes for dates that matter to you. Suggestions stay flexible and can always be changed."
        action={
          <button
            type="button"
            onClick={openNewReminder}
            aria-label="Add reminder"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-paper transition-colors hover:bg-ink-soft"
          >
            <Plus size={18} aria-hidden="true" />
          </button>
        }
      />

      <div className="mt-5 px-5">
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#cce6e3] bg-teal-soft px-3.5 py-3 text-[10px] leading-[15px] text-[#345e5c]">
          <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            Suggested dates are editable starting points, not verified
            maintenance intervals. This demo does not send notifications.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 px-5">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            aria-pressed={filter === item.id}
            className={
              filter === item.id
                ? "rounded-2xl bg-ink px-2 py-2.5 text-[10px] font-bold text-paper"
                : "rounded-2xl border border-line bg-paper px-2 py-2.5 text-[10px] font-bold text-muted"
            }
          >
            {item.label}
            <span
              className={
                filter === item.id
                  ? "ml-1 text-paper/60"
                  : "ml-1 text-ink-soft"
              }
            >
              {counts[item.id]}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3 px-5">
        {visibleReminders.map((reminder) => {
          const service = reminder.serviceId
            ? services.find((item) => item.id === reminder.serviceId)
            : undefined;

          return (
            <article
              key={reminder.id}
              className="rounded-[22px] border border-line bg-paper p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sand text-[#765d30]">
                    {filter === "completed" ? (
                      <CheckCircle2 size={18} aria-hidden="true" />
                    ) : filter === "dismissed" ? (
                      <X size={18} aria-hidden="true" />
                    ) : (
                      <CalendarDays size={18} aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-[14px] font-extrabold leading-[19px] tracking-[-0.015em] text-ink">
                      {reminder.title}
                    </h2>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-[10px] font-semibold text-muted">
                      <Clock3 size={11} aria-hidden="true" />
                      {formatDate(reminder.dueDate)}
                      {service ? <span>· {service.shortName}</span> : null}
                    </p>
                  </div>
                </div>
                <StatusPill
                  tone={
                    reminder.source === "suggested"
                      ? "teal"
                      : reminder.source === "seasonal"
                        ? "sand"
                        : "neutral"
                  }
                >
                  {sourceLabels[reminder.source]}
                </StatusPill>
              </div>

              {reminder.note ? (
                <div className="mt-3 rounded-2xl bg-mist px-3.5 py-2.5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.11em] text-ink-soft">
                    Why it is here
                  </p>
                  <p className="mt-1 text-[10px] leading-[16px] text-ink-soft">
                    {reminder.note}
                  </p>
                </div>
              ) : null}

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                {reminder.status === "upcoming" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setStatus(reminder, "completed")}
                      className={buttonStyles("primary", "sm")}
                    >
                      <Check size={13} aria-hidden="true" />
                      Mark done
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(reminder)}
                      aria-label={`Edit ${reminder.title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:bg-mist hover:text-ink"
                    >
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus(reminder, "dismissed")}
                      aria-label={`Dismiss ${reminder.title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:bg-mist hover:text-ink"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  </>
                ) : reminder.status === "dismissed" ? (
                  <button
                    type="button"
                    onClick={() => setStatus(reminder, "upcoming")}
                    className={buttonStyles("secondary", "sm")}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    Restore
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStatus(reminder, "upcoming")}
                    className={buttonStyles("secondary", "sm")}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    Reopen
                  </button>
                )}
              </div>
            </article>
          );
        })}

        {visibleReminders.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-muted-soft bg-mist px-5 py-10 text-center">
            <BellRing
              size={28}
              className="mx-auto text-muted-soft"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-[15px] font-extrabold text-ink">
              {filter === "upcoming"
                ? "No upcoming reminders"
                : filter === "completed"
                  ? "Nothing completed yet"
                  : "Nothing dismissed"}
            </h2>
            <p className="mx-auto mt-1.5 max-w-[30ch] text-[11px] leading-4 text-muted">
              Add a personal note for a date that matters to you, or revisit a
              suggestion from Home.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={openNewReminder}
                className={buttonStyles("primary", "sm")}
              >
                <Plus size={13} aria-hidden="true" />
                Add reminder
              </button>
              <button
                type="button"
                onClick={openSeasonalReminder}
                className={buttonStyles("secondary", "sm")}
              >
                Seasonal example
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <ReminderFormSheet
        open={formOpen}
        initial={initialDraft}
        onClose={() => setInitialDraft(null)}
        onSave={saveReminder}
      />

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={
          undo
            ? "fixed bottom-[calc(94px+env(safe-area-inset-bottom))] left-1/2 z-40 flex w-[calc(100%-40px)] max-w-[460px] -translate-x-1/2 items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-paper shadow-[0_14px_34px_rgba(34,33,30,0.24)]"
            : "sr-only"
        }
      >
        {undo ? (
          <>
            <p className="text-[11px] font-semibold">{undo.message}</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  dispatch({
                    type: "SET_REMINDER_STATUS",
                    reminderId: undo.reminderId,
                    status: undo.status,
                  });
                  setUndo(null);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1.5 text-[10px] font-bold text-paper"
              >
                <Undo2 size={12} aria-hidden="true" />
                Undo
              </button>
              <button
                type="button"
                onClick={() => setUndo(null)}
                aria-label="Dismiss message"
                className="flex h-7 w-7 items-center justify-center rounded-full text-paper/60 hover:bg-white/10"
              >
                <X size={13} aria-hidden="true" />
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

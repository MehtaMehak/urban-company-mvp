"use client";

import { useId, useState, type FormEvent } from "react";
import { CalendarDays, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { services } from "@/lib/demo-data";
import type { Reminder, ReminderDraft } from "@/lib/types";
import { addMonths, formatInputDate } from "@/lib/utils";

export function ReminderFormSheet({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: ReminderDraft | null;
  onClose: () => void;
  onSave: (reminder: Reminder) => void;
}) {
  if (!open || !initial) return null;

  return (
    <ReminderFormContent
      initial={initial}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function ReminderFormContent({
  initial,
  onClose,
  onSave,
}: {
  initial: ReminderDraft;
  onClose: () => void;
  onSave: (reminder: Reminder) => void;
}) {
  const fallbackId = useId();
  const [title, setTitle] = useState(initial.title);
  const [dueDate, setDueDate] = useState(initial.dueDate);
  const [serviceId, setServiceId] = useState(initial.serviceId ?? "");
  const [note, setNote] = useState(initial.note ?? "");
  const [error, setError] = useState("");

  function chooseDate(months: number) {
    setDueDate(formatInputDate(addMonths(new Date(), months)));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();

    if (!cleanTitle) {
      setError("Give the reminder a short title.");
      return;
    }

    if (!dueDate) {
      setError("Choose a date for this reminder.");
      return;
    }

    onSave({
      id: initial.id ?? fallbackId,
      title: cleanTitle,
      dueDate,
      serviceId: serviceId || undefined,
      note: note.trim() || undefined,
      source: initial.source,
      status: initial.status ?? "upcoming",
    });
    setError("");
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title={initial?.id ? "Edit reminder" : "Add a reminder"}
      description="A personal note for a date you choose. It does not imply that a service is due."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.11em] text-muted">
            Reminder title
          </span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Check the AC filter"
            className="h-11 w-full rounded-xl border border-line bg-mist px-3.5 text-[13px] font-medium text-ink outline-none focus:border-teal"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.11em] text-muted">
            Related service <span className="normal-case text-ink-soft">(optional)</span>
          </span>
          <select
            value={serviceId}
            onChange={(event) => setServiceId(event.target.value)}
            className="h-11 w-full appearance-none rounded-xl border border-line bg-mist px-3.5 text-[13px] font-medium text-ink outline-none focus:border-teal"
          >
            <option value="">Not linked to a service</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
        </label>

        <div>
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.11em] text-muted">
              Date
            </span>
            <div className="relative">
              <CalendarDays
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="h-11 w-full rounded-xl border border-line bg-mist pl-10 pr-3.5 text-[13px] font-medium text-ink outline-none focus:border-teal"
              />
            </div>
          </label>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-soft">
              Shortcuts
            </span>
            {[1, 3, 6, 12].map((months) => (
              <button
                key={months}
                type="button"
                onClick={() => chooseDate(months)}
                className="rounded-full border border-line bg-paper px-2.5 py-1.5 text-[9px] font-bold text-muted transition-colors hover:border-muted-soft hover:text-ink"
              >
                In {months === 1 ? "1 month" : `${months} months`}
              </button>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.11em] text-muted">
            Note <span className="normal-case text-ink-soft">(optional)</span>
          </span>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={3}
            placeholder="Why is this useful to you?"
            className="w-full resize-none rounded-xl border border-line bg-mist px-3.5 py-3 text-[12px] leading-5 text-ink outline-none focus:border-teal"
          />
        </label>

        <div className="flex items-start gap-2.5 rounded-2xl bg-mist px-3.5 py-3 text-[10px] leading-[15px] text-ink-soft">
          <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            Date shortcuts and prefixes such as “check” are editable starting
            points, not verified maintenance schedules. No notification will be
            sent.
          </p>
        </div>

        {error ? (
          <p role="alert" className="text-[11px] font-semibold text-danger">
            {error}
          </p>
        ) : null}

        <div className="flex gap-3 pt-1">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" className="flex-1">
            {initial?.id ? "Save changes" : "Add reminder"}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}

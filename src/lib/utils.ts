import type {
  Booking,
  CustomerState,
  Feedback,
  Reminder,
} from "./types";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function parseLocalDate(value: string) {
  return new Date(`${value}T12:00:00`);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parseLocalDate(value));
}

export function formatDayMonth(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
  }).format(parseLocalDate(value));
}

export function formatInputDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addMonths(date: Date, months: number) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

export function sortBookings(bookings: Booking[]) {
  return [...bookings].sort((a, b) =>
    b.completedOn.localeCompare(a.completedOn),
  );
}

export function getLatestBooking(customer: CustomerState): Booking | undefined {
  return sortBookings(customer.bookings)[0];
}

export function getFeedbackForBooking(
  feedback: Feedback[],
  bookingId: string,
) {
  return feedback.find((entry) => entry.bookingId === bookingId);
}

export function getUpcomingReminders(reminders: Reminder[]) {
  return reminders
    .filter((reminder) => reminder.status === "upcoming")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function getReminderHref(serviceId?: string) {
  return serviceId
    ? `/reminders?action=new&service=${encodeURIComponent(serviceId)}`
    : "/reminders?action=new";
}

export function getSeasonalReminderHref() {
  return "/reminders?action=new&source=seasonal";
}

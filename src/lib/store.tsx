"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from "react";
import { createInitialState } from "./demo-data";
import type {
  Booking,
  CustomerId,
  CustomerPreferences,
  CustomerProfile,
  CustomerState,
  DemoState,
  Feedback,
  QuestActivityId,
  QuestProgress,
  Reminder,
  ReminderStatus,
} from "./types";

const STORAGE_KEY = "urban-company-retention-demo-v1";
const STORAGE_VERSION = 1;

export type DemoAction =
  | { type: "HYDRATE"; state: DemoState }
  | { type: "SELECT_CUSTOMER"; customerId: CustomerId }
  | { type: "UPSERT_REMINDER"; reminder: Reminder }
  | {
      type: "SET_REMINDER_STATUS";
      reminderId: string;
      status: ReminderStatus;
    }
  | { type: "SAVE_FEEDBACK"; feedback: Feedback }
  | {
      type: "COMPLETE_ACTIVITY";
      activityId: QuestActivityId;
      badgeId: string;
    }
  | {
      type: "COMPLETE_QUIZ";
      answers: number[];
      score: number;
    }
  | {
      type: "SET_PREFERENCE";
      key: keyof CustomerPreferences;
      value: boolean;
    }
  | { type: "RESET_DEMO" };

interface DemoContextValue {
  state: DemoState;
  customer: CustomerState;
  customerId: CustomerId;
  dispatch: Dispatch<DemoAction>;
  hydrated: boolean;
}

const DemoContext = createContext<DemoContextValue | null>(null);

function updateSelectedCustomer(
  state: DemoState,
  updater: (customer: CustomerState) => CustomerState,
): DemoState {
  const selected = state.selectedCustomerId;
  return {
    ...state,
    customers: {
      ...state.customers,
      [selected]: updater(state.customers[selected]),
    },
  };
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case "HYDRATE":
      return action.state;

    case "SELECT_CUSTOMER":
      return { ...state, selectedCustomerId: action.customerId };

    case "UPSERT_REMINDER":
      return updateSelectedCustomer(state, (customer) => {
        const exists = customer.reminders.some(
          (reminder) => reminder.id === action.reminder.id,
        );
        return {
          ...customer,
          reminders: exists
            ? customer.reminders.map((reminder) =>
                reminder.id === action.reminder.id
                  ? action.reminder
                  : reminder,
              )
            : [action.reminder, ...customer.reminders],
        };
      });

    case "SET_REMINDER_STATUS":
      return updateSelectedCustomer(state, (customer) => ({
        ...customer,
        reminders: customer.reminders.map((reminder) =>
          reminder.id === action.reminderId
            ? { ...reminder, status: action.status }
            : reminder,
        ),
      }));

    case "SAVE_FEEDBACK":
      return updateSelectedCustomer(state, (customer) => {
        const existing = customer.feedback.find(
          (entry) => entry.bookingId === action.feedback.bookingId,
        );
        const entry = existing
          ? {
              ...action.feedback,
              id: existing.id,
              submittedAt: new Date().toISOString(),
            }
          : {
              ...action.feedback,
              submittedAt: new Date().toISOString(),
            };

        return {
          ...customer,
          feedback: existing
            ? customer.feedback.map((item) =>
                item.bookingId === entry.bookingId ? entry : item,
              )
            : [entry, ...customer.feedback],
        };
      });

    case "COMPLETE_ACTIVITY":
      return updateSelectedCustomer(state, (customer) => ({
        ...customer,
        quest: {
          ...customer.quest,
          completedActivityIds: customer.quest.completedActivityIds.includes(
            action.activityId,
          )
            ? customer.quest.completedActivityIds
            : [...customer.quest.completedActivityIds, action.activityId],
          badges: customer.quest.badges.includes(action.badgeId)
            ? customer.quest.badges
            : [...customer.quest.badges, action.badgeId],
        },
      }));

    case "COMPLETE_QUIZ":
      return updateSelectedCustomer(state, (customer) => ({
        ...customer,
        quest: {
          answers: action.answers,
          quizScore: action.score,
          completedActivityIds: customer.quest.completedActivityIds.includes(
            "quiz",
          )
            ? customer.quest.completedActivityIds
            : [...customer.quest.completedActivityIds, "quiz"],
          badges: customer.quest.badges.includes("badge-quiz")
            ? customer.quest.badges
            : [...customer.quest.badges, "badge-quiz"],
        },
      }));

    case "SET_PREFERENCE":
      return updateSelectedCustomer(state, (customer) => ({
        ...customer,
        preferences: {
          ...customer.preferences,
          [action.key]: action.value,
        },
      }));

    case "RESET_DEMO":
      return createInitialState();

    default:
      return state;
  }
}

const reminderStatuses = ["upcoming", "completed", "dismissed"] as const;
const reminderSources = ["suggested", "seasonal", "customer"] as const;
const questActivityIds = ["quiz", "fact", "challenge", "tip"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

function isValidProfile(
  value: unknown,
  expectedId: CustomerId,
): value is CustomerProfile {
  if (!isRecord(value)) return false;
  return (
    value.id === expectedId &&
    isString(value.name) &&
    isString(value.firstName) &&
    isString(value.initials) &&
    isString(value.area) &&
    isString(value.city) &&
    isString(value.homeType) &&
    isString(value.memberSince)
  );
}

function isValidBooking(value: unknown): value is Booking {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.serviceId) &&
    isString(value.completedOn) &&
    isString(value.summary)
  );
}

function isValidReminder(value: unknown): value is Reminder {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.title) &&
    isString(value.dueDate) &&
    typeof value.status === "string" &&
    (reminderStatuses as readonly string[]).includes(value.status) &&
    typeof value.source === "string" &&
    (reminderSources as readonly string[]).includes(value.source) &&
    (value.serviceId === undefined || isString(value.serviceId)) &&
    (value.note === undefined || isString(value.note))
  );
}

function isValidFeedback(value: unknown): value is Feedback {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.bookingId) &&
    isFiniteNumber(value.rating) &&
    Number.isInteger(value.rating) &&
    value.rating >= 1 &&
    value.rating <= 5 &&
    isStringArray(value.tags) &&
    isString(value.comment) &&
    isString(value.submittedAt)
  );
}

function isValidQuest(value: unknown): value is QuestProgress {
  if (!isRecord(value)) return false;
  const answersValid =
    value.answers === null ||
    (Array.isArray(value.answers) && value.answers.every(isFiniteNumber));
  const scoreValid = value.quizScore === null || isFiniteNumber(value.quizScore);
  const activityIdsValid =
    Array.isArray(value.completedActivityIds) &&
    value.completedActivityIds.every(
      (id) =>
        typeof id === "string" &&
        (questActivityIds as readonly string[]).includes(id),
    );
  return (
    answersValid &&
    scoreValid &&
    activityIdsValid &&
    isStringArray(value.badges)
  );
}

function isValidPreferences(value: unknown): value is CustomerPreferences {
  return (
    isRecord(value) &&
    typeof value.showSeasonalTips === "boolean" &&
    typeof value.showSuggestedReminders === "boolean"
  );
}

function isValidCustomerState(
  value: unknown,
  expectedId: CustomerId,
): value is CustomerState {
  if (!isRecord(value)) return false;
  return (
    isValidProfile(value.profile, expectedId) &&
    Array.isArray(value.bookings) &&
    value.bookings.every(isValidBooking) &&
    Array.isArray(value.reminders) &&
    value.reminders.every(isValidReminder) &&
    Array.isArray(value.feedback) &&
    value.feedback.every(isValidFeedback) &&
    isValidQuest(value.quest) &&
    isValidPreferences(value.preferences)
  );
}

function isStoredState(value: unknown): value is DemoState {
  if (!isRecord(value)) return false;
  if (value.selectedCustomerId !== "ananya" && value.selectedCustomerId !== "rohan") {
    return false;
  }
  if (!isRecord(value.customers)) return false;
  return (
    isValidCustomerState(value.customers.ananya, "ananya") &&
    isValidCustomerState(value.customers.rohan, "rohan")
  );
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    demoReducer,
    undefined,
    createInitialState,
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          version?: number;
          state?: unknown;
        };
        if (
          parsed.version === STORAGE_VERSION &&
          isStoredState(parsed.state)
        ) {
          dispatch({ type: "HYDRATE", state: parsed.state });
        }
      }
    } catch {
      // Demo state is non-critical. If storage is unavailable, keep the seed.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ version: STORAGE_VERSION, state }),
      );
    } catch {
      // Storage can be blocked in private browsing. The in-memory demo still works.
    }
  }, [state, hydrated]);

  const value = useMemo<DemoContextValue>(
    () => ({
      state,
      customer: state.customers[state.selectedCustomerId],
      customerId: state.selectedCustomerId,
      dispatch,
      hydrated,
    }),
    [state, hydrated],
  );

  return (
    <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error("useDemo must be used inside DemoProvider");
  }
  return context;
}

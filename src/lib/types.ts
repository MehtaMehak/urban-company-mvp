export type CustomerId = "ananya" | "rohan";

export type ServiceGroup =
  | "Cleaning"
  | "Home systems"
  | "Repairs"
  | "Home refresh";

export type ServiceIcon =
  | "wind"
  | "sparkles"
  | "sofa"
  | "bath"
  | "droplets"
  | "zap"
  | "wrench"
  | "paint"
  | "bug";

export interface Service {
  id: string;
  name: string;
  shortName: string;
  group: ServiceGroup;
  icon: ServiceIcon;
  description: string;
  image: string;
  includes: string[];
}

export interface Booking {
  id: string;
  serviceId: string;
  completedOn: string;
  summary: string;
}

export type ReminderStatus = "upcoming" | "completed" | "dismissed";
export type ReminderSource = "suggested" | "seasonal" | "customer";

export interface Reminder {
  id: string;
  title: string;
  dueDate: string;
  serviceId?: string;
  note?: string;
  status: ReminderStatus;
  source: ReminderSource;
}

export interface Feedback {
  id: string;
  bookingId: string;
  rating: number;
  tags: string[];
  comment: string;
  submittedAt: string;
}

export type QuestActivityId = "quiz" | "fact" | "challenge" | "tip";

export interface QuestProgress {
  answers: number[] | null;
  quizScore: number | null;
  completedActivityIds: QuestActivityId[];
  badges: string[];
}

export interface CustomerPreferences {
  showSeasonalTips: boolean;
  showSuggestedReminders: boolean;
}

export interface CustomerProfile {
  id: CustomerId;
  name: string;
  firstName: string;
  initials: string;
  area: string;
  city: string;
  homeType: string;
  memberSince: string;
}

export interface CustomerState {
  profile: CustomerProfile;
  bookings: Booking[];
  reminders: Reminder[];
  feedback: Feedback[];
  quest: QuestProgress;
  preferences: CustomerPreferences;
}

export interface DemoState {
  selectedCustomerId: CustomerId;
  customers: Record<CustomerId, CustomerState>;
}

export interface Recommendation {
  service: Service;
  reason: string;
}

export interface CareTip {
  title: string;
  body: string;
  actionLabel: string;
  serviceId: string;
  suggestedMonths: number;
}

export interface QuestQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuestBadge {
  id: string;
  label: string;
  activityId: QuestActivityId;
}

export interface ReminderPreset {
  title: string;
  serviceId: string;
  suggestedMonths: number;
  note: string;
}

export interface ReminderDraft {
  id?: string;
  title: string;
  dueDate: string;
  serviceId?: string;
  note?: string;
  source: ReminderSource;
  status?: ReminderStatus;
}

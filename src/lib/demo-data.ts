import type {
  CareTip,
  CustomerId,
  DemoState,
  QuestBadge,
  QuestQuestion,
  ReminderPreset,
  Service,
} from "./types";

export const services: Service[] = [
  {
    id: "ac-service",
    name: "AC Service & Repair",
    shortName: "AC service",
    group: "Home systems",
    icon: "wind",
    description:
      "Cooling checks, cleaning and repair support for split and window air conditioners.",
    image: "/images/ac.jpg",
    includes: [
      "Indoor and outdoor unit check",
      "Filter and coil cleaning",
      "Cooling performance test",
    ],
  },
  {
    id: "deep-cleaning",
    name: "Full Home Deep Cleaning",
    shortName: "deep cleaning",
    group: "Cleaning",
    icon: "sparkles",
    description:
      "A room-by-room reset for kitchens, bathrooms, floors and frequently touched surfaces.",
    image: "/images/cleaning.jpg",
    includes: [
      "Kitchen and bathroom cleaning",
      "Dusting and floor care",
      "High-touch surface wipe-down",
    ],
  },
  {
    id: "sofa-cleaning",
    name: "Sofa & Carpet Cleaning",
    shortName: "sofa cleaning",
    group: "Cleaning",
    icon: "sofa",
    description:
      "Fabric-safe cleaning for sofas, chairs, rugs and carpets at home.",
    image: "/images/sofa.jpg",
    includes: [
      "Fabric suitability check",
      "Vacuum and spot treatment",
      "Low-moisture finishing",
    ],
  },
  {
    id: "bathroom-cleaning",
    name: "Bathroom Deep Cleaning",
    shortName: "bathroom cleaning",
    group: "Cleaning",
    icon: "bath",
    description:
      "Detailed descaling and cleaning for tiles, fittings, drains and fixtures.",
    image: "/images/bathroom.jpg",
    includes: [
      "Tile and fixture cleaning",
      "Drain and fitting detail",
      "Hard-water spot treatment",
    ],
  },
  {
    id: "plumbing",
    name: "Plumbing",
    shortName: "plumbing",
    group: "Repairs",
    icon: "droplets",
    description:
      "Help with leaks, blockages, taps, showers and other everyday plumbing issues.",
    image: "/images/plumbing.jpg",
    includes: [
      "Leak and blockage diagnosis",
      "Tap and fitting repair",
      "Drainage check",
    ],
  },
  {
    id: "electrical",
    name: "Electrical Work",
    shortName: "electrical work",
    group: "Repairs",
    icon: "zap",
    description:
      "Support for switches, sockets, fans, lights and common home electrical jobs.",
    image: "/images/electrical.jpg",
    includes: [
      "Switch and socket checks",
      "Fan and light installation",
      "Basic wiring inspection",
    ],
  },
  {
    id: "appliance-repair",
    name: "Appliance Repair",
    shortName: "appliance repair",
    group: "Repairs",
    icon: "wrench",
    description:
      "Diagnosis and repair support for eligible large and small home appliances.",
    image: "/images/appliance.jpg",
    includes: [
      "Appliance diagnosis",
      "Accessory and part check",
      "Repair or next-step guidance",
    ],
  },
  {
    id: "painting",
    name: "Painting & Waterproofing",
    shortName: "painting",
    group: "Home refresh",
    icon: "paint",
    description:
      "Interior painting and waterproofing support for walls, ceilings and terraces.",
    image: "/images/painting.jpg",
    includes: [
      "Surface condition review",
      "Interior painting support",
      "Waterproofing guidance",
    ],
  },
  {
    id: "pest-control",
    name: "Pest Control",
    shortName: "pest control",
    group: "Home refresh",
    icon: "bug",
    description:
      "Treatment support for common household pests, with guidance on preparation and follow-up.",
    image: "/images/pest.jpg",
    includes: [
      "Home and pest assessment",
      "Targeted treatment support",
      "Aftercare guidance",
    ],
  },
];

export const serviceById = Object.fromEntries(
  services.map((service) => [service.id, service]),
) as Record<string, Service>;

export const serviceGroups = [
  "All",
  "Cleaning",
  "Home systems",
  "Repairs",
  "Home refresh",
] as const;

export const careTips: Record<string, CareTip> = {
  "ac-service": {
    title: "A little airflow care",
    body: "If airflow feels weaker, checking the indoor filter is a simple first step. There is no fixed schedule you have to follow — choose a reminder only if it helps.",
    actionLabel: "Add a filter reminder",
    serviceId: "ac-service",
    suggestedMonths: 3,
  },
  "deep-cleaning": {
    title: "Keep the fresh feeling",
    body: "Spot-clean high-traffic areas between deep cleans. Every home is different, so pick a pace that works for you rather than following a required schedule.",
    actionLabel: "Plan a cleaning check-in",
    serviceId: "deep-cleaning",
    suggestedMonths: 6,
  },
  "sofa-cleaning": {
    title: "Care for the everyday sofa",
    body: "Vacuuming loose crumbs and checking care labels can help keep upholstery in good shape. Add a reminder only if it would be useful.",
    actionLabel: "Add a sofa care reminder",
    serviceId: "sofa-cleaning",
    suggestedMonths: 6,
  },
  plumbing: {
    title: "Know where the main valve is",
    body: "For any leak, knowing how to shut off the water supply can buy useful time. A short reminder can help you check your home’s setup.",
    actionLabel: "Add a home check reminder",
    serviceId: "plumbing",
    suggestedMonths: 6,
  },
  default: {
    title: "Keep care on your own terms",
    body: "Home-care needs vary. Use a reminder to revisit a service when it makes sense for your home, not because a schedule says you should.",
    actionLabel: "Add a home-care reminder",
    serviceId: "deep-cleaning",
    suggestedMonths: 6,
  },
};

export const seasonalTip = {
  eyebrow: "Seasonal note",
  title: "A short winter airing",
  body: "Opening windows briefly can refresh indoor air without cooling the whole home. Pick a time that works for you.",
  actionLabel: "Save this seasonal tip",
};

export const feedbackTags = [
  "On time",
  "Professional",
  "Clean work",
  "Clear explanation",
  "Good value",
];

export const questQuiz: {
  title: string;
  intro: string;
  questions: QuestQuestion[];
} = {
  title: "Know your AC",
  intro:
    "A short, practical check-in. You will see the answer and a brief explanation after each question.",
  questions: [
    {
      id: "q1",
      prompt: "What usually helps an air conditioner cool efficiently?",
      options: [
        "Blocking the outdoor unit",
        "Keeping the indoor filter clear",
        "Turning it on and off repeatedly",
      ],
      correctIndex: 1,
      explanation:
        "Restricted airflow makes an AC work harder. A clear indoor filter helps air move through the unit.",
    },
    {
      id: "q2",
      prompt: "What can reduced airflow sometimes point to?",
      options: [
        "The remote needs new batteries",
        "A dusty indoor filter",
        "The walls need painting",
      ],
      correctIndex: 1,
      explanation:
        "Dust on the indoor filter is one common cause of weaker airflow. If the issue continues, professional help may be sensible.",
    },
    {
      id: "q3",
      prompt:
        "If the outdoor unit makes an unusual noise, what is the safest next step?",
      options: [
        "Keep running it and wait",
        "Open the panel yourself",
        "Switch it off and arrange a professional inspection",
      ],
      correctIndex: 2,
      explanation:
        "Unusual mechanical sounds are best checked by a professional. Switching the unit off avoids making a possible fault worse.",
    },
  ],
};

export const questFact = {
  title: "ACs move heat; they do not create cold air",
  body: "An air conditioner removes heat from inside your home and releases it outside. That is why the outdoor unit matters just as much as the indoor one.",
  actionLabel: "Mark as explored",
};

export const questChallenge = {
  title: "Find your indoor filter",
  body: "Locate the filter panel on your indoor AC unit. You do not need to remove it — just knowing where it is makes future care easier.",
  steps: [
    "Switch the AC off at the remote.",
    "Look for the front flap or side panel on the indoor unit.",
    "Check the manual if the filter location is unclear.",
  ],
  actionLabel: "I found it",
};

export const questBadges: QuestBadge[] = [
  { id: "badge-quiz", label: "AC Know-How", activityId: "quiz" },
  { id: "badge-fact", label: "Home Curious", activityId: "fact" },
  { id: "badge-challenge", label: "Filter Finder", activityId: "challenge" },
  { id: "badge-tip", label: "Season Ready", activityId: "tip" },
];

export const reminderPresets: Record<string, ReminderPreset> = {
  "ac-service": {
    title: "Check the AC filter",
    serviceId: "ac-service",
    suggestedMonths: 3,
    note: "A 3-month starting point based on your AC service. Change the date freely; this is not a required maintenance schedule.",
  },
  "deep-cleaning": {
    title: "Plan a home cleaning check-in",
    serviceId: "deep-cleaning",
    suggestedMonths: 6,
    note: "A 6-month starting point. This is an editable suggestion, not a requirement.",
  },
  "sofa-cleaning": {
    title: "Check sofa and carpet care",
    serviceId: "sofa-cleaning",
    suggestedMonths: 6,
    note: "A suggested starting point you can change to any date that suits your home.",
  },
  "bathroom-cleaning": {
    title: "Check bathroom detailing",
    serviceId: "bathroom-cleaning",
    suggestedMonths: 3,
    note: "A suggested starting point only. Edit or dismiss it whenever you like.",
  },
  plumbing: {
    title: "Check the home water valve",
    serviceId: "plumbing",
    suggestedMonths: 6,
    note: "Choose a date that works for you. This is a personal reminder, not a maintenance recommendation.",
  },
  electrical: {
    title: "Review home electrical checks",
    serviceId: "electrical",
    suggestedMonths: 6,
    note: "Choose a date that works for you. This is a personal reminder, not a maintenance recommendation.",
  },
  "appliance-repair": {
    title: "Review appliance care",
    serviceId: "appliance-repair",
    suggestedMonths: 6,
    note: "A flexible starting point. Edit or dismiss the reminder at any time.",
  },
  painting: {
    title: "Review wall care",
    serviceId: "painting",
    suggestedMonths: 12,
    note: "A flexible starting point based on no fixed maintenance interval. Edit it freely.",
  },
  "pest-control": {
    title: "Review pest-prevention habits",
    serviceId: "pest-control",
    suggestedMonths: 6,
    note: "A flexible starting point. This is not a recommendation that treatment is needed.",
  },
};

export function getReminderPreset(serviceId?: string): ReminderPreset | null {
  if (!serviceId) return null;
  return reminderPresets[serviceId] ?? null;
}

export function createInitialState(): DemoState {
  return {
    selectedCustomerId: "ananya",
    customers: {
      ananya: {
        profile: {
          id: "ananya",
          name: "Ananya Sharma",
          firstName: "Ananya",
          initials: "AS",
          area: "Indiranagar",
          city: "Bengaluru",
          homeType: "2BHK apartment",
          memberSince: "March 2025",
        },
        bookings: [
          {
            id: "bk-ananya-ac",
            serviceId: "ac-service",
            completedOn: "2026-11-14",
            summary:
              "1.5-ton split AC · Coil clean, drain check and cooling test",
          },
          {
            id: "bk-ananya-electrical",
            serviceId: "electrical",
            completedOn: "2026-07-12",
            summary: "Ceiling fan installation · Two rooms",
          },
          {
            id: "bk-ananya-deep",
            serviceId: "deep-cleaning",
            completedOn: "2026-05-18",
            summary: "2BHK · Kitchen, bathrooms and living areas",
          },
        ],
        reminders: [
          {
            id: "rem-ananya-ac",
            title: "Check the AC filter",
            dueDate: "2027-02-14",
            serviceId: "ac-service",
            note: "A suggested starting point based on your AC service. Move it, edit it or dismiss it — there is no schedule you have to follow.",
            status: "upcoming",
            source: "suggested",
          },
          {
            id: "rem-ananya-winter",
            title: "Winter home ventilation check",
            dueDate: "2026-12-18",
            note: "A short seasonal nudge, not a service recommendation.",
            status: "upcoming",
            source: "seasonal",
          },
          {
            id: "rem-ananya-sofa",
            title: "Sofa cleaning check",
            dueDate: "2026-12-21",
            serviceId: "sofa-cleaning",
            note: "Added by the demo customer for the December break. No service has been booked.",
            status: "upcoming",
            source: "customer",
          },
          {
            id: "rem-ananya-pest",
            title: "Pest control follow-up",
            dueDate: "2026-08-10",
            serviceId: "pest-control",
            note: "Marked complete after reviewing the kitchen and drains.",
            status: "completed",
            source: "suggested",
          },
          {
            id: "rem-ananya-paint",
            title: "Painting touch-up note",
            dueDate: "2026-10-02",
            serviceId: "painting",
            note: "Dismissed by the demo customer. Restore it any time.",
            status: "dismissed",
            source: "customer",
          },
        ],
        feedback: [
          {
            id: "fb-ananya-deep",
            bookingId: "bk-ananya-deep",
            rating: 4,
            tags: ["On time", "Clear explanation"],
            comment:
              "The team was careful around the kitchen shelves and explained what to keep dry.",
            submittedAt: "2026-05-19",
          },
        ],
        quest: {
          answers: null,
          quizScore: null,
          completedActivityIds: ["challenge"],
          badges: ["badge-challenge"],
        },
        preferences: {
          showSeasonalTips: true,
          showSuggestedReminders: true,
        },
      },
      rohan: {
        profile: {
          id: "rohan",
          name: "Rohan Mehta",
          firstName: "Rohan",
          initials: "RM",
          area: "Golf Course Road",
          city: "Gurugram",
          homeType: "3BHK apartment",
          memberSince: "September 2024",
        },
        bookings: [
          {
            id: "bk-rohan-deep",
            serviceId: "deep-cleaning",
            completedOn: "2026-09-26",
            summary: "3BHK · Full-home deep clean before the festive break",
          },
          {
            id: "bk-rohan-bathroom",
            serviceId: "bathroom-cleaning",
            completedOn: "2026-06-22",
            summary: "Two bathrooms · Descaling and fixture detailing",
          },
          {
            id: "bk-rohan-pest",
            serviceId: "pest-control",
            completedOn: "2026-03-08",
            summary: "General pest treatment · Kitchen and utility drains",
          },
          {
            id: "bk-rohan-sofa",
            serviceId: "sofa-cleaning",
            completedOn: "2026-01-15",
            summary: "3-seater sofa and two armchairs",
          },
        ],
        reminders: [
          {
            id: "rem-rohan-deep",
            title: "Home cleaning check-in",
            dueDate: "2027-03-26",
            serviceId: "deep-cleaning",
            note: "A 6-month starting point based on your deep cleaning date. Edit the date or dismiss it freely.",
            status: "upcoming",
            source: "suggested",
          },
          {
            id: "rem-rohan-drain",
            title: "Check balcony drainage",
            dueDate: "2026-12-15",
            note: "A seasonal prompt before the winter rains. This is not a service recommendation.",
            status: "upcoming",
            source: "seasonal",
          },
          {
            id: "rem-rohan-chimney",
            title: "Kitchen chimney cleaning check",
            dueDate: "2027-01-10",
            serviceId: "appliance-repair",
            note: "Added by the demo customer. Choose whether it is useful for your home.",
            status: "upcoming",
            source: "customer",
          },
          {
            id: "rem-rohan-bathroom",
            title: "Bathroom descaling check",
            dueDate: "2026-08-22",
            serviceId: "bathroom-cleaning",
            note: "Marked complete after a visual check around the shower area.",
            status: "completed",
            source: "suggested",
          },
        ],
        feedback: [
          {
            id: "fb-rohan-sofa",
            bookingId: "bk-rohan-sofa",
            rating: 3,
            tags: ["On time"],
            comment:
              "The sofa was clean, though the second armchair needed a second pass.",
            submittedAt: "2026-01-16",
          },
        ],
        quest: {
          answers: [1, 1, 2],
          quizScore: 3,
          completedActivityIds: ["quiz", "fact"],
          badges: ["badge-quiz", "badge-fact"],
        },
        preferences: {
          showSeasonalTips: true,
          showSuggestedReminders: true,
        },
      },
    },
  };
}

export const customerIds: CustomerId[] = ["ananya", "rohan"];

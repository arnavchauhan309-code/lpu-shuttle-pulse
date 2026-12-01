/**
 * LPU Campus Shuttle & Last-Mile Route Data
 * Grounded in LPU Campus Landmarks (Main Gate 1A, Baldev Raj Mittal Unipolis,
 * Girls Hostels 1-6, Boys Hostels 1-8, Apartments, Block 14, Block 30, Block 34, Block 55-58)
 * and INT335 P05 Primary Field Research (Students S1-S6 & Shuttle Drivers).
 */

export const LPU_STOPS = [
  {
    id: "main-gate-1a",
    name: "Main Gate (Gate 1A) & Auto Stand",
    zone: "Campus Entry & Last-Mile Hub",
    landmark: "NH-44 Entry, Gate 1A & E-Rickshaw / Phagwara-Jalandhar Auto Stand",
    baseIntervalMins: 6
  },
  {
    id: "block-30-admissions",
    name: "Block 30 (Division of Admissions)",
    zone: "Front Administrative Zone",
    landmark: "Near Gate 1A & Central Fountain",
    baseIntervalMins: 6
  },
  {
    id: "unipolis",
    name: "Baldev Raj Mittal Unipolis",
    zone: "Events & Cultural Hub",
    landmark: "Central Arena (Navratri / YouthVibe / Induction Pickup)",
    baseIntervalMins: 7
  },
  {
    id: "gh-1-2",
    name: "Girls Hostel 1 & 2",
    zone: "Girls Residential Core",
    landmark: "GH 1–2 Main Road Stop",
    baseIntervalMins: 6
  },
  {
    id: "gh-3-6",
    name: "Girls Hostel 3, 4, 5 & 6",
    zone: "Girls Residential East",
    landmark: "GH 3–6 Shuttle Bay",
    baseIntervalMins: 7
  },
  {
    id: "block-14-hospital",
    name: "Block 14 / Uni-Hospital",
    zone: "Central Campus",
    landmark: "Opposite Uni-Hospital & Central Food Court",
    baseIntervalMins: 6
  },
  {
    id: "block-34-cse",
    name: "Block 33–34 (CSE & Tech Hub)",
    zone: "Academic Core",
    landmark: "Block 34 Main Crossing",
    baseIntervalMins: 6
  },
  {
    id: "bh-1-4",
    name: "Boys Hostel 1, 2, 3 & 4",
    zone: "Boys Residential Central",
    landmark: "BH 1–4 Main Shuttle Stop",
    baseIntervalMins: 7
  },
  {
    id: "bh-5-8-apartments",
    name: "Boys Hostel 5–8 & Apartments",
    zone: "Boys Residential North",
    landmark: "BH 5–8 & Residential Apartments Loop",
    baseIntervalMins: 8
  },
  {
    id: "block-55-58",
    name: "Block 55–58 (Far End Blocks)",
    zone: "South Academic End",
    landmark: "Last Campus Stop (Distant Academic Blocks)",
    baseIntervalMins: 9
  }
];

/**
 * Official LPU Shuttle & Last-Mile Routes (inspired by LPU Route III Campus Loop & daily student corridors)
 */
export const OFFICIAL_CAMPUS_ROUTES = [
  {
    code: "Route A (Official Loop)",
    name: "Gate 1A → Unipolis → Hostels Loop",
    sourceNote: "Based on LPU Campus Shuttle Route III (Main Gate 1A to Hostels via Baldev Raj Mittal Unipolis)",
    stops: [
      "main-gate-1a",
      "block-30-admissions",
      "unipolis",
      "gh-3-6",
      "bh-5-8-apartments",
      "bh-1-4",
      "gh-1-2"
    ],
    frequencyPeak: "Every 6–8 mins (hold-until-full delays common)",
    frequencyNormal: "Every 10–12 mins"
  },
  {
    code: "Route B (Academic Express)",
    name: "Hostels → Block 34 → Block 55–58",
    sourceNote: "High-demand morning class-change corridor to distant blocks (Student S6 evidence)",
    stops: [
      "bh-5-8-apartments",
      "bh-1-4",
      "gh-1-2",
      "block-14-hospital",
      "block-34-cse",
      "block-55-58"
    ],
    frequencyPeak: "Every 5–7 mins (packed by Block 14)",
    frequencyNormal: "Every 8–10 mins"
  },
  {
    code: "Route C (Event & Gate Connector)",
    name: "Main Gate 1A → Block 14 → Block 55–58",
    sourceNote: "Direct entry-to-south-end corridor & festival surge route (Students S1, S2 evidence)",
    stops: [
      "main-gate-1a",
      "unipolis",
      "block-14-hospital",
      "block-34-cse",
      "block-55-58"
    ],
    frequencyPeak: "Every 7–9 mins (15–20 min wait during events)",
    frequencyNormal: "Every 10 mins"
  }
];

/**
 * Preset Testing Routes for CP5 / CP6 Live Field Testing & CP7 Showcase Demo
 */
export const TEST_ROUTE_PRESETS = [
  {
    id: "test-distant-block",
    badge: "Test 1 • Distant Block Rush",
    title: "Gate 1A → Block 55–58 (Far End)",
    origin: "main-gate-1a",
    dest: "block-55-58",
    scenario: "peak",
    testPrompt: "You have an 8:50 AM lecture in Block 55 (18-min walk). Decide whether to wait or walk."
  },
  {
    id: "test-hostel-cse",
    badge: "Test 2 • Hostel Morning Peak",
    title: "BH 5–8 & Apartments → Block 34 (CSE)",
    origin: "bh-5-8-apartments",
    dest: "block-34-cse",
    scenario: "peak",
    testPrompt: "Shuttles leave BH 5–8 already full during class change. Check live queue before walking out."
  },
  {
    id: "test-navratri-surge",
    badge: "Test 3 • Festival / Event Surge",
    title: "Unipolis Arena → Block 55–58",
    origin: "unipolis",
    dest: "block-55-58",
    scenario: "surge",
    testPrompt: "Heavy post-event crowd at Baldev Raj Mittal Unipolis (Student S1 scenario). Compare Walk vs. Wait."
  },
  {
    id: "test-last-mile",
    badge: "Test 4 • Last-Mile Gate Exit",
    title: "GH 1 & 2 → Main Gate 1A (Auto Stand)",
    origin: "gh-1-2",
    dest: "main-gate-1a",
    scenario: "normal",
    testPrompt: "Heading out to Gate 1A for Phagwara/Jalandhar bus or e-rickshaw during normal hours."
  }
];

/**
 * Pairwise walking time (in minutes) and standard shuttle ride time (in minutes)
 * Symmetric lookup helper handles both directions cleanly.
 */
const ROUTE_MATRIX = {
  "main-gate-1a|block-30-admissions": { walk: 4, ride: 2 },
  "main-gate-1a|unipolis": { walk: 8, ride: 4 },
  "main-gate-1a|gh-1-2": { walk: 9, ride: 4 },
  "main-gate-1a|gh-3-6": { walk: 11, ride: 5 },
  "main-gate-1a|block-14-hospital": { walk: 8, ride: 4 },
  "main-gate-1a|block-34-cse": { walk: 12, ride: 6 },
  "main-gate-1a|bh-1-4": { walk: 11, ride: 5 },
  "main-gate-1a|bh-5-8-apartments": { walk: 14, ride: 7 },
  "main-gate-1a|block-55-58": { walk: 18, ride: 9 },

  "block-30-admissions|unipolis": { walk: 5, ride: 3 },
  "block-30-admissions|gh-1-2": { walk: 6, ride: 3 },
  "block-30-admissions|gh-3-6": { walk: 8, ride: 4 },
  "block-30-admissions|block-14-hospital": { walk: 6, ride: 3 },
  "block-30-admissions|block-34-cse": { walk: 10, ride: 5 },
  "block-30-admissions|bh-1-4": { walk: 9, ride: 4 },
  "block-30-admissions|bh-5-8-apartments": { walk: 12, ride: 6 },
  "block-30-admissions|block-55-58": { walk: 16, ride: 8 },

  "unipolis|gh-1-2": { walk: 6, ride: 3 },
  "unipolis|gh-3-6": { walk: 7, ride: 4 },
  "unipolis|block-14-hospital": { walk: 5, ride: 3 },
  "unipolis|block-34-cse": { walk: 7, ride: 4 },
  "unipolis|bh-1-4": { walk: 8, ride: 4 },
  "unipolis|bh-5-8-apartments": { walk: 10, ride: 5 },
  "unipolis|block-55-58": { walk: 13, ride: 6 },

  "gh-1-2|gh-3-6": { walk: 4, ride: 2 },
  "gh-1-2|block-14-hospital": { walk: 6, ride: 3 },
  "gh-1-2|block-34-cse": { walk: 8, ride: 4 },
  "gh-1-2|bh-1-4": { walk: 7, ride: 3 },
  "gh-1-2|bh-5-8-apartments": { walk: 9, ride: 5 },
  "gh-1-2|block-55-58": { walk: 14, ride: 7 },

  "gh-3-6|block-14-hospital": { walk: 7, ride: 4 },
  "gh-3-6|block-34-cse": { walk: 9, ride: 5 },
  "gh-3-6|bh-1-4": { walk: 6, ride: 3 },
  "gh-3-6|bh-5-8-apartments": { walk: 8, ride: 4 },
  "gh-3-6|block-55-58": { walk: 15, ride: 7 },

  "block-14-hospital|block-34-cse": { walk: 6, ride: 3 },
  "block-14-hospital|bh-1-4": { walk: 8, ride: 4 },
  "block-14-hospital|bh-5-8-apartments": { walk: 10, ride: 5 },
  "block-14-hospital|block-55-58": { walk: 12, ride: 6 },

  "block-34-cse|bh-1-4": { walk: 9, ride: 5 },
  "block-34-cse|bh-5-8-apartments": { walk: 11, ride: 5 },
  "block-34-cse|block-55-58": { walk: 9, ride: 5 },

  "bh-1-4|bh-5-8-apartments": { walk: 4, ride: 2 },
  "bh-1-4|block-55-58": { walk: 15, ride: 7 },

  "bh-5-8-apartments|block-55-58": { walk: 17, ride: 8 }
};

export function getRouteMetrics(originId, destId) {
  if (originId === destId) {
    return { walk: 0, ride: 0 };
  }
  const key1 = `${originId}|${destId}`;
  const key2 = `${destId}|${originId}`;
  return ROUTE_MATRIX[key1] || ROUTE_MATRIX[key2] || { walk: 12, ride: 6 };
}

export const CROWD_LEVELS = {
  green: {
    id: "green",
    label: "Low Crowd (Seats Available)",
    shortLabel: "LOW CROWD",
    badgeText: "GREEN • Board Next Shuttle",
    extraWaitMins: 0,
    estimatedQueue: "2–5 students waiting",
    colorClass: "status-green"
  },
  amber: {
    id: "amber",
    label: "Moderate Crowd (1 Shuttle Wait)",
    shortLabel: "MODERATE",
    badgeText: "AMBER • 1 Shuttle Wait",
    extraWaitMins: 6,
    estimatedQueue: "10–14 students waiting",
    colorClass: "status-amber"
  },
  red: {
    id: "red",
    label: "Packed / Exam & Event Surge",
    shortLabel: "PACKED / SURGE",
    badgeText: "RED • Heavy Crowding",
    extraWaitMins: 14,
    estimatedQueue: "22+ students waiting (2+ shuttles)",
    colorClass: "status-red"
  }
};

export const DEMO_SCENARIOS = {
  normal: {
    name: "Normal Class Hours",
    description: "Regular mid-day movement with predictable 6–8 min shuttle flow.",
    stops: {
      "main-gate-1a": { crowd: "green", minsSinceLastShuttle: 3, reportsCount: 4 },
      "block-30-admissions": { crowd: "green", minsSinceLastShuttle: 2, reportsCount: 3 },
      "unipolis": { crowd: "green", minsSinceLastShuttle: 5, reportsCount: 2 },
      "gh-1-2": { crowd: "green", minsSinceLastShuttle: 3, reportsCount: 4 },
      "gh-3-6": { crowd: "amber", minsSinceLastShuttle: 5, reportsCount: 5 },
      "block-14-hospital": { crowd: "green", minsSinceLastShuttle: 2, reportsCount: 2 },
      "block-34-cse": { crowd: "green", minsSinceLastShuttle: 4, reportsCount: 6 },
      "bh-1-4": { crowd: "green", minsSinceLastShuttle: 4, reportsCount: 3 },
      "bh-5-8-apartments": { crowd: "amber", minsSinceLastShuttle: 5, reportsCount: 4 },
      "block-55-58": { crowd: "amber", minsSinceLastShuttle: 6, reportsCount: 4 }
    }
  },
  peak: {
    name: "8:50 AM Class-Change Rush",
    description: "High morning demand toward Block 34 & Block 55–58; shuttles filling at hostel origin.",
    stops: {
      "main-gate-1a": { crowd: "red", minsSinceLastShuttle: 2, reportsCount: 14 },
      "block-30-admissions": { crowd: "amber", minsSinceLastShuttle: 3, reportsCount: 6 },
      "unipolis": { crowd: "amber", minsSinceLastShuttle: 5, reportsCount: 5 },
      "gh-1-2": { crowd: "amber", minsSinceLastShuttle: 6, reportsCount: 9 },
      "gh-3-6": { crowd: "red", minsSinceLastShuttle: 2, reportsCount: 11 },
      "block-14-hospital": { crowd: "amber", minsSinceLastShuttle: 4, reportsCount: 7 },
      "block-34-cse": { crowd: "red", minsSinceLastShuttle: 3, reportsCount: 12 },
      "bh-1-4": { crowd: "red", minsSinceLastShuttle: 1, reportsCount: 18 },
      "bh-5-8-apartments": { crowd: "red", minsSinceLastShuttle: 2, reportsCount: 16 },
      "block-55-58": { crowd: "red", minsSinceLastShuttle: 9, reportsCount: 11 }
    }
  },
  surge: {
    name: "Exam Week / Navratri Festival Surge",
    description: "Severe crowding at Unipolis & Hostel stops; walking beats waiting for distant blocks.",
    stops: {
      "main-gate-1a": { crowd: "red", minsSinceLastShuttle: 1, reportsCount: 24 },
      "block-30-admissions": { crowd: "red", minsSinceLastShuttle: 2, reportsCount: 13 },
      "unipolis": { crowd: "red", minsSinceLastShuttle: 1, reportsCount: 31 },
      "gh-1-2": { crowd: "red", minsSinceLastShuttle: 3, reportsCount: 19 },
      "gh-3-6": { crowd: "red", minsSinceLastShuttle: 2, reportsCount: 18 },
      "block-14-hospital": { crowd: "red", minsSinceLastShuttle: 2, reportsCount: 15 },
      "block-34-cse": { crowd: "red", minsSinceLastShuttle: 4, reportsCount: 17 },
      "bh-1-4": { crowd: "red", minsSinceLastShuttle: 2, reportsCount: 21 },
      "bh-5-8-apartments": { crowd: "red", minsSinceLastShuttle: 1, reportsCount: 23 },
      "block-55-58": { crowd: "red", minsSinceLastShuttle: 11, reportsCount: 16 }
    }
  }
};

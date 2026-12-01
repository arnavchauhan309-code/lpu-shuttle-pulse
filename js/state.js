/**
 * LocalStorage State & Live Decision Engine for LPU ShuttlePulse (P05)
 * Zero driver dependency: updates come from student QR check-ins & stop timestamps.
 */

import { LPU_STOPS, CROWD_LEVELS, DEMO_SCENARIOS, OFFICIAL_CAMPUS_ROUTES, getRouteMetrics } from "./data.js";

const STORAGE_KEY = "lpu_shuttle_pulse_v2";

function buildInitialState(scenarioKey = "peak") {
  const scenario = DEMO_SCENARIOS[scenarioKey] || DEMO_SCENARIOS.peak;
  const now = Date.now();
  const stopStates = {};

  LPU_STOPS.forEach((stop) => {
    const preset = scenario.stops[stop.id] || {
      crowd: "green",
      minsSinceLastShuttle: 4,
      reportsCount: 3
    };
    stopStates[stop.id] = {
      crowd: preset.crowd,
      lastShuttleTimestamp: now - preset.minsSinceLastShuttle * 60 * 1000,
      lastCheckInTimestamp: now - 2 * 60 * 1000,
      reportsCount: preset.reportsCount
    };
  });

  return {
    activeScenario: scenarioKey,
    stops: stopStates,
    activityLog: [
      {
        time: now - 2 * 60 * 1000,
        stopId: "bh-1-4",
        message: "BH 1–4: Packed queue (2 shuttles full)"
      },
      {
        time: now - 4 * 60 * 1000,
        stopId: "main-gate-1a",
        message: "Main Gate 1A: Shuttle departed via Unipolis → Block 55"
      }
    ]
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = buildInitialState("peak");
      saveState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    // Ensure all stops exist if upgrading from older version
    if (!parsed.stops || !parsed.stops["main-gate-1a"]) {
      const fresh = buildInitialState("peak");
      saveState(fresh);
      return fresh;
    }
    return parsed;
  } catch (e) {
    return buildInitialState("peak");
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("Unable to persist to localStorage:", e);
  }
}

export function applyScenario(scenarioKey) {
  const fresh = buildInitialState(scenarioKey);
  saveState(fresh);
  return fresh;
}

export function submitCrowdCheckIn(stopId, crowdLevel) {
  const state = loadState();
  const now = Date.now();
  if (!state.stops[stopId]) return state;

  state.stops[stopId].crowd = crowdLevel;
  state.stops[stopId].lastCheckInTimestamp = now;
  state.stops[stopId].reportsCount = (state.stops[stopId].reportsCount || 0) + 1;

  const stopObj = LPU_STOPS.find((s) => s.id === stopId);
  const crowdObj = CROWD_LEVELS[crowdLevel];
  state.activityLog.unshift({
    time: now,
    stopId,
    message: `${stopObj ? stopObj.name : stopId}: Marked ${crowdObj.shortLabel}`
  });
  state.activityLog = state.activityLog.slice(0, 8);

  saveState(state);
  return state;
}

export function logShuttleDeparted(stopId) {
  const state = loadState();
  const now = Date.now();
  if (!state.stops[stopId]) return state;

  state.stops[stopId].lastShuttleTimestamp = now;
  if (state.stops[stopId].crowd === "red") {
    state.stops[stopId].crowd = "amber";
  } else if (state.stops[stopId].crowd === "amber") {
    state.stops[stopId].crowd = "green";
  }

  const stopObj = LPU_STOPS.find((s) => s.id === stopId);
  state.activityLog.unshift({
    time: now,
    stopId,
    message: `${stopObj ? stopObj.name : stopId}: Shuttle just departed`
  });
  state.activityLog = state.activityLog.slice(0, 8);

  saveState(state);
  return state;
}

export function formatClockTime(timestampMs) {
  const d = new Date(timestampMs);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function getMinutesAgo(timestampMs) {
  return Math.max(0, Math.floor((Date.now() - timestampMs) / 60000));
}

export function findMatchingRoute(originId, destId) {
  for (const route of OFFICIAL_CAMPUS_ROUTES) {
    if (route.stops.includes(originId) && route.stops.includes(destId)) {
      return route;
    }
  }
  return OFFICIAL_CAMPUS_ROUTES[2];
}

/**
 * Core Walk vs. Wait Decision Engine
 * Calculates estimated shuttle wait + ride vs. direct walking time.
 */
export function evaluateWalkVsWait(originId, destId, stopState) {
  const stopInfo = LPU_STOPS.find((s) => s.id === originId) || LPU_STOPS[0];
  const crowdInfo = CROWD_LEVELS[stopState.crowd] || CROWD_LEVELS.green;
  const route = getRouteMetrics(originId, destId);
  const matchingCorridor = findMatchingRoute(originId, destId);

  const minsSinceLast = getMinutesAgo(stopState.lastShuttleTimestamp);
  const cycleRemaining =
    minsSinceLast <= 2
      ? stopInfo.baseIntervalMins
      : Math.max(2, stopInfo.baseIntervalMins - (minsSinceLast % stopInfo.baseIntervalMins));

  const estimatedWaitMins = cycleRemaining + crowdInfo.extraWaitMins;
  const totalShuttleJourneyMins = estimatedWaitMins + route.ride;
  const walkMins = route.walk;

  const timeSavedByWalking = totalShuttleJourneyMins - walkMins;
  const shouldWalk =
    originId !== destId &&
    (timeSavedByWalking >= 2 || (stopState.crowd === "red" && walkMins <= totalShuttleJourneyMins));

  let verdictTitle = "";
  let verdictReason = "";
  let recommendationType = "wait";

  if (originId === destId) {
    recommendationType = "same";
    verdictTitle = "You Are Already at This Stop";
    verdictReason = "Select a different destination block to compare Walk vs. Wait times.";
  } else if (shouldWalk) {
    recommendationType = "walk";
    verdictTitle = `WALK NOW — Save ~${Math.max(2, timeSavedByWalking)} mins`;
    verdictReason =
      minsSinceLast <= 2
        ? `A shuttle just departed ${minsSinceLast === 0 ? "moments" : minsSinceLast + " min"} ago and stop crowd is ${crowdInfo.shortLabel}. Walking takes ${walkMins} mins vs. ~${totalShuttleJourneyMins} mins via shuttle.`
        : `High stop crowding (${crowdInfo.estimatedQueue}) means you will likely miss the next shuttle. Walking (${walkMins} mins) beats waiting + riding (~${totalShuttleJourneyMins} mins).`;
  } else {
    recommendationType = "wait";
    const savedByShuttle = Math.max(1, walkMins - totalShuttleJourneyMins);
    verdictTitle = `WAIT FOR SHUTTLE — Save ~${savedByShuttle} mins`;
    verdictReason = `Next shuttle on ${matchingCorridor.code} expected in ~${estimatedWaitMins} mins (${crowdInfo.shortLabel}). Total shuttle trip (~${totalShuttleJourneyMins} mins) is faster than a ${walkMins}-min walk.`;
  }

  return {
    originInfo: stopInfo,
    crowdInfo,
    matchingCorridor,
    minsSinceLast,
    lastShuttleClock: formatClockTime(stopState.lastShuttleTimestamp),
    estimatedWaitMins,
    rideMins: route.ride,
    totalShuttleJourneyMins,
    walkMins,
    recommendationType,
    verdictTitle,
    verdictReason
  };
}

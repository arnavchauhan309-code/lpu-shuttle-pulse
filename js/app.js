/**
 * Interactive 5-Step Student Mobile Flow Controller (CP5 / CP6 / CP7 Prototype)
 * Includes LPU Official Route Directory & 1-Click Testing Route Presets.
 */

import {
  LPU_STOPS,
  CROWD_LEVELS,
  DEMO_SCENARIOS,
  OFFICIAL_CAMPUS_ROUTES,
  TEST_ROUTE_PRESETS
} from "./data.js";
import {
  loadState,
  applyScenario,
  submitCrowdCheckIn,
  logShuttleDeparted,
  evaluateWalkVsWait,
  getMinutesAgo
} from "./state.js";

let appState = loadState();
let currentStep = 1;
let selectedOrigin = "main-gate-1a";
let selectedDest = "block-55-58";
let chosenAction = "wait";
let activeTestMission = null;

function parseUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const stopParam = params.get("stop");
  const destParam = params.get("dest");
  const modeParam = params.get("mode");

  if (stopParam && LPU_STOPS.some((s) => s.id === stopParam)) {
    selectedOrigin = stopParam;
    currentStep = 2;
  }
  if (destParam && LPU_STOPS.some((s) => s.id === destParam)) {
    selectedDest = destParam;
  }
  if (modeParam === "checkin" && stopParam) {
    currentStep = 4;
  }
}

function populateSelects() {
  const originSelect = document.getElementById("origin-select");
  const destSelect = document.getElementById("dest-select");
  if (!originSelect || !destSelect) return;

  originSelect.innerHTML = "";
  destSelect.innerHTML = "";

  LPU_STOPS.forEach((stop) => {
    const opt1 = document.createElement("option");
    opt1.value = stop.id;
    opt1.textContent = `${stop.name} (${stop.zone})`;
    if (stop.id === selectedOrigin) opt1.selected = true;
    originSelect.appendChild(opt1);

    const opt2 = document.createElement("option");
    opt2.value = stop.id;
    opt2.textContent = `${stop.name} (${stop.zone})`;
    if (stop.id === selectedDest) opt2.selected = true;
    destSelect.appendChild(opt2);
  });
}

function renderTestPresets() {
  const container = document.getElementById("test-presets-grid");
  if (!container) return;
  container.innerHTML = "";

  TEST_ROUTE_PRESETS.forEach((preset) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset-card";
    btn.innerHTML = `
      <span class="preset-badge">${preset.badge}</span>
      <strong>${preset.title}</strong>
      <small>${preset.testPrompt}</small>
    `;
    btn.addEventListener("click", () => {
      selectedOrigin = preset.origin;
      selectedDest = preset.dest;
      activeTestMission = preset;
      appState = applyScenario(preset.scenario);

      document.getElementById("origin-select").value = selectedOrigin;
      document.getElementById("dest-select").value = selectedDest;

      document.querySelectorAll(".scenario-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.scenario === preset.scenario);
      });

      showToast(`Loaded ${preset.badge}: Check live status!`);
      goToStep(2);
    });
    container.appendChild(btn);
  });
}

function renderOfficialRoutes() {
  const list = document.getElementById("official-routes-list");
  if (!list) return;
  list.innerHTML = "";

  OFFICIAL_CAMPUS_ROUTES.forEach((route) => {
    const stopNames = route.stops
      .map((id) => {
        const s = LPU_STOPS.find((item) => item.id === id);
        return s ? s.name.split(" (")[0] : id;
      })
      .join(" → ");

    const card = document.createElement("div");
    card.className = "route-dir-card";
    card.innerHTML = `
      <div class="route-dir-top">
        <span class="route-code">${route.code}</span>
        <span class="route-freq">Peak: ${route.frequencyPeak}</span>
      </div>
      <div class="route-title">${route.name}</div>
      <div class="route-stops-chain">${stopNames}</div>
      <div class="route-note">${route.sourceNote}</div>
    `;
    list.appendChild(card);
  });
}

function renderStepper() {
  const stepPills = document.querySelectorAll(".step-pill");
  stepPills.forEach((pill) => {
    const stepNum = Number(pill.dataset.step);
    pill.classList.toggle("active", stepNum === currentStep);
    pill.classList.toggle("completed", stepNum < currentStep);
  });

  const stepPanels = document.querySelectorAll(".step-panel");
  stepPanels.forEach((panel) => {
    const stepNum = Number(panel.dataset.step);
    panel.classList.toggle("hidden", stepNum !== currentStep);
  });
}

function renderLiveData() {
  const stopData = appState.stops[selectedOrigin] || appState.stops["main-gate-1a"];
  const evaluation = evaluateWalkVsWait(selectedOrigin, selectedDest, stopData);
  const destObj = LPU_STOPS.find((s) => s.id === selectedDest) || LPU_STOPS[9];

  // Update Display Board Link with current stop
  const displayLink = document.getElementById("open-display-link");
  if (displayLink) {
    displayLink.href = `display.html?stop=${selectedOrigin}`;
  }

  // Show active test mission banner if running a preset test
  const missionBanner = document.getElementById("active-mission-banner");
  if (missionBanner) {
    if (activeTestMission) {
      missionBanner.classList.remove("hidden");
      document.getElementById("mission-title").textContent = activeTestMission.badge;
      document.getElementById("mission-prompt").textContent = activeTestMission.testPrompt;
    } else {
      missionBanner.classList.add("hidden");
    }
  }

  // Step 2: Live Stop Status
  document.getElementById("s2-stop-name").textContent = evaluation.originInfo.name;
  document.getElementById("s2-stop-landmark").textContent = `${evaluation.originInfo.landmark} • Served by ${evaluation.matchingCorridor.code}`;

  const badge = document.getElementById("s2-crowd-badge");
  badge.textContent = evaluation.crowdInfo.badgeText;
  badge.className = `crowd-badge ${evaluation.crowdInfo.colorClass}`;

  document.getElementById("s2-last-clock").textContent = evaluation.lastShuttleClock;
  document.getElementById("s2-last-ago").textContent =
    evaluation.minsSinceLast === 0
      ? "Just now (< 1 min ago)"
      : `${evaluation.minsSinceLast} min${evaluation.minsSinceLast === 1 ? "" : "s"} ago`;

  document.getElementById("s2-queue-est").textContent = evaluation.crowdInfo.estimatedQueue;
  document.getElementById("s2-report-count").textContent = `${stopData.reportsCount} student check-ins`;

  // Step 3: Walk vs. Wait Comparison Card
  document.getElementById("s3-route-label").textContent = `${evaluation.originInfo.name} → ${destObj.name}`;
  document.getElementById("s3-shuttle-total").textContent = `~${evaluation.totalShuttleJourneyMins} mins`;
  document.getElementById("s3-shuttle-breakdown").textContent = `Wait ~${evaluation.estimatedWaitMins}m + Ride ${evaluation.rideMins}m`;
  document.getElementById("s3-walk-total").textContent = `${evaluation.walkMins} mins`;

  const verdictBox = document.getElementById("s3-verdict-box");
  verdictBox.className = `verdict-box verdict-${evaluation.recommendationType}`;
  document.getElementById("s3-verdict-title").textContent = evaluation.verdictTitle;
  document.getElementById("s3-verdict-reason").textContent = evaluation.verdictReason;

  const btnWalk = document.getElementById("btn-choose-walk");
  const btnWait = document.getElementById("btn-choose-wait");
  if (evaluation.recommendationType === "walk") {
    btnWalk.classList.add("btn-primary-highlight");
    btnWait.classList.remove("btn-primary-highlight");
  } else {
    btnWait.classList.add("btn-primary-highlight");
    btnWalk.classList.remove("btn-primary-highlight");
  }

  // Step 4: Check-In Stop Title
  document.getElementById("s4-stop-title").textContent = evaluation.originInfo.name;

  // Step 5: Boarding Readiness & Summary
  const s5Title = document.getElementById("s5-choice-title");
  const s5Sub = document.getElementById("s5-choice-sub");
  const boardingCard = document.getElementById("s5-boarding-card");
  const walkingCard = document.getElementById("s5-walking-card");

  if (chosenAction === "walk") {
    s5Title.textContent = `Walking to ${destObj.name} (${evaluation.walkMins} mins)`;
    s5Sub.textContent = "Smart call — you avoided an unpredictable stop queue.";
    boardingCard.classList.add("hidden");
    walkingCard.classList.remove("hidden");
  } else {
    s5Title.textContent = `Waiting at ${evaluation.originInfo.name} (~${evaluation.estimatedWaitMins} min wait)`;
    s5Sub.textContent = `Heading to ${destObj.name} • Complete these checks before the shuttle pulls up:`;
    boardingCard.classList.remove("hidden");
    walkingCard.classList.add("hidden");
  }

  renderFeed();
}

function renderFeed() {
  const feedList = document.getElementById("live-feed-list");
  if (!feedList) return;
  feedList.innerHTML = "";

  appState.activityLog.slice(0, 4).forEach((item) => {
    const li = document.createElement("li");
    const mins = getMinutesAgo(item.time);
    const timeLabel = mins === 0 ? "Just now" : `${mins}m ago`;
    li.innerHTML = `<span class="feed-dot"></span><span class="feed-msg">${item.message}</span><span class="feed-time">${timeLabel}</span>`;
    feedList.appendChild(li);
  });
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

function goToStep(stepNumber) {
  currentStep = Math.max(1, Math.min(5, stepNumber));
  renderStepper();
  renderLiveData();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function bindEvents() {
  document.querySelectorAll(".step-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      goToStep(Number(pill.dataset.step));
    });
  });

  const originSelect = document.getElementById("origin-select");
  const destSelect = document.getElementById("dest-select");
  originSelect.addEventListener("change", (e) => {
    selectedOrigin = e.target.value;
    activeTestMission = null;
    renderLiveData();
  });
  destSelect.addEventListener("change", (e) => {
    selectedDest = e.target.value;
    activeTestMission = null;
    renderLiveData();
  });

  document.getElementById("btn-swap-stops").addEventListener("click", () => {
    const temp = selectedOrigin;
    selectedOrigin = selectedDest;
    selectedDest = temp;
    originSelect.value = selectedOrigin;
    destSelect.value = selectedDest;
    renderLiveData();
  });

  document.getElementById("btn-s1-next").addEventListener("click", () => {
    if (selectedOrigin === selectedDest) {
      showToast("Pick a different destination block to compare Walk vs. Wait.");
      return;
    }
    goToStep(2);
  });

  document.getElementById("btn-s2-back").addEventListener("click", () => goToStep(1));
  document.getElementById("btn-s2-next").addEventListener("click", () => goToStep(3));

  document.querySelectorAll(".btn-shuttle-left").forEach((btn) => {
    btn.addEventListener("click", () => {
      appState = logShuttleDeparted(selectedOrigin);
      renderLiveData();
      showToast("Logged! Last-shuttle timestamp updated to right now.");
    });
  });

  document.getElementById("btn-s3-back").addEventListener("click", () => goToStep(2));
  document.getElementById("btn-choose-walk").addEventListener("click", () => {
    chosenAction = "walk";
    goToStep(5);
  });
  document.getElementById("btn-choose-wait").addEventListener("click", () => {
    chosenAction = "wait";
    goToStep(4);
  });

  document.querySelectorAll(".crowd-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const level = btn.dataset.level;
      appState = submitCrowdCheckIn(selectedOrigin, level);
      chosenAction = "wait";
      showToast(`Thanks! Stop crowd updated to ${CROWD_LEVELS[level].shortLabel}.`);
      goToStep(5);
    });
  });

  document.getElementById("btn-s4-skip").addEventListener("click", () => {
    goToStep(5);
  });

  document.getElementById("btn-restart").addEventListener("click", () => {
    activeTestMission = null;
    goToStep(1);
  });

  document.querySelectorAll(".scenario-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.scenario;
      appState = applyScenario(key);
      document.querySelectorAll(".scenario-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderLiveData();
      showToast(`Loaded scenario: ${DEMO_SCENARIOS[key].name}`);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  parseUrlParams();
  populateSelects();
  renderTestPresets();
  renderOfficialRoutes();
  bindEvents();

  document.querySelectorAll(".scenario-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.scenario === appState.activeScenario);
  });

  renderStepper();
  renderLiveData();

  setInterval(() => {
    appState = loadState();
    renderLiveData();
  }, 30000);
});

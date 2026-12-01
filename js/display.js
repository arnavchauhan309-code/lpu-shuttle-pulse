/**
 * Stop-Side "Walk vs. Wait" + Last-Shuttle Timestamp Kiosk Board (display.html)
 */

import { LPU_STOPS } from "./data.js";
import {
  loadState,
  submitCrowdCheckIn,
  logShuttleDeparted,
  evaluateWalkVsWait
} from "./state.js";

let state = loadState();
let activeStopId = "main-gate-1a";

function initStopFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const stopParam = params.get("stop");
  if (stopParam && LPU_STOPS.some((s) => s.id === stopParam)) {
    activeStopId = stopParam;
  }
}

function populateStopSelector() {
  const sel = document.getElementById("display-stop-select");
  if (!sel) return;
  sel.innerHTML = "";
  LPU_STOPS.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.name;
    if (s.id === activeStopId) opt.selected = true;
    sel.appendChild(opt);
  });
}

function updateLiveClock() {
  const clockEl = document.getElementById("board-live-clock");
  if (clockEl) {
    clockEl.textContent = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }
}

function renderBoard() {
  state = loadState();
  const stopInfo = LPU_STOPS.find((s) => s.id === activeStopId) || LPU_STOPS[0];
  const stopState = state.stops[activeStopId] || state.stops["main-gate-1a"];
  const sampleEval = evaluateWalkVsWait(activeStopId, "block-55-58", stopState);

  document.getElementById("board-stop-title").textContent = stopInfo.name;
  document.getElementById("board-stop-sub").textContent = `${stopInfo.zone} • ${stopInfo.landmark}`;

  // Zone 2: Last Shuttle Timestamp
  document.getElementById("board-last-time").textContent = sampleEval.lastShuttleClock;
  document.getElementById("board-last-ago").textContent =
    sampleEval.minsSinceLast === 0
      ? "DEPARTED JUST NOW"
      : `${sampleEval.minsSinceLast} MIN${sampleEval.minsSinceLast === 1 ? "" : "S"} AGO`;

  // Zone 3: 3-Colour Crowd Flag
  const flagCard = document.getElementById("board-crowd-card");
  flagCard.className = `board-card crowd-flag-${sampleEval.crowdInfo.id}`;
  document.getElementById("board-crowd-status").textContent = sampleEval.crowdInfo.shortLabel;
  document.getElementById("board-crowd-desc").textContent = sampleEval.crowdInfo.label;
  document.getElementById("board-queue-count").textContent = sampleEval.crowdInfo.estimatedQueue;

  // Zone 1: Walk vs. Wait Destination Table
  const tbody = document.getElementById("board-destinations-body");
  tbody.innerHTML = "";

  const keyDestinations = LPU_STOPS.filter((s) => s.id !== activeStopId);
  keyDestinations.forEach((dest) => {
    const res = evaluateWalkVsWait(activeStopId, dest.id, stopState);
    const tr = document.createElement("tr");

    const decisionBadge =
      res.recommendationType === "walk"
        ? `<span class="decision-pill pill-walk">WALK NOW (${res.walkMins}m)</span>`
        : `<span class="decision-pill pill-wait">WAIT (~${res.totalShuttleJourneyMins}m)</span>`;

    tr.innerHTML = `
      <td>
        <strong>${dest.name}</strong>
        <div class="td-sub">${dest.landmark}</div>
      </td>
      <td class="num-col">${res.walkMins} mins</td>
      <td class="num-col">~${res.totalShuttleJourneyMins} mins <span class="td-sub">(Wait ~${res.estimatedWaitMins}m)</span></td>
      <td class="action-col">${decisionBadge}</td>
    `;
    tbody.appendChild(tr);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initStopFromUrl();
  populateStopSelector();
  updateLiveClock();
  renderBoard();

  document.getElementById("display-stop-select").addEventListener("change", (e) => {
    activeStopId = e.target.value;
    renderBoard();
  });

  document.getElementById("board-btn-departed").addEventListener("click", () => {
    state = logShuttleDeparted(activeStopId);
    renderBoard();
  });

  document.querySelectorAll(".board-crowd-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state = submitCrowdCheckIn(activeStopId, btn.dataset.level);
      renderBoard();
    });
  });

  setInterval(updateLiveClock, 1000);
  setInterval(renderBoard, 15000);
});

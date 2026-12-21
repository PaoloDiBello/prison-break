/* Prison Break — Back Office: store module
   localStorage persistence for the weekly tracker. */

import { state } from "./bo-state.js";

export function saveTracker() {
  try {
    localStorage.setItem("pb_tracker_" + state.tracker.facility, JSON.stringify(state.tracker));
  } catch (e) {
    // localStorage may be blocked
  }
}

export function loadTracker(facility) {
  try {
    const raw = localStorage.getItem("pb_tracker_" + facility);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // ignore
  }
  return null;
}

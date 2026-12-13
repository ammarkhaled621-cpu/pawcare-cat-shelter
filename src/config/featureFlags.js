// Feature flags for optional features.
// Only Kano "Attractive" features are flagged. The Must-be and Performance
// features (shift list, join/cancel, training check, warnings, cat and trip
// information, coordinator dashboard, large text) are the MVP core and are
// never switched off. Every flag is on by default, so the app behaves the same
// as before; a flag can be set to false to ship or test the app without it.
export const FEATURES = Object.freeze({
  // K11 – UNDO button in the message after "Cancel my place" (FR-17).
  undoCancel: true,
  // K12 – "Only shifts I can join" filter on the Volunteer Dashboard (FR-20).
  onlyEligibleFilter: true,
});

export const isEnabled = (name) => FEATURES[name] === true;

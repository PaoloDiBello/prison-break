/* Prison Break — Back Office: state module
   Single source of truth. Every other module reads from and mutates this object.
   Zero dependencies. Offline-capable. */

export const DEFAULTS = {
  bedCostPerYear: 61000, // $115.8B corrections ÷ ~1.9M confined (indicative system average)
  nationalConfined: 1884871,
};

export const LEVER_COST_PER_PERSON = {
  education: 2500,
  reentry: 1500,
  records: 300,
  pretrial: 500,
};

export const state = {
  jurisdiction: null,
  place: "",
  confined: DEFAULTS.nationalConfined,
  admissions: 7600000,
  bedCost: DEFAULTS.bedCostPerYear,
  targetFreed: 0,
  levers: {},
  tracker: {
    facility: "jail",
    name: "",
    startPop: 0,
    targets: { admissions: 0, releases: 0, returns: 0, completion: 0 },
    days: [],
  },
};

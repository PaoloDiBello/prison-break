/* Prison Break — entry point for index.html.
   assets/data.js (window.PB_DATA) and assets/model.js (window.PB_MODEL) load first
   as classic scripts. This module starts the page parts in the original order. */

import { initDossier } from "./site-dossier.js";
import { initJourney } from "./site-journey.js";
import { initFacility } from "./site-facility.js";
import { initBrief } from "./brief.js";
import { initHero } from "./hero.js";
import { initNav } from "./site-nav.js";

initDossier();
initJourney();
initFacility();
initBrief();
initHero();
initNav();

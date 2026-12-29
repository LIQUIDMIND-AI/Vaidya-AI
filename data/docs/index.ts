import type { KnowledgeDoc } from "@/lib/types";
import { sopAntibiotic } from "./sop-antibiotic";
import { sopNeedlestick } from "./sop-needlestick";
import { sopFalls } from "./sop-falls";
import { sopDischarge } from "./sop-discharge";
import { nabhMom } from "./nabh-mom";
import { nabhHic } from "./nabh-hic";
import { polOrbit } from "./pol-orbit";
import { polMeridian } from "./pol-meridian";
import { polClearpath } from "./pol-clearpath";
import { formulary } from "./formulary";
import { pmjayPackages } from "./pmjay-packages";
import { circCashless } from "./circ-cashless";

/** The 12 synthetic knowledge documents behind Ask Vaidya, the knowledge hub and every citation. */
export const docs: KnowledgeDoc[] = [
  sopAntibiotic,
  sopNeedlestick,
  sopFalls,
  sopDischarge,
  nabhMom,
  nabhHic,
  polOrbit,
  polMeridian,
  polClearpath,
  formulary,
  pmjayPackages,
  circCashless,
];

export const docById = (id: string) => docs.find((d) => d.id === id);

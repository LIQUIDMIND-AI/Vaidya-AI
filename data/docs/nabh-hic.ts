import type { KnowledgeDoc } from "@/lib/types";

// Synthetic demo document written in the style of accreditation standards. Not an official text.
export const nabhHic: KnowledgeDoc = {
  id: "nabh-hic",
  title: "NABH-style Standards: Hospital Infection Control (HIC)",
  type: "NABH",
  source: "pdf",
  owner: "Infection Control Committee",
  version: "v3.0",
  updatedAt: "2026-10-20",
  usedBy: ["nurse", "doctor", "surgeon", "icu", "diagnostics", "support", "operations", "stores", "leadership"],
  pages: [
    {
      n: 1,
      sections: [
        {
          heading: "HIC 1: Hand hygiene: the 5 moments",
          text: [
            "Hands are cleaned with alcohol hand rub for 20 to 30 seconds, or with soap and water for 40 to 60 seconds when they are visibly soiled, at each of these 5 moments.",
            "1. Before touching a patient.",
            "2. Before a clean or aseptic procedure.",
            "3. After a risk of exposure to body fluid.",
            "4. After touching a patient.",
            "5. After touching the patient's surroundings.",
            "Infection control nurses observe at least 200 hand hygiene opportunities in each clinical area every month. The hospital target for hand hygiene compliance is 85% or above, and results are displayed in each ward.",
          ].join("\n"),
        },
        {
          heading: "HIC 2: Personal protective equipment",
          text: [
            "1. Gloves, masks, gowns, aprons and eye protection are chosen by the task and the risk of exposure, and are always available at the point of care.",
            "2. Gloves are changed between patients and between a dirty and a clean task on the same patient; gloves do not replace hand hygiene.",
            "3. Use of protective equipment must never be reduced as a cost-saving measure; savings are to come from better ordering, less wastage and less expiry.",
            "4. Stores keep a minimum of 14 days of protective equipment for every clinical area and review this level before the monsoon season.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 2,
      sections: [
        {
          heading: "HIC 3: Biomedical waste segregation",
          text: [
            "Waste is separated at the point where it is produced, into colour-coded containers.",
            "1. Yellow bag: soiled dressings, cotton, plaster casts, body parts, and items soaked with blood or body fluid.",
            "2. Red bag: contaminated plastic that can be recycled, such as tubing, intravenous sets, catheters, urine bags, gloves and syringes without needles.",
            "3. White translucent puncture-proof container: needles, syringes with fixed needles, scalpel blades and other sharp metal.",
            "4. Blue box: broken or discarded glass such as vials and ampoules, and metal implants.",
            "5. General waste such as paper and food goes in the black or green bin and must not be mixed with biomedical waste.",
          ].join("\n"),
        },
        {
          heading: "HIC 4: Sharps handling",
          text: [
            "1. The person who uses a sharp is responsible for disposing of it at once in the puncture-proof container at the point of use.",
            "2. Needles are never recapped, bent or removed from the syringe by hand.",
            "3. In the operating theatre, sharp instruments are passed in a tray through a neutral zone, not from hand to hand, and the scrub nurse counts needles and blades before closure.",
            "4. Sharps containers are sealed and replaced when three-quarters full.",
            "5. Any sharps injury is managed under the needle-stick injury protocol.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 3,
      sections: [
        {
          heading: "HIC 5: Central line care bundle",
          text: [
            "1. Insertion: hand hygiene, full barrier precautions (cap, mask, sterile gown, sterile gloves and a large drape), and skin cleaning with 2% chlorhexidine in alcohol, allowed to dry.",
            "2. The insertion checklist is filled by an observer who can stop the procedure if a step is missed.",
            "3. Maintenance: the need for the central line is reviewed every day on rounds and recorded; the line is removed as soon as it is no longer needed.",
            "4. The hub is scrubbed with an alcohol swab for 15 seconds before each access.",
            "5. Transparent dressings are changed every 7 days and gauze dressings every 2 days, or earlier if damp, loose or soiled.",
          ].join("\n"),
        },
        {
          heading: "HIC 6: Endoscope reprocessing log",
          text: [
            "1. Every flexible endoscope is cleaned at the bedside immediately after use, leak tested, cleaned manually with enzymatic detergent, and then put through high-level disinfection.",
            "2. The reprocessing log records the scope serial number, the patient's UHID, the procedure, the time each step was completed, the disinfectant test strip result, and the name of the technician.",
            "3. A scope that has been stored for more than 7 days is reprocessed before use.",
            "4. The log must allow every scope to be traced to every patient it was used on, so that patients can be contacted if a reprocessing failure is found.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 4,
      sections: [
        {
          heading: "HIC 7: Isolation and bed allocation",
          text: [
            "1. Patients with suspected or confirmed airborne infection, such as pulmonary tuberculosis, measles or chickenpox, are placed in an isolation room and must not be placed in a shared ward bay.",
            "2. Patients with infections spread by contact, such as resistant organisms or infectious diarrhoea, are placed in a single room, or grouped with patients who have the same organism.",
            "3. Patients with very low white cell counts are given a protective single room.",
            "4. The isolation need is written on the admission request so that the bed manager can allocate the right bed the first time.",
          ].join("\n"),
        },
        {
          heading: "HIC 8: Terminal bed cleaning checklist",
          text: [
            "1. After a discharge, transfer or death, housekeeping removes all linen and waste, then cleans from high surfaces to low and from clean areas to dirty.",
            "2. The mattress, bed rails, locker, call bell, intravenous stand, monitor leads and the bathroom are wiped with the approved disinfectant and left wet for the stated contact time.",
            "3. After an isolation patient, curtains are changed and the room is kept empty for the time advised by the infection control nurse.",
            "4. A bed is released for the next patient only after the housekeeping supervisor signs the terminal cleaning checklist.",
            "5. The target time for terminal cleaning of a standard bed is 45 minutes.",
          ].join("\n"),
        },
        {
          heading: "HIC 9: Safe specimen collection and labelling",
          text: [
            "1. Label every sample at the bedside, immediately after collection, with two patient identifiers; never label tubes in advance.",
            "2. Use the lavender-top EDTA tube for a complete blood count and HbA1c, and the light-blue citrate tube for clotting tests.",
            "3. Use the red or yellow-top tube for serum tests such as kidney and liver function, and the grey-top fluoride tube for blood glucose.",
            "4. A sample in the wrong tube, or one that is unlabelled, clotted or underfilled, is rejected and collected again, and the reason is recorded.",
            "5. Samples are carried in a closed, leak-proof box, never in the hand or pocket.",
          ].join("\n"),
        },
      ],
    },
  ],
};

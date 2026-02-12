import { db } from "./db";
import { projects, projectDecisions } from "@shared/schema";
import { eq } from "drizzle-orm";

interface DecisionGateEntry {
  dgNumber: string;
  impactIfDelayed: string;
  status: string;
  mustComplete2026: boolean;
  deadline: string | null;
  workstreamName: string;
}

async function seedDecisionGates() {
  const decisionGates: DecisionGateEntry[] = [
    { dgNumber: "DG-0", impactIfDelayed: "Competing narratives; misaligned priorities", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Weekly executive reporting as system of record" },
    { dgNumber: "DG-A", impactIfDelayed: "Gaps in audit materials; repeat findings", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Audit responses (Commercial)" },
    { dgNumber: "DG-B", impactIfDelayed: "Manual control risk; recurring minor findings", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Fast lending HMDA documentation - long + long-term control" },
    { dgNumber: "DG-1", impactIfDelayed: "Role ambiguity; hiring/permissions blocked; RM burden persists", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Small Commercial Credit PM structure - stand-up, title, scope, boundaries" },
    { dgNumber: "DG-2", impactIfDelayed: "Credit PM team cannot operate; rework/manual workarounds", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "nCino roles & permissions for Credit PMs (enable Day-1 work)" },
    { dgNumber: "DG-3", impactIfDelayed: "Duplicate discovery; unclear ownership; missed control uplift", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "PRA expansion (from BB → Credit)" },
    { dgNumber: "DG-3a", impactIfDelayed: "Rollout slippage; Ops not ready for cutover", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "PRA operational readiness (once Credit approves use)" },
    { dgNumber: "DG-4", impactIfDelayed: "Orders without applications; regulatory exposure", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Appraisal governance & ordering controls (centralization)" },
    { dgNumber: "DG-5", impactIfDelayed: "Reg B timing/documentation gaps; audit risk", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Adverse action capture for existing exposures (Credit + Commercial)" },
    { dgNumber: "DG-6", impactIfDelayed: "Misstated risk dashboards; user distrust", status: "pending", mustComplete2026: true, deadline: "Dec 31, 2026", workstreamName: "Covenant & waiver automation remediation (go/no-go gates)" },
    { dgNumber: "DG-6a", impactIfDelayed: "Leadership blind spots; inaccurate dashboards", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Covenant exception reporting visibility fix (under-count)" },
    { dgNumber: "DG-7", impactIfDelayed: "Pipeline staleness; uneven adoption", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "CCD rollout (cadence, scope, training)" },
    { dgNumber: "DG-9", impactIfDelayed: "Repeat findings; manual exposure persists", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "CMTA loan advance redesign (phase 1 digital / phase 2 centralized)" },
    { dgNumber: "DG-10", impactIfDelayed: "Noise continues; credibility issues in reporting", status: "pending", mustComplete2026: true, deadline: "Dec 31, 2026", workstreamName: "02/20: Operational Ticklers vs. DEs (definitions, ownership, rules)" },
    { dgNumber: "DG-11", impactIfDelayed: "Throughput strain; misaligned staffing after role shifts", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Annual Review segmentation & resourcing (post-Credit shift)" },
    { dgNumber: "DG-8", impactIfDelayed: "Duplicative pilots; unclear sponsorship", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Veratin evaluation (CDD/Intake/referrals) - governance & PAC" },
    { dgNumber: "DG-12", impactIfDelayed: "Inconsistent approvals; audit questions", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Legal waiver governance (nCino SOR; legal input + credit approval)" },
    { dgNumber: "DG-13", impactIfDelayed: "Manual burden persists; slower reliability", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "AI/automation for reporting (within bank constraints)" },
    { dgNumber: "DG-5a", impactIfDelayed: "Population cannot be evidenced; compliance risk remains", status: "pending", mustComplete2026: true, deadline: "Apr 30, 2026", workstreamName: "ECOA (Reg B) reinforcement: joint intent & real-estate application documentation" },
    { dgNumber: "DG-22", impactIfDelayed: "Loss of RCBM credibility; ET capacity diverted from higher-impact fixes", status: "pending", mustComplete2026: true, deadline: "Jun 30, 2026", workstreamName: "Investment mgmt collateral coding & reconciliation (Trust Fi-Tek vs. loan records)" },
    { dgNumber: "DG-23", impactIfDelayed: "Portal expanded without addressing usability and customer friction", status: "pending", mustComplete2026: true, deadline: "Nov 30, 2026", workstreamName: "Customer Portal - decision to defer broad activation pending foundational fixes" },
    { dgNumber: "DG-24", impactIfDelayed: "MFA solution fails to address field pain; Portal adoption resistance persists", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "MFA options for nCino / Customer Portal - confirm limitations (no SMS) and approve acceptable alternatives" },
    { dgNumber: "DG-26", impactIfDelayed: "Leaders cannot trust rollups; dashboards continue to misstate ownership", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Complete Territory build for accurate rollups (Territory → Region → RM)" },
    { dgNumber: "DG-27", impactIfDelayed: "Stale pipeline/production; misaligned coverage", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Data cleanup: reassign accounts tied to inactive/former RMs" },
    { dgNumber: "DG-28", impactIfDelayed: "Leaders remain reliant on 'My' widgets/spreadsheets", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Dashboard quick wins: Territory/Region pipeline (C&I vs. CRE)" },
    { dgNumber: "DG-29", impactIfDelayed: "Ongoing distrust in nCino totals; RM confusion", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Performance & incentive: income reconciliation (nCino ↔ official source)" },
    { dgNumber: "DG-25", impactIfDelayed: "Features promoted without business validation; rework and distrust", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "ET demo acceptance criteria before promote to prod (tie demos to business)" },
    { dgNumber: "DG-30", impactIfDelayed: "Slow adoption and inconsistent cleanup; foundational fixes stall", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "PLRM rollout forum to support Territory build & data cleanup (communications & external)" },
    { dgNumber: "DG-37", impactIfDelayed: "Inconsistent reporting; misaligned ownership; portfolio confusion", status: "pending", mustComplete2026: true, deadline: null, workstreamName: "Region Definition - adopt Coverage Based Region as authoritative; Booked Region as secondary tag" },
  ];

  console.log(`Seeding ${decisionGates.length} decision gates...`);

  const allProjects = await db.select().from(projects);
  let matched = 0;
  let unmatched = 0;

  for (const dg of decisionGates) {
    const project = allProjects.find(p => p.name === dg.workstreamName);
    if (!project) {
      console.log(`  WARN: No project found for "${dg.workstreamName}"`);
      unmatched++;
      continue;
    }

    await db.insert(projectDecisions).values({
      projectId: project.id,
      title: `${dg.dgNumber}: ${dg.impactIfDelayed}`,
      decisionType: "other",
      status: "pending",
      decisionMaker: null,
      deadline: dg.deadline,
      outcome: dg.mustComplete2026 ? "Must complete in 2026" : null,
    });

    matched++;
    console.log(`  Created ${dg.dgNumber} for: ${project.name}`);
  }

  console.log(`\nDone! Created ${matched} decision gates. ${unmatched} unmatched.`);
  process.exit(0);
}

seedDecisionGates().catch((err) => {
  console.error("Failed to seed decision gates:", err);
  process.exit(1);
});

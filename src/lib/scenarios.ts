import type {
  ExperienceLevel,
  Milestone,
  RoleFocus,
  ScenarioConfig,
  TeamMember,
  ToolAssignment
} from '@/types/likhi';

export const ROLE_CARDS: Array<{
  id: RoleFocus;
  title: string;
  summary: string;
  teamNote: string;
}> = [
  {
    id: 'BA',
    title: 'Business Analyst (BA)',
    summary:
      'Focuses on elicitation, real-time use cases, functional & non-functional cases, BRDs/FRDs, user stories, process/gap analysis, acceptance criteria, and BA interviews.',
    teamNote: 'Auto-assigns PM, Client Stakeholder, Solution Architect, QA/UAT Lead, Senior BA Mentor & Interview Panel.'
  },
  {
    id: 'PM',
    title: 'Project Manager (PM)',
    summary:
      'Focuses on scope, milestones, dependencies, RAID, sprint/release planning, status reporting, change requests, UAT, go-live readiness, and PM interviews.',
    teamNote: 'Auto-assigns Delivery Manager, Lead BA, Client Stakeholder, Solution Architect, QA/UAT Lead & Interview Panel.'
  },
  {
    id: 'BOTH',
    title: 'Both (BA + PM)',
    summary:
      'Covers end-to-end BA and PM responsibilities across requirements, planning, change control, UAT, and governance.',
    teamNote: 'Auto-assigns Delivery Manager and full cross-functional project team.'
  }
];

export const EXPERIENCE_OPTIONS: Array<{ id: ExperienceLevel; description: string }> = [
  {
    id: 'Fresher / Beginner',
    description: 'Foundational requirements gathering, real-time use cases, functional cases, and user stories.'
  },
  {
    id: 'Intermediate',
    description: 'Process mapping, gap analysis, functional/non-functional trade-offs, and backlog/sprint planning.'
  },
  {
    id: 'Advanced',
    description: 'Change requests, scope/timeline conflicts, UAT coordination, steering reviews, and go-live readiness.'
  },
  {
    id: '3+ Years Experienced',
    description: 'High-ambiguity enterprise scenarios, multi-stakeholder friction, architectural/delivery trade-offs, risk escalation, and senior/lead-level case & behavioral interviews.'
  },
  {
    id: 'Interview-Focused',
    description: 'Mock interview rounds using behavioral and case questions only (scaled to Fresher or 3+ Years).'
  }
];

export const SKILL_OPTIONS: string[] = [
  'Elicitation & stakeholder interviews',
  'Real-time use cases & functional cases',
  'BRDs/FRDs & user stories',
  'Process mapping (BPMN/UML) & gap analysis',
  'Agile/Scrum or hybrid backlog/sprint/milestone planning',
  'RAID logs, status reporting & change requests',
  'UAT coordination, steering reviews & go-live readiness'
];

const SCENARIOS: Record<string, ScenarioConfig> = {
  'Banking / Financial Services': {
    clientName: 'Meridian Retail Bank',
    region: 'India / APAC (Digital Lending)',
    projectTitle: 'Instant Digital Loan Origination & KYC Modernization',
    size: 'Enterprise (16-week release window, 4 squads)',
    deliveryModel: 'Hybrid Agile (2-week Scrum sprints + gated release milestones)',
    deliveryRationale:
      'Loan origination rules require iterative sprint validation with ops teams, while security and audit sign-offs require formal milestone gates.',
    stakeholder: { name: 'Meera Krishnan', title: 'VP, Retail Lending Ops' },
    sponsor: { name: 'Vikramaditya Rao', title: 'SVP, Digital Banking' },
    initialTension:
      'Meera demands 45-second instant loan pre-approval in Phase 1, while the Solution Architect warns legacy core-banking APIs only support batch sync every 15 minutes.',
    ktBrief: {
      systemLandscape: [
        'Digital Channel Web/App -> API Gateway -> Loan Origination Engine',
        'Legacy Core Banking System (CBS) — 15-min batch sync constraint',
        'External KYC Verification Provider (P95 target < 2s)'
      ],
      businessDrivers: [
        'Eliminate manual re-entry for 80% standard retail loan applications',
        'Provide real-time status visibility to branch & ops supervisors'
      ],
      simulatedAssumptions: [
        'Simulated SLA: 99.9% uptime during business hours (8 AM – 10 PM)',
        'Simulated Volume: ~12,000 applications/day peak'
      ]
    }
  },
  Healthcare: {
    clientName: 'CareBridge Regional Health Network',
    region: 'North America (14 Outpatient Clinics)',
    projectTitle: 'Unified Patient Intake, Insurance Eligibility & Telehealth Scheduling',
    size: 'Mid-to-Large (14-week implementation)',
    deliveryModel: 'Iterative Agile (2-week sprints with clinical UAT gates)',
    deliveryRationale:
      'Front-desk workflows need rapid clinical feedback, while EHR integration requires structured sprint-end verification.',
    stakeholder: { name: 'Dr. Kavita Nair', title: 'Director of Clinical Operations' },
    sponsor: { name: 'David Chen', title: 'CIO, CareBridge' },
    initialTension:
      'Clinical Ops wants zero double-entry at reception on Day 1, while QA flags 11 unmapped payer eligibility error codes that could silently drop appointments.',
    ktBrief: {
      systemLandscape: [
        'Patient Intake Portal -> Integration Bus -> EHR Scheduling Core',
        'Payer Eligibility Clearinghouse API (11 unmapped error codes)'
      ],
      businessDrivers: [
        'Cut average clinic check-in time by 40% (simulated target)',
        'Zero silent appointment drops on failed eligibility checks'
      ],
      simulatedAssumptions: [
        'Simulated Volume: 4,500 patient check-ins/day across 14 clinics'
      ]
    }
  },
  'Retail / E-commerce': {
    clientName: 'VerveStyle Omnichannel Retail',
    region: 'UK & EU (120 Stores + Web/App)',
    projectTitle: 'Buy-Online-Pick-Up-In-Store (BOPIS) & Real-Time Inventory Allocation',
    size: 'Large Omnichannel Rollout (12-week peak deadline)',
    deliveryModel: 'Scrum (2-week sprints, strict MoSCoW scope boxing)',
    deliveryRationale:
      'Fixed seasonal peak deadline requires ruthless Must-Have prioritization and rapid store-pilot validation.',
    stakeholder: { name: 'Ananya Sharma', title: 'Head of Omnichannel Store Ops' },
    sponsor: { name: 'Marcus Sterling', title: 'Chief Digital Officer' },
    initialTension:
      'Store Ops wants a 2-hour pickup SLA across all 120 stores on Day 1, while the Architect warns store POS inventory sync lags by 20 minutes during flash sales.',
    ktBrief: {
      systemLandscape: [
        'E-commerce Storefront -> Order Management System (OMS)',
        'Store POS Inventory Ledger (20-min sync lag under peak load)'
      ],
      businessDrivers: [
        'Launch BOPIS before holiday peak without overselling store stock',
        'Clear fallback rules when store stock is depleted mid-order'
      ],
      simulatedAssumptions: [
        'Simulated Peak: 25,000 orders/day across 120 stores'
      ]
    }
  },
  Telecom: {
    clientName: 'AetherTel Mobility',
    region: 'Southeast Asia (Postpaid & Enterprise Fiber)',
    projectTitle: 'Self-Service Plan Migration, eSIM Activation & Billing Dispute Portal',
    size: 'Enterprise BSS Transformation (18-week Phase 1)',
    deliveryModel: 'Hybrid / SAFe-lite (PI milestones + 2-week delivery sprints)',
    deliveryRationale:
      'Billing engine cutovers require strict dependency and regression gates alongside iterative portal UX delivery.',
    stakeholder: { name: 'Suresh Menon', title: 'Head of Customer Experience' },
    sponsor: { name: 'Elena Rostova', title: 'VP, BSS Delivery' },
    initialTension:
      'CX wants mid-cycle plan upgrades live immediately, while Billing/QA warns pro-rata invoice rules are undefined for enterprise family plans.',
    ktBrief: {
      systemLandscape: [
        'Self-Service Portal -> BSS Orchestrator -> Billing & Rating Engine',
        'eSIM Provisioning Gateway'
      ],
      businessDrivers: [
        'Reduce call-center plan-change volume by 35% (simulated target)',
        'Zero billing discrepancies on mid-cycle pro-rata upgrades'
      ],
      simulatedAssumptions: [
        'Simulated Subscriber Base: 1.8M active postpaid lines'
      ]
    }
  }
};

export function getScenarioForDomain(domain: string): ScenarioConfig {
  if (SCENARIOS[domain]) return SCENARIOS[domain];
  return {
    clientName: `${domain} Enterprise Corp`,
    region: 'Global Multi-Site Operations',
    projectTitle: `${domain} Core Workflow & Client Portal Modernization`,
    size: 'Mid-to-Large (14-week Phase 1 delivery)',
    deliveryModel: 'Scrum (2-week sprints with formal UAT & Steering gates)',
    deliveryRationale:
      'Iterative sprints enable early stakeholder validation while milestone gates protect scope, integration quality, and go-live readiness.',
    stakeholder: { name: 'Meera Krishnan', title: 'Head of Operations' },
    sponsor: { name: 'Vikramaditya Rao', title: 'Executive Sponsor' },
    initialTension:
      'Operations wants full automation in Phase 1 under a tight deadline, while Architecture and QA flag legacy integration latency and missing exception rules.',
    ktBrief: {
      systemLandscape: [
        'Client Web Portal -> API Gateway -> Core Operations Engine',
        'Legacy System Integration Layer (async fallback required)'
      ],
      businessDrivers: [
        'Eliminate manual handoffs for primary operational workflows',
        'Enforce end-to-end auditability and exception visibility'
      ],
      simulatedAssumptions: [
        'Simulated Baseline: 14-week Phase 1 delivery window'
      ]
    }
  };
}

export function getTeamRoster(roleFocus: RoleFocus, scenario: ScenarioConfig): TeamMember[] {
  const roster: TeamMember[] = [
    {
      id: 'stakeholder',
      name: scenario.stakeholder.name,
      role: `Client Stakeholder (${scenario.stakeholder.title})`,
      priority: 'Aggressive timeline, business outcomes, minimal manual workarounds'
    },
    {
      id: 'architect',
      name: 'Arjun Mehta',
      role: 'Solution Architect',
      priority: 'API feasibility, NFRs, latency, edge-case resilience, avoiding tech debt'
    },
    {
      id: 'qa',
      name: 'Priya Iyer',
      role: 'QA / UAT Lead',
      priority: 'Testable acceptance criteria, exception flows, defect triage, UAT exit gates'
    }
  ];

  if (roleFocus === 'BA') {
    roster.unshift({
      id: 'pm',
      name: 'Rohan Deshmukh',
      role: 'Project Manager',
      priority: 'Schedule baseline, dependency tracking, scope control, sprint commitments'
    });
    roster.push({
      id: 'mentor',
      name: 'Nandini Rao',
      role: 'Senior BA Mentor',
      priority: 'BABOK rigor, real-time use cases, Socratic coaching, 80% quality bar'
    });
  } else if (roleFocus === 'PM') {
    roster.unshift({
      id: 'dm',
      name: 'Siddharth Kapoor',
      role: 'Delivery Manager',
      priority: 'Margin, RAID governance, escalations, steering readiness, delivery predictability'
    });
    roster.push({
      id: 'lead_ba',
      name: 'Kavya Verma',
      role: 'Lead Business Analyst',
      priority: 'BRD/FRD clarity, MoSCoW scope trade-offs, RTM completeness'
    });
  } else {
    roster.unshift({
      id: 'dm',
      name: 'Siddharth Kapoor',
      role: 'Delivery Manager',
      priority: 'Executive governance, margin/timeline trade-offs, escalation control'
    });
    roster.push({
      id: 'mentor',
      name: 'Nandini Rao',
      role: 'Senior BA / Delivery Mentor',
      priority: 'End-to-end BA+PM traceability, Socratic coaching, 80% quality bar'
    });
  }

  return roster;
}

export function getAssignedTooling(): ToolAssignment[] {
  return [
    { tool: 'Jira / Azure DevOps', purpose: 'Epics, user stories, sprint backlog, and defect triage' },
    { tool: 'Confluence / Docs', purpose: 'Versioned BRD/FRD, real-time use cases, functional cases, and MoMs' },
    { tool: 'Lucidchart / Draw.io', purpose: 'BPMN As-Is/To-Be process maps and UML use case / sequence diagrams' },
    { tool: 'Traceability & Control Sheets', purpose: 'RTM, RAID log, Change Request (CR) log, and UAT sign-off tracker' }
  ];
}

export function tailorScenarioToSkills(
  base: ScenarioConfig,
  targetSkills: string[] = []
): ScenarioConfig {
  const cleanSkills = targetSkills.map((s) => s.trim()).filter(Boolean);
  if (cleanSkills.length === 0) return base;

  const skillSummary = cleanSkills.slice(0, 5).join(', ');
  return {
    ...base,
    ktBrief: {
      systemLandscape: [...base.ktBrief.systemLandscape],
      businessDrivers: [
        ...base.ktBrief.businessDrivers,
        `Skill-Aligned Delivery Focus: ${skillSummary}`
      ],
      simulatedAssumptions: [
        ...base.ktBrief.simulatedAssumptions,
        `Project tailored to practitioner skills: ${skillSummary}`
      ]
    }
  };
}

export function getMilestones(
  roleFocus: RoleFocus,
  experienceLevel: ExperienceLevel,
  targetSkills: string[] = []
): Milestone[] {
  const applySkillTailoring = (items: Milestone[]): Milestone[] => {
    const cleanSkills = targetSkills.map((s) => s.trim()).filter(Boolean);
    if (cleanSkills.length === 0) return items;

    const joined = cleanSkills.join(' ').toLowerCase();
    const skillLabel = cleanSkills.slice(0, 4).join(', ');

    return items.map((m, idx) => {
      if (idx === 0) {
        return {
          ...m,
          objective: `${m.objective} (Tailored to your skills: ${skillLabel}.)`
        };
      }
      if (idx === 1 && /sql|data|api|integration|use case|bpmn|process|requirement/.test(joined)) {
        return {
          ...m,
          objective: `${m.objective} Focus heavily on ${cleanSkills.filter((s) => /sql|data|api|integration|use case|bpmn|process|requirement/i.test(s)).slice(0, 3).join(', ') || skillLabel}.`
        };
      }
      if (idx === 2 && /raid|risk|budget|scrum|agile|sprint|jira|change|governance/.test(joined)) {
        return {
          ...m,
          objective: `${m.objective} Apply ${cleanSkills.filter((s) => /raid|risk|budget|scrum|agile|sprint|jira|change|governance/i.test(s)).slice(0, 3).join(', ') || skillLabel}.`
        };
      }
      if (idx === items.length - 1 && /uat|test|qa|defect|release|go-live/.test(joined)) {
        return {
          ...m,
          objective: `${m.objective} Validate with ${cleanSkills.filter((s) => /uat|test|qa|defect|release|go-live/i.test(s)).slice(0, 3).join(', ') || skillLabel}.`
        };
      }
      return m;
    });
  };

  if (experienceLevel === 'Interview-Focused') {
    return applySkillTailoring([
      {
        id: 'M1',
        title: 'Behavioral & Stakeholder Conflict Round',
        objective: 'Answer structured STAR behavioral questions on ambiguity, pushback, and alignment.',
        passBar: 80
      },
      {
        id: 'M2',
        title: 'Live Case & Edge-Case Problem Solving',
        objective: 'Deconstruct a real-time client scenario with actors, exception flows, and trade-offs.',
        passBar: 80
      },
      {
        id: 'M3',
        title: 'Executive / Panel Stress Test',
        objective: 'Defend scope, RAID, or requirements decisions under executive scrutiny.',
        passBar: 80
      }
    ]);
  }

  if (roleFocus === 'PM') {
    return applySkillTailoring([
      {
        id: 'M1',
        title: 'KT Alignment, Kick-Off MoM & Initial RAID Baseline',
        objective: 'Complete KT alignment, capture Kick-Off MoM (decisions, owners, dates), and baseline initial RAID.',
        passBar: 80
      },
      {
        id: 'M2',
        title: 'WBS, Milestone Plan & Dependency Alignment',
        objective: 'Build a realistic delivery schedule aligned with Architect & QA constraints.',
        passBar: 80
      },
      {
        id: 'M3',
        title: 'Mid-Flight Change Request & Scope Trade-Off',
        objective: 'Evaluate a client CR with effort/schedule impact and MoSCoW options for Steering approval.',
        passBar: 80
      },
      {
        id: 'M4',
        title: 'UAT Exit, Status Reporting & Go-Live Readiness',
        objective: 'Drive defect triage, UAT sign-off criteria, and Go/No-Go steering readiness.',
        passBar: 80
      }
    ]);
  }

  if (roleFocus === 'BOTH') {
    return applySkillTailoring([
      {
        id: 'M1',
        title: 'KT Alignment, Elicitation & Scope Baseline',
        objective: 'Complete KT, run stakeholder discovery, log MoM decisions, and establish MoSCoW + initial RAID.',
        passBar: 80
      },
      {
        id: 'M2',
        title: 'Real-Time Use Cases, Functional Cases & RTM (v0.2 -> v1.0)',
        objective: 'Author complete use cases (main/alternate/exception flows), NFRs, and link to RTM.',
        passBar: 80
      },
      {
        id: 'M3',
        title: 'Sprint Planning & Formal Change Request Control',
        objective: 'Resolve mid-flight CR impact across architecture, QA, and timeline.',
        passBar: 80
      },
      {
        id: 'M4',
        title: 'UAT Coordination, Steering Review & Go-Live',
        objective: 'Verify RTM test coverage, UAT sign-off, and executive Go/No-Go readiness.',
        passBar: 80
      }
    ]);
  }

  return applySkillTailoring([
    {
      id: 'M1',
      title: 'KT Alignment, Stakeholder Elicitation & Kick-Off MoM',
      objective: 'Complete KT, ask targeted discovery questions, surface constraints, and log a structured MoM.',
      passBar: 80
    },
    {
      id: 'M2',
      title: 'Real-Time Use Cases & Functional Cases',
      objective: 'Write a complete use case (actors, trigger, pre/post-conditions, main/alternate/exception flows, edge cases, NFRs).',
      passBar: 80
    },
    {
      id: 'M3',
      title: 'User Stories, Acceptance Criteria & RTM',
      objective: 'Break requirements into testable Given/When/Then stories and link them in the RTM.',
      passBar: 80
    },
    {
      id: 'M4',
      title: 'Mid-Flight CR Impact & UAT Readiness',
      objective: 'Assess a late requirement change, update versioned specs (v1.0 -> v1.1), and support QA UAT sign-off.',
      passBar: 80
    }
  ]);
}

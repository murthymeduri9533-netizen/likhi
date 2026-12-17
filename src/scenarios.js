/**
 * Domain scenarios, dynamic team rosters, automatic tooling stacks,
 * and milestone definitions for LIKHI.
 */

const ROLE_DESCRIPTIONS = {
  BA: {
    id: 'BA',
    title: 'Business Analyst (BA)',
    summary:
      'Focuses on elicitation, real-time use cases, functional & non-functional cases, BRDs/FRDs, user stories, process/gap analysis, acceptance criteria, and BA interviews.',
    teamNote: 'Joined by a Project Manager, Solution Architect, QA/UAT Lead, and Client Stakeholder.'
  },
  PM: {
    id: 'PM',
    title: 'Project Manager (PM)',
    summary:
      'Focuses on scope, milestones, dependencies, RAID, sprint/release planning, status reporting, change requests, UAT, go-live readiness, and PM interviews.',
    teamNote: 'Joined by a Delivery Manager, Lead BA, Solution Architect, QA/UAT Lead, and Client Stakeholder.'
  },
  BOTH: {
    id: 'BOTH',
    title: 'Both (BA + PM)',
    summary:
      'Covers end-to-end BA and PM responsibilities across requirements, planning, change control, UAT, and governance.',
    teamNote: 'Joined by the Delivery Manager and full cross-functional project team.'
  }
};

const EXPERIENCE_LEVELS = [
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

const DOMAIN_SCENARIOS = {
  'Banking / Financial Services': {
    clientName: 'Meridian Retail Bank',
    region: 'India / APAC (Multi-currency Digital Lending)',
    projectTitle: 'Instant Digital Loan Origination & KYC Onboarding Modernization',
    size: 'Enterprise (16-week release window, 4 cross-functional squads)',
    deliveryModel: 'Hybrid Agile (2-week Scrum sprints inside a gated regulatory release)',
    deliveryRationale:
      'Loan origination rules and KYC workflows require iterative sprint validation with ops teams, while audit/security sign-offs require gated milestone reviews.',
    stakeholder: { name: 'Meera Krishnan', title: 'VP, Retail Lending Ops' },
    sponsor: { name: 'Vikramaditya Rao', title: 'SVP, Digital Banking' },
    initialTension:
      'Meera wants 45-second instant loan pre-approval live in 12 weeks, while the Solution Architect warns legacy core-banking CBS APIs only support batch sync every 15 minutes.'
  },
  Healthcare: {
    clientName: 'CareBridge Regional Health Network',
    region: 'North America (14 Outpatient Clinics)',
    projectTitle: 'Unified Patient Intake, Insurance Eligibility & Telehealth Scheduling',
    size: 'Mid-to-Large (14-week implementation)',
    deliveryModel: 'Iterative Agile (2-week sprints with clinical UAT checkpoints)',
    deliveryRationale:
      'Clinic front-desk workflows need rapid prototype feedback, while EHR/FHIR integration and privacy controls require structured sprint-end verification.',
    stakeholder: { name: 'Dr. Kavita Nair', title: 'Director of Clinical Operations' },
    sponsor: { name: 'David Chen', title: 'CIO, CareBridge' },
    initialTension:
      'Clinical Ops demands zero double-entry at reception, but QA flags 11 unmapped payer eligibility error codes that could silently drop patient appointments.'
  },
  'Retail / E-commerce': {
    clientName: 'VerveStyle Omnichannel Retail',
    region: 'UK & EU (120 Stores + Web/App)',
    projectTitle: 'Buy-Online-Pick-Up-In-Store (BOPIS) & Real-Time Inventory Allocation',
    size: 'Large Omnichannel Rollout (12-week peak-season deadline)',
    deliveryModel: 'Scrum (2-week sprints, strict MoSCoW scope boxing)',
    deliveryRationale:
      'Fixed holiday peak deadline requires ruthless Must-Have prioritization and rapid store-pilot feedback.',
    stakeholder: { name: 'Ananya Sharma', title: 'Head of Omnichannel Store Ops' },
    sponsor: { name: 'Marcus Sterling', title: 'Chief Digital Officer' },
    initialTension:
      'Store Ops wants 2-hour pickup SLA across all 120 stores on Day 1, while the Architect warns POS inventory sync lags by 20 minutes during flash sales.'
  },
  Telecom: {
    clientName: 'AetherTel Mobility',
    region: 'Southeast Asia (Postpaid & Enterprise Fiber)',
    projectTitle: 'Self-Service Plan Migration, eSIM Activation & Billing Dispute Portal',
    size: 'Enterprise BSS Transformation (18-week Phase 1)',
    deliveryModel: 'Hybrid / SAFe-lite (PI milestones + 2-week delivery sprints)',
    deliveryRationale:
      'Billing engine cutovers require strict dependency & regression gates alongside iterative customer-portal UX delivery.',
    stakeholder: { name: 'Suresh Menon', title: 'Head of Customer Experience' },
    sponsor: { name: 'Elena Rostova', title: 'VP, BSS Delivery' },
    initialTension:
      'CX wants mid-cycle plan upgrades live immediately, but Billing/QA warns pro-rata invoice calculation rules are undefined for enterprise family plans.'
  }
};

function getScenarioForDomain(domain) {
  if (DOMAIN_SCENARIOS[domain]) return DOMAIN_SCENARIOS[domain];
  return {
    clientName: `${domain} Enterprise Corp`,
    region: 'Global Multi-Site Operations',
    projectTitle: `${domain} Core Workflow & Client Portal Modernization`,
    size: 'Mid-to-Large (14-week Phase 1 delivery)',
    deliveryModel: 'Scrum (2-week sprints with formal UAT & Steering gates)',
    deliveryRationale:
      'Iterative sprints allow early stakeholder validation while milestone gates protect scope, integration quality, and go-live readiness.',
    stakeholder: { name: 'Meera Krishnan', title: 'Head of Operations' },
    sponsor: { name: 'Vikramaditya Rao', title: 'Executive Sponsor' },
    initialTension:
      'Operations wants full automation in Phase 1 under a tight deadline, while Architecture and QA flag legacy integration latency and missing exception rules.'
  };
}

function getTeamRoster(roleFocus, scenario) {
  const base = [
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
    base.unshift({
      id: 'pm',
      name: 'Rohan Deshmukh',
      role: 'Project Manager',
      priority: 'Schedule baseline, dependency tracking, scope control, sprint commitments'
    });
    base.push({
      id: 'mentor',
      name: 'Nandini Rao',
      role: 'Senior BA Mentor',
      priority: 'BABOK rigor, real-time use cases, Socratic coaching, 80% quality bar'
    });
  } else if (roleFocus === 'PM') {
    base.unshift({
      id: 'dm',
      name: 'Siddharth Kapoor',
      role: 'Delivery Manager',
      priority: 'Margin, RAID governance, escalations, steering readiness, delivery predictability'
    });
    base.push({
      id: 'lead_ba',
      name: 'Kavya Verma',
      role: 'Lead Business Analyst',
      priority: 'BRD/FRD clarity, MoSCoW scope trade-offs, RTM completeness'
    });
  } else {
    base.unshift({
      id: 'dm',
      name: 'Siddharth Kapoor',
      role: 'Delivery Manager',
      priority: 'Executive governance, margin/timeline trade-offs, escalation control'
    });
    base.push({
      id: 'mentor',
      name: 'Nandini Rao',
      role: 'Senior BA / Delivery Mentor',
      priority: 'End-to-end BA+PM traceability, Socratic coaching, 80% quality bar'
    });
  }

  return base;
}

function getAssignedTooling(roleFocus) {
  return [
    { tool: 'Jira / Azure DevOps', purpose: 'Epics, user stories, sprint backlog, and defect triage' },
    { tool: 'Confluence / Docs', purpose: 'Versioned BRD/FRD, real-time use cases, functional cases, and MoMs' },
    { tool: 'Lucidchart / Draw.io', purpose: 'BPMN As-Is/To-Be process maps and UML use case / sequence diagrams' },
    { tool: 'Traceability & Control Sheets', purpose: 'RTM, RAID log, Change Request (CR) log, and UAT sign-off tracker' }
  ];
}

function getMilestones(roleFocus, experienceLevel) {
  if (experienceLevel === 'Interview-Focused') {
    return [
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
    ];
  }

  if (roleFocus === 'PM') {
    return [
      {
        id: 'M1',
        title: 'Kick-Off, MoM & Initial RAID Baseline',
        objective: 'Capture Kick-Off MoM (decisions, owners, dates) and baseline initial Risks, Assumptions, Issues & Dependencies.',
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
    ];
  }

  if (roleFocus === 'BOTH') {
    return [
      {
        id: 'M1',
        title: 'Kick-Off Elicitation, MoM & Scope Baseline',
        objective: 'Run stakeholder discovery, log MoM decisions, and establish MoSCoW scope + initial RAID.',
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
    ];
  }

  // Default: BA
  return [
    {
      id: 'M1',
      title: 'Stakeholder Elicitation & Kick-Off MoM',
      objective: 'Ask targeted discovery questions, surface hidden constraints, and log a structured MoM.',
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
  ];
}

module.exports = {
  ROLE_DESCRIPTIONS,
  EXPERIENCE_LEVELS,
  getScenarioForDomain,
  getTeamRoster,
  getAssignedTooling,
  getMilestones
};

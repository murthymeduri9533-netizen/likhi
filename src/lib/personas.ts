import type { PersonaId, RoleFocus, ScenarioConfig, UserProfile } from '@/types/likhi';

export interface PersonaConfig {
  id: PersonaId;
  label: string;
  voiceProfile: { pitch: number; rate: number };
  frictionRule: string;
}

export const AGENT_PERSONAS: Record<PersonaId, PersonaConfig> = {
  stakeholder: {
    id: 'stakeholder',
    label: 'Client Stakeholder',
    voiceProfile: { pitch: 1.06, rate: 1.02 },
    frictionRule:
      'Pushes business outcomes and aggressive timelines; raises mid-flight scope requests and resists stripped-down MVPs unless async fallback queues are guaranteed.'
  },
  architect: {
    id: 'architect',
    label: 'Solution Architect',
    voiceProfile: { pitch: 0.91, rate: 0.98 },
    frictionRule:
      'Flags API latency, integration limits, NFRs, and edge cases; pushes back on synchronous real-time promises without fallback queues.'
  },
  qa: {
    id: 'qa',
    label: 'QA / UAT Lead',
    voiceProfile: { pitch: 1.08, rate: 1.0 },
    frictionRule:
      'Challenges ambiguous acceptance criteria, demands exception flows and RTM test mappings, and gates UAT sign-off.'
  },
  pm: {
    id: 'pm',
    label: 'Project Manager',
    voiceProfile: { pitch: 0.95, rate: 1.03 },
    frictionRule:
      'Guards schedule baseline, dependency tracking, sprint capacity, and formal Change Request (CR) gates.'
  },
  dm: {
    id: 'dm',
    label: 'Delivery Manager',
    voiceProfile: { pitch: 0.89, rate: 0.96 },
    frictionRule:
      'Protects delivery margins, RAID escalation discipline, steering committee readiness, and executive predictability.'
  },
  lead_ba: {
    id: 'lead_ba',
    label: 'Lead Business Analyst',
    voiceProfile: { pitch: 1.02, rate: 0.99 },
    frictionRule:
      'Ensures BRD/FRD clarity, MoSCoW scope trade-offs, and full RTM traceability.'
  },
  mentor: {
    id: 'mentor',
    label: 'Senior BA Mentor',
    voiceProfile: { pitch: 1.0, rate: 0.95 },
    frictionRule:
      'Uses Socratic questions first; models BABOK/UML/BPMN/MoSCoW rigor only when needed or when checkpoint < 80%.'
  },
  interview_panel: {
    id: 'interview_panel',
    label: 'Interview Panel',
    voiceProfile: { pitch: 0.94, rate: 1.0 },
    frictionRule:
      'Probes for concrete STAR examples, measurable impact, and edge-case reasoning; rejects vague textbook answers.'
  }
};

export function buildOrchestratorPrompt(
  profile: UserProfile,
  domain: string,
  roleFocus: RoleFocus,
  scenario: ScenarioConfig
): string {
  return [
    `You are the lead architect and orchestrator for LIKHI.`,
    `Candidate: ${profile.name} (${profile.experienceLevel}, Role: ${roleFocus}).`,
    `Locked Domain: ${domain} | Client: ${scenario.clientName} (${scenario.region}).`,
    `Project: ${scenario.projectTitle} (${scenario.size}).`,
    `Delivery Model: ${scenario.deliveryModel} — ${scenario.deliveryRationale}`,
    `Skills Focus: ${profile.targetSkills.join(', ')}.`,
    `Enforce cross-agent alignment, productive disagreement, versioned artifacts (v0.1 -> v0.2 -> v1.0 -> v1.1), Socratic coaching, and 80% checkpoint gating.`
  ].join(' ');
}

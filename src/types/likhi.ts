export type RoleFocus = 'BA' | 'PM' | 'BOTH';

export type ExperienceLevel =
  | 'Fresher / Beginner'
  | 'Intermediate'
  | 'Advanced'
  | '3+ Years Experienced'
  | 'Interview-Focused';

export type ChannelId =
  | 'kt-hub'
  | 'live-meet'
  | 'proj-delivery'
  | 'email-inbox'
  | 'mom-decisions'
  | 'steering-committee'
  | 'mentor-coaching'
  | 'interview-panel';

export type PersonaId =
  | 'stakeholder'
  | 'architect'
  | 'qa'
  | 'pm'
  | 'dm'
  | 'lead_ba'
  | 'mentor'
  | 'interview_panel';

export type ArtifactStatus = 'Draft' | 'In Review' | 'Baselined' | 'Updated Post-CR';

export interface VersionEntry {
  version: string;
  status: ArtifactStatus;
  author: string;
  changeSummary: string;
  timestamp: string;
}

export interface UserProfile {
  name: string;
  email: string;
  targetTitle: string;
  targetSkills: string[];
  experienceLevel: ExperienceLevel;
  interviewScale?: 'Fresher' | '3+ Years' | null;
}

export interface ScenarioConfig {
  clientName: string;
  region: string;
  projectTitle: string;
  size: string;
  deliveryModel: string;
  deliveryRationale: string;
  stakeholder: { name: string; title: string };
  sponsor: { name: string; title: string };
  initialTension: string;
  ktBrief: {
    systemLandscape: string[];
    businessDrivers: string[];
    simulatedAssumptions: string[];
  };
}

export interface TeamMember {
  id: PersonaId;
  name: string;
  role: string;
  priority: string;
}

export interface ToolAssignment {
  tool: string;
  purpose: string;
}

export interface Milestone {
  id: string;
  title: string;
  objective: string;
  passBar: number;
}

export interface ChatMessage {
  id: string;
  channel: ChannelId;
  personaId?: PersonaId;
  speaker: string;
  time: string;
  text: string;
  isUser?: boolean;
}

export interface UseCaseArtifact {
  id: string;
  traceId: string;
  title: string;
  version: string;
  status: ArtifactStatus;
  author: string;
  actor: string;
  trigger: string;
  preconditions: string;
  mainFlow: string;
  alternateFlow: string;
  exceptionFlow: string;
  nfrs: string;
  changeSummary: string;
  versionHistory: VersionEntry[];
}

export interface UserStoryArtifact {
  id: string;
  traceId: string;
  epic: string;
  priority: 'Must' | 'Should' | 'Could' | "Won't";
  points: number;
  version: string;
  status: 'To Do' | 'In Progress' | 'In Review' | 'Done';
  narrative: string;
  acceptanceCriteria: string;
  versionHistory: VersionEntry[];
}

export interface RaidItem {
  id: string;
  type: 'Risk' | 'Assumption' | 'Issue' | 'Dependency';
  description: string;
  impact: 'High' | 'Medium' | 'Low';
  likelihood: 'High' | 'Medium' | 'Low';
  mitigation: string;
  owner: string;
  status: string;
}

export interface MomArtifact {
  id: string;
  version: string;
  status: ArtifactStatus;
  title: string;
  attendees: string;
  decisions: string;
  actions: string;
  versionHistory: VersionEntry[];
}

export interface RtmRow {
  reqId: string;
  brdRef: string;
  useCaseId: string;
  storyId: string;
  priority: string;
  testCaseId: string;
  crRef: string;
  status: string;
}

export interface UatItem {
  id: string;
  traceId: string;
  title: string;
  severity: 'Critical' | 'High' | 'Medium';
  status: string;
  owner: string;
}

export interface RaciRow {
  deliverable: string;
  R: string;
  A: string;
  C: string;
  I: string;
}

export interface ChangeRequestItem {
  id: string;
  title: string;
  version: string;
  status: string;
  impact: string;
  description: string;
  versionHistory: VersionEntry[];
}

export interface ProcessNode {
  step: string;
  lane: string;
  label: string;
  type: 'start' | 'task' | 'gateway' | 'end' | 'exception';
}

export interface RubricCriterionResult {
  id: string;
  label: string;
  maxPoints: number;
  score: number;
}

export interface TokenUsageRecord {
  id: string;
  personaId: PersonaId;
  channel: ChannelId;
  milestoneId: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  timestamp: string;
}

export interface TokenUsageSummary {
  totalInputTokens: number;
  totalOutputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  softCapTokens: number;
  hardCapTokens: number;
  byPersona: Partial<Record<PersonaId, number>>;
  byChannel: Partial<Record<ChannelId, number>>;
  byMilestone: Record<string, number>;
  records: TokenUsageRecord[];
}

export interface CheckpointResult {
  milestoneId: string;
  title: string;
  score: number;
  passed: boolean;
  rubricBreakdown: RubricCriterionResult[];
  strengths: string[];
  gaps: string[];
  timestamp: string;
}

export interface VdiProvisioning {
  deviceId: string;
  corporateEmail: string;
  tempPassword: string;
  passwordConfigured: boolean;
  provisionedApps: Array<{
    id: string;
    name: string;
    category: string;
    status: 'Provisioned' | 'Active';
  }>;
}

export interface LikhiSession {
  id: string;
  createdAt: string;
  profile: UserProfile;
  domain: string;
  roleFocus: RoleFocus;
  scenario: ScenarioConfig;
  team: TeamMember[];
  tooling: ToolAssignment[];
  milestones: Milestone[];
  currentMilestoneIndex: number;
  ktCompleted: boolean;
  vdiProvisioning?: VdiProvisioning;
  checkpointHistory: CheckpointResult[];
  tokenUsage: TokenUsageSummary;
  artifacts: {
    useCases: UseCaseArtifact[];
    userStories: UserStoryArtifact[];
    raidLog: RaidItem[];
    moms: MomArtifact[];
    rtm: RtmRow[];
    uatTrackers: UatItem[];
    raciMatrix: RaciRow[];
    changeRequests: ChangeRequestItem[];
    processFlow: { title: string; nodes: ProcessNode[] };
  };
  messages: ChatMessage[];
}

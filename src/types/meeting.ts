export interface SourceBackedSignal {
  label: string;
  evidence: string;
  interpretation: string;
}

export interface MeetingMetadata {
  meetingDate: string;
  advisorName: string;
  clientHouseholdName: string;
  participants: string[];
  meetingType: string;
}

export interface ClientProfile {
  householdMembers: string[];
  lifeStage: string;
  employmentStatus: string[];
  dependents: string;
  communicationPreferences: string[];
}

export interface Goal {
  title: string;
  timeframe: string;
  priority: "low" | "medium" | "high" | "unknown";
  evidence: string;
}

export interface FinancialFact {
  category: string;
  fact: string;
  sourceQuote: string;
}

export interface ConcernOrRisk {
  type: string;
  description: string;
  evidence: string;
  severity: "low" | "medium" | "high" | "unknown";
}

export interface MeetingOutcome {
  decision: string;
  owner: string;
  dueDate: string;
  status: "decided" | "pending" | "unresolved";
}

export interface RelationshipSignal extends SourceBackedSignal {
  sentiment: "positive" | "neutral" | "strained" | "unknown";
}

export interface OpenLoop {
  item: string;
  owner: string;
  neededBy: string;
  whyItMatters: string;
}

export interface MisalignmentFlag {
  conflict: string;
  whyItMatters: string;
  evidence: string[];
  recommendedAdvisorResponse: string;
}

export interface EmotionalCue extends SourceBackedSignal {
  emotion: "hesitation" | "confidence" | "stress" | "uncertainty" | "discomfort" | "relief" | "unknown";
}

export interface ActionItem {
  task: string;
  owner: "advisor" | "client" | "both";
  priority: "low" | "medium" | "high";
  dueDate: string;
}

export interface AdvisorOpportunity {
  opportunity: string;
  type: "planning" | "education" | "service_expansion";
  rationale: string;
  suggestedPositioning: string;
}

export interface FollowUpWorkflow {
  advisorActionItems: ActionItem[];
  clientActionItems: ActionItem[];
  recommendedNextMeetingTopics: string[];
  suggestedFollowUpFraming: string;
  unresolvedItems: string[];
}

export interface MeetingIntelligence {
  meeting_metadata: MeetingMetadata;
  client_profile: ClientProfile;
  goals: Goal[];
  financial_facts: FinancialFact[];
  concerns_and_risks: ConcernOrRisk[];
  meeting_outcomes: MeetingOutcome[];
  relationship_signals: RelationshipSignal[];
  open_loops: OpenLoop[];
  hesitation_signals: SourceBackedSignal[];
  confidence_signals: SourceBackedSignal[];
  emotional_cues: EmotionalCue[];
  misalignment_flags: MisalignmentFlag[];
  unresolved_decisions: string[];
  risk_flags: ConcernOrRisk[];
  advisor_opportunities: AdvisorOpportunity[];
  follow_up_workflow: FollowUpWorkflow;
}

export type MeetingData = MeetingIntelligence;

export interface GeneratedOutputs {
  clientSummary: string;
  advisorBrief: string;
}

export interface AnalyzeMeetingResponse {
  data: MeetingIntelligence;
  outputs: GeneratedOutputs;
}

import type { MeetingIntelligence } from "@/types/meeting";

const requiredTopLevelKeys: Array<keyof MeetingIntelligence> = [
  "meeting_metadata",
  "client_profile",
  "goals",
  "financial_facts",
  "concerns_and_risks",
  "meeting_outcomes",
  "relationship_signals",
  "open_loops",
  "hesitation_signals",
  "confidence_signals",
  "emotional_cues",
  "misalignment_flags",
  "unresolved_decisions",
  "risk_flags",
  "advisor_opportunities",
  "follow_up_workflow"
];

const priorityValues = ["low", "medium", "high", "unknown"] as const;
const severityValues = ["low", "medium", "high", "unknown"] as const;
const meetingOutcomeStatusValues = ["decided", "pending", "unresolved"] as const;
const sentimentValues = ["positive", "neutral", "strained", "unknown"] as const;
const emotionValues = ["hesitation", "confidence", "stress", "uncertainty", "discomfort", "relief", "unknown"] as const;
const actionOwnerValues = ["advisor", "client", "both"] as const;
const actionPriorityValues = ["low", "medium", "high"] as const;
const opportunityTypeValues = ["planning", "education", "service_expansion"] as const;

type ObjectRecord = Record<string, unknown>;

function isObject(value: unknown): value is ObjectRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function assertObject(value: unknown, path: string): ObjectRecord {
  if (!isObject(value)) {
    throw new Error(`Extraction validation failed: ${path} must be an object.`);
  }

  return value;
}

function assertString(value: unknown, path: string): void {
  if (typeof value !== "string") {
    throw new Error(`Extraction validation failed: ${path} must be a string.`);
  }
}

function assertStringArray(value: unknown, path: string): void {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new Error(`Extraction validation failed: ${path} must be an array of strings.`);
  }
}

function assertEnum<T extends readonly string[]>(value: unknown, values: T, path: string): void {
  if (typeof value !== "string" || !values.includes(value)) {
    throw new Error(`Extraction validation failed: ${path} must be one of ${values.join(", ")}.`);
  }
}

function assertArray(value: unknown, path: string, validateItem: (item: unknown, itemPath: string) => void): void {
  if (!Array.isArray(value)) {
    throw new Error(`Extraction validation failed: ${path} must be an array.`);
  }

  value.forEach((item, index) => validateItem(item, `${path}[${index}]`));
}

function assertSourceBackedSignal(value: unknown, path: string): void {
  const item = assertObject(value, path);
  assertString(item.label, `${path}.label`);
  assertString(item.evidence, `${path}.evidence`);
  assertString(item.interpretation, `${path}.interpretation`);
}

function assertConcernOrRisk(value: unknown, path: string): void {
  const item = assertObject(value, path);
  assertString(item.type, `${path}.type`);
  assertString(item.description, `${path}.description`);
  assertString(item.evidence, `${path}.evidence`);
  assertEnum(item.severity, severityValues, `${path}.severity`);
}

function assertActionItem(value: unknown, path: string): void {
  const item = assertObject(value, path);
  assertString(item.task, `${path}.task`);
  assertEnum(item.owner, actionOwnerValues, `${path}.owner`);
  assertEnum(item.priority, actionPriorityValues, `${path}.priority`);
  assertString(item.dueDate, `${path}.dueDate`);
}

export function validateMeetingData(value: unknown): MeetingIntelligence {
  const candidate = assertObject(value, "response");
  const missingKeys = requiredTopLevelKeys.filter((key) => !(key in candidate));

  if (missingKeys.length > 0) {
    throw new Error(`Extraction result is missing required keys: ${missingKeys.join(", ")}`);
  }

  const metadata = assertObject(candidate.meeting_metadata, "meeting_metadata");
  assertString(metadata.meetingDate, "meeting_metadata.meetingDate");
  assertString(metadata.advisorName, "meeting_metadata.advisorName");
  assertString(metadata.clientHouseholdName, "meeting_metadata.clientHouseholdName");
  assertStringArray(metadata.participants, "meeting_metadata.participants");
  assertString(metadata.meetingType, "meeting_metadata.meetingType");

  const clientProfile = assertObject(candidate.client_profile, "client_profile");
  assertStringArray(clientProfile.householdMembers, "client_profile.householdMembers");
  assertString(clientProfile.lifeStage, "client_profile.lifeStage");
  assertStringArray(clientProfile.employmentStatus, "client_profile.employmentStatus");
  assertString(clientProfile.dependents, "client_profile.dependents");
  assertStringArray(clientProfile.communicationPreferences, "client_profile.communicationPreferences");

  assertArray(candidate.goals, "goals", (valueItem, path) => {
    const item = assertObject(valueItem, path);
    assertString(item.title, `${path}.title`);
    assertString(item.timeframe, `${path}.timeframe`);
    assertEnum(item.priority, priorityValues, `${path}.priority`);
    assertString(item.evidence, `${path}.evidence`);
  });

  assertArray(candidate.financial_facts, "financial_facts", (valueItem, path) => {
    const item = assertObject(valueItem, path);
    assertString(item.category, `${path}.category`);
    assertString(item.fact, `${path}.fact`);
    assertString(item.sourceQuote, `${path}.sourceQuote`);
  });

  assertArray(candidate.concerns_and_risks, "concerns_and_risks", assertConcernOrRisk);

  assertArray(candidate.meeting_outcomes, "meeting_outcomes", (valueItem, path) => {
    const item = assertObject(valueItem, path);
    assertString(item.decision, `${path}.decision`);
    assertString(item.owner, `${path}.owner`);
    assertString(item.dueDate, `${path}.dueDate`);
    assertEnum(item.status, meetingOutcomeStatusValues, `${path}.status`);
  });

  assertArray(candidate.relationship_signals, "relationship_signals", (valueItem, path) => {
    const item = assertObject(valueItem, path);
    assertString(item.label, `${path}.label`);
    assertString(item.evidence, `${path}.evidence`);
    assertString(item.interpretation, `${path}.interpretation`);
    assertEnum(item.sentiment, sentimentValues, `${path}.sentiment`);
  });

  assertArray(candidate.open_loops, "open_loops", (valueItem, path) => {
    const item = assertObject(valueItem, path);
    assertString(item.item, `${path}.item`);
    assertString(item.owner, `${path}.owner`);
    assertString(item.neededBy, `${path}.neededBy`);
    assertString(item.whyItMatters, `${path}.whyItMatters`);
  });

  assertArray(candidate.hesitation_signals, "hesitation_signals", assertSourceBackedSignal);
  assertArray(candidate.confidence_signals, "confidence_signals", assertSourceBackedSignal);

  assertArray(candidate.emotional_cues, "emotional_cues", (valueItem, path) => {
    const item = assertObject(valueItem, path);
    assertString(item.label, `${path}.label`);
    assertEnum(item.emotion, emotionValues, `${path}.emotion`);
    assertString(item.evidence, `${path}.evidence`);
    assertString(item.interpretation, `${path}.interpretation`);
  });

  assertArray(candidate.misalignment_flags, "misalignment_flags", (valueItem, path) => {
    const item = assertObject(valueItem, path);
    assertString(item.conflict, `${path}.conflict`);
    assertString(item.whyItMatters, `${path}.whyItMatters`);
    assertStringArray(item.evidence, `${path}.evidence`);
    assertString(item.recommendedAdvisorResponse, `${path}.recommendedAdvisorResponse`);
  });

  assertStringArray(candidate.unresolved_decisions, "unresolved_decisions");
  assertArray(candidate.risk_flags, "risk_flags", assertConcernOrRisk);

  assertArray(candidate.advisor_opportunities, "advisor_opportunities", (valueItem, path) => {
    const item = assertObject(valueItem, path);
    assertString(item.opportunity, `${path}.opportunity`);
    assertEnum(item.type, opportunityTypeValues, `${path}.type`);
    assertString(item.rationale, `${path}.rationale`);
    assertString(item.suggestedPositioning, `${path}.suggestedPositioning`);
  });

  const followUp = assertObject(candidate.follow_up_workflow, "follow_up_workflow");
  assertArray(followUp.advisorActionItems, "follow_up_workflow.advisorActionItems", assertActionItem);
  assertArray(followUp.clientActionItems, "follow_up_workflow.clientActionItems", assertActionItem);
  assertStringArray(followUp.recommendedNextMeetingTopics, "follow_up_workflow.recommendedNextMeetingTopics");
  assertString(followUp.suggestedFollowUpFraming, "follow_up_workflow.suggestedFollowUpFraming");
  assertStringArray(followUp.unresolvedItems, "follow_up_workflow.unresolvedItems");

  return candidate as unknown as MeetingIntelligence;
}

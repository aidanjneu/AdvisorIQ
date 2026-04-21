import type { MeetingIntelligence } from "@/types/meeting";

export const advisorBriefPrompt = (data: MeetingIntelligence) => `
Create an internal advisor brief from this structured meeting intelligence.

Tone:
- Structured
- Tactical
- Professional

Include:
- Household Snapshot
- Client Priorities
- Financial Facts
- Behavioral Observations
- Risks / Misalignment
- Action Items
- Follow-Up Strategy
- Opportunities

Use the structured meeting intelligence below as the only source. Do not use the raw transcript.
Return text only. Do not return JSON.

Meeting intelligence:
${JSON.stringify(data, null, 2)}
`;

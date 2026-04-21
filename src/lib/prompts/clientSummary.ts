import type { MeetingIntelligence } from "@/types/meeting";

export const clientSummaryPrompt = (data: MeetingIntelligence) => `
Create a plain-language client-facing meeting summary from this structured meeting intelligence.

Tone:
- Clear
- Simple
- Reassuring
- No financial jargon

Include:
- What We Discussed
- Your Goals
- Key Takeaways
- Next Steps
- Things to Consider

Use the structured meeting intelligence below as the only source. Do not use the raw transcript.
Return text only. Do not return JSON.

Meeting intelligence:
${JSON.stringify(data, null, 2)}
`;

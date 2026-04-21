import { advisorBriefPrompt } from "@/lib/prompts/advisorBrief";
import type { MeetingIntelligence } from "@/types/meeting";
import { createOpenAIResponseText } from "./openaiResponses";
import { validateGeneratedOutput } from "./validateGeneratedOutput";

const advisorBriefSystemPrompt = `
You create internal advisor briefs from validated structured meeting data.

Rules:
- Use only the structured meeting intelligence provided by the user.
- Do not reference or infer from the raw transcript.
- Do not invent facts, dollar amounts, dates, names, or commitments.
- Keep the tone professional, structured, tactical, and advisor-facing.
- Surface behavioral observations, risks, misalignment, action items, and opportunities clearly.
- Return text only, not JSON.
- Use exactly these section headings:
  Household Snapshot
  Client Priorities
  Financial Facts
  Behavioral Observations
  Risks / Misalignment
  Action Items
  Follow-Up Strategy
  Opportunities
`;

const requiredAdvisorBriefSections = [
  "Household Snapshot",
  "Client Priorities",
  "Financial Facts",
  "Behavioral Observations",
  "Risks / Misalignment",
  "Action Items",
  "Follow-Up Strategy",
  "Opportunities"
];

export async function generateAdvisorBrief(data: MeetingIntelligence): Promise<string> {
  const output = await createOpenAIResponseText(
    {
      model: process.env.OPENAI_MODEL ?? "gpt-5.2",
      input: [
        {
          role: "system",
          content: advisorBriefSystemPrompt
        },
        {
          role: "user",
          content: advisorBriefPrompt(data)
        }
      ],
      text: {
        format: {
          type: "text"
        }
      }
    },
    "advisor brief generation"
  );

  return validateGeneratedOutput(output, requiredAdvisorBriefSections, "Advisor brief");
}

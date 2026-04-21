import { clientSummaryPrompt } from "@/lib/prompts/clientSummary";
import type { MeetingIntelligence } from "@/types/meeting";
import { createOpenAIResponseText } from "./openaiResponses";
import { validateGeneratedOutput } from "./validateGeneratedOutput";

const clientSummarySystemPrompt = `
You create client-facing financial advisor meeting summaries from validated structured meeting data.

Rules:
- Use only the structured meeting intelligence provided by the user.
- Do not reference or infer from the raw transcript.
- Do not invent facts, dollar amounts, dates, names, or commitments.
- Keep the tone plain-language, reassuring, and easy to understand.
- Avoid unnecessary financial jargon.
- Return text only, not JSON.
- Use exactly these section headings:
  What We Discussed
  Your Goals
  Key Takeaways
  Next Steps
  Things to Consider
`;

const requiredClientSummarySections = [
  "What We Discussed",
  "Your Goals",
  "Key Takeaways",
  "Next Steps",
  "Things to Consider"
];

export async function generateClientSummary(data: MeetingIntelligence): Promise<string> {
  const output = await createOpenAIResponseText(
    {
      model: process.env.OPENAI_MODEL ?? "gpt-5.2",
      input: [
        {
          role: "system",
          content: clientSummarySystemPrompt
        },
        {
          role: "user",
          content: clientSummaryPrompt(data)
        }
      ],
      text: {
        format: {
          type: "text"
        }
      }
    },
    "client summary generation"
  );

  return validateGeneratedOutput(output, requiredClientSummarySections, "Client summary");
}

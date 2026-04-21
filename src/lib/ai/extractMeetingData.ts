import { meetingJsonSchema } from "@/lib/ai/meetingJsonSchema";
import { createStructuredJsonResponse } from "@/lib/ai/openaiResponses";
import { extractionSystemPrompt, extractionUserPrompt } from "@/lib/prompts/extraction";
import type { MeetingIntelligence } from "@/types/meeting";
import { validateMeetingData } from "./validateMeetingData";

function parseExtractionJson(rawResponse: string): unknown {
  try {
    return JSON.parse(rawResponse);
  } catch {
    throw new Error("Extraction model returned invalid JSON. No summaries were generated.");
  }
}

export async function extractMeetingData(transcript: string): Promise<MeetingIntelligence> {
  if (!transcript.trim()) {
    throw new Error("Paste a meeting transcript before running analysis.");
  }

  const rawResponse = await createStructuredJsonResponse({
    model: process.env.OPENAI_MODEL ?? "gpt-5.2",
    input: [
      {
        role: "system",
        content: extractionSystemPrompt
      },
      {
        role: "user",
        content: extractionUserPrompt(transcript)
      }
    ],
    text: {
      format: {
        type: "json_schema",
        name: "advisor_iq_meeting_intelligence",
        strict: true,
        schema: meetingJsonSchema
      }
    }
  });

  return validateMeetingData(parseExtractionJson(rawResponse));
}

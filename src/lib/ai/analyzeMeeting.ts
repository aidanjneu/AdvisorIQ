import type { AnalyzeMeetingResponse } from "@/types/meeting";
import { extractMeetingData } from "./extractMeetingData";
import { generateAdvisorBrief } from "./generateAdvisorBrief";
import { generateClientSummary } from "./generateClientSummary";

export async function analyzeMeeting(transcript: string): Promise<AnalyzeMeetingResponse> {
  const data = await extractMeetingData(transcript);

  const [clientSummary, advisorBrief] = await Promise.all([
    generateClientSummary(data),
    generateAdvisorBrief(data)
  ]);

  return {
    data,
    outputs: {
      clientSummary,
      advisorBrief
    }
  };
}

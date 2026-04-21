type TextFormat =
  | {
      type: "json_schema";
      name: string;
      strict: boolean;
      schema: unknown;
    }
  | {
      type: "text";
    };

interface ResponsesApiBody {
  model: string;
  input: Array<{
    role: "system" | "user";
    content: string;
  }>;
  text: {
    format: TextFormat;
  };
}

interface ResponsesApiOutputContent {
  type?: string;
  text?: string;
  refusal?: string;
}

interface ResponsesApiOutput {
  type?: string;
  content?: ResponsesApiOutputContent[];
}

interface ResponsesApiResponse {
  output_text?: string;
  output?: ResponsesApiOutput[];
  error?: {
    message?: string;
  };
}

export async function createOpenAIResponseText(body: ResponsesApiBody, requestLabel: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OpenAI API key is not configured. Set OPENAI_API_KEY and try again.");
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  const payload = (await response.json()) as ResponsesApiResponse;

  if (!response.ok) {
    throw new Error(payload.error?.message ?? `OpenAI ${requestLabel} request failed.`);
  }

  if (payload.output_text) {
    return payload.output_text;
  }

  const refusal = payload.output
    ?.flatMap((item) => item.content ?? [])
    .find((content) => content.refusal)?.refusal;

  if (refusal) {
    throw new Error(`The ${requestLabel} model refused the request: ${refusal}`);
  }

  const text = payload.output
    ?.flatMap((item) => item.content ?? [])
    .map((content) => content.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error(`OpenAI ${requestLabel} returned an empty response.`);
  }

  return text;
}

export async function createStructuredJsonResponse(body: ResponsesApiBody): Promise<string> {
  return createOpenAIResponseText(body, "extraction");
}

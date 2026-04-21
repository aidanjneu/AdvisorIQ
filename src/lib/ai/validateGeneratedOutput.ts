function normalizeHeading(value: string): string {
  return value.toLowerCase().replace(/[^a-z]/g, "");
}

export function validateGeneratedOutput(output: string, requiredSections: string[], label: string): string {
  const trimmed = output.trim();

  if (!trimmed) {
    throw new Error(`${label} generation failed: the model returned an empty response.`);
  }

  const normalizedOutput = normalizeHeading(trimmed);
  const missingSections = requiredSections.filter((section) => !normalizedOutput.includes(normalizeHeading(section)));

  if (missingSections.length > 0) {
    throw new Error(`${label} generation failed: missing required sections: ${missingSections.join(", ")}.`);
  }

  return trimmed;
}

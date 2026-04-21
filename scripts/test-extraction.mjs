const endpoint = process.env.ADVISORIQ_TEST_URL ?? "http://localhost:3000/api/analyze";

const transcripts = [
  {
    name: "early-retirement-contribution-gap",
    text: `Advisor: Last meeting you said retiring at 58 was important.
Maya: It still is, but we did not raise 401k contributions yet.
Jordan: I am nervous about locking up more cash because college costs are unclear.
Advisor: I will model retirement at 58, 60, and 62. Please send updated monthly savings capacity before next Friday.`
  },
  {
    name: "risk-tolerance-allocation-conflict",
    text: `Advisor: Your portfolio is still 82 percent equities.
Client: I know we said we wanted growth, but the recent drop made me lose sleep.
Spouse: I do not want to sell everything, but I want to understand how much risk we actually need.
Advisor: I will prepare a risk-capacity review and we can decide whether to adjust the allocation next meeting.`
  },
  {
    name: "client-disagreement-open-loops",
    text: `Advisor: You mentioned buying a vacation home in three years.
Alex: I want to move forward if the mortgage works.
Sam: I am not comfortable unless we protect emergency savings first.
Advisor: Please send the expected down payment range. I will compare the vacation-home plan against the emergency reserve and retirement plan.`
  }
];

const requiredArrays = [
  "goals",
  "financial_facts",
  "concerns_and_risks",
  "misalignment_flags",
  "emotional_cues",
  "open_loops"
];

function assertArrayWithContent(data, key, transcriptName) {
  if (!Array.isArray(data[key]) || data[key].length === 0) {
    throw new Error(`${transcriptName}: expected ${key} to contain at least one item.`);
  }
}

function assertActionItems(data, transcriptName) {
  const workflow = data.follow_up_workflow;
  const advisorItems = workflow?.advisorActionItems;
  const clientItems = workflow?.clientActionItems;

  if (!Array.isArray(advisorItems) || !Array.isArray(clientItems) || advisorItems.length + clientItems.length === 0) {
    throw new Error(`${transcriptName}: expected follow_up_workflow action items.`);
  }
}

async function runTranscriptTest(transcript) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ transcript: transcript.text })
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(`${transcript.name}: API returned ${response.status}: ${payload.error ?? "unknown error"}`);
  }

  for (const key of requiredArrays) {
    assertArrayWithContent(payload.data, key, transcript.name);
  }

  assertActionItems(payload.data, transcript.name);

  console.log(`PASS ${transcript.name}`);
}

for (const transcript of transcripts) {
  await runTranscriptTest(transcript);
}

console.log(`PASS ${transcripts.length} extraction transcript tests`);

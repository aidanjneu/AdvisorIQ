"use client";

import { useMemo, useState } from "react";
import type { AnalyzeMeetingResponse, MeetingIntelligence } from "@/types/meeting";

const sampleTranscript = `Advisor: Maya and Jordan, last time we talked about retiring around age 58 and increasing retirement contributions.
Maya: Retiring before 60 is still the dream, but the market swings this year made us nervous.
Jordan: We have not increased contributions yet. I am not sure we can commit to higher monthly savings until we understand college costs.
Advisor: That makes sense. We can model retiring at 58, 60, and 62 and compare contribution needs.
Maya: That would help. The plan helps us see the tradeoffs clearly.
Jordan: Can we also check whether the 529 is on track?`;

type CopyState = Record<string, string>;

function copyText(label: string, value: string, setCopied: (next: CopyState) => void, copied: CopyState) {
  navigator.clipboard.writeText(value).then(() => {
    setCopied({ ...copied, [label]: "Copied" });
    window.setTimeout(() => setCopied({ ...copied, [label]: "" }), 1600);
  });
}

function Card({
  title,
  children,
  action
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="card">
      <div className="cardHeader">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function CopyButton({
  label,
  value,
  copied,
  setCopied
}: {
  label: string;
  value: string;
  copied: CopyState;
  setCopied: (next: CopyState) => void;
}) {
  return (
    <button className="iconButton" type="button" onClick={() => copyText(label, value, setCopied, copied)} title={`Copy ${label}`}>
      {copied[label] || "Copy"}
    </button>
  );
}

function EmptyState() {
  return (
    <div className="emptyState">
      <p>Paste a transcript and run analysis to generate meeting intelligence.</p>
      <span>AdvisorIQ will use a structured extraction step before creating client and advisor outputs.</span>
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  if (items.length === 0) {
    return <p className="muted">No items captured.</p>;
  }

  return (
    <ul className="bulletList">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function Dashboard({
  result,
  copied,
  setCopied,
  editableClientSummary,
  editableAdvisorBrief,
  setEditableClientSummary,
  setEditableAdvisorBrief
}: {
  result: AnalyzeMeetingResponse | null;
  copied: CopyState;
  setCopied: (next: CopyState) => void;
  editableClientSummary: string;
  editableAdvisorBrief: string;
  setEditableClientSummary: (value: string) => void;
  setEditableAdvisorBrief: (value: string) => void;
}) {
  const data: MeetingIntelligence | null = result?.data ?? null;

  const debugJson = useMemo(() => (data ? JSON.stringify(data, null, 2) : ""), [data]);

  if (!result || !data) {
    return <EmptyState />;
  }

  return (
    <div className="dashboardGrid">
      <Card
        title="Client Summary"
        action={<CopyButton label="Client Summary" value={editableClientSummary} copied={copied} setCopied={setCopied} />}
      >
        <textarea className="outputEditor large" value={editableClientSummary} onChange={(event) => setEditableClientSummary(event.target.value)} />
      </Card>

      <Card
        title="Advisor Brief"
        action={<CopyButton label="Advisor Brief" value={editableAdvisorBrief} copied={copied} setCopied={setCopied} />}
      >
        <textarea className="outputEditor large" value={editableAdvisorBrief} onChange={(event) => setEditableAdvisorBrief(event.target.value)} />
      </Card>

      <Card title="Goals & Priorities">
        <Bullets items={data.goals.map((goal) => `${goal.title} - ${goal.timeframe} - ${goal.priority} priority`)} />
      </Card>

      <Card title="Financial Snapshot">
        <Bullets items={data.financial_facts.map((fact) => `${fact.category}: ${fact.fact}`)} />
      </Card>

      <Card title="Risks & Misalignment">
        <Bullets
          items={[
            ...data.misalignment_flags.map((flag) => `${flag.conflict}: ${flag.whyItMatters}`),
            ...data.risk_flags.map((risk) => `${risk.type}: ${risk.description}`)
          ]}
        />
      </Card>

      <Card title="Emotional Signals">
        <Bullets
          items={[
            ...data.hesitation_signals.map((signal) => `Hesitation: ${signal.label} - ${signal.interpretation}`),
            ...data.confidence_signals.map((signal) => `Confidence: ${signal.label} - ${signal.interpretation}`),
            ...data.emotional_cues.map((cue) => `${cue.emotion}: ${cue.label} - ${cue.interpretation}`)
          ]}
        />
      </Card>

      <Card title="Action Items">
        <Bullets
          items={[
            ...data.follow_up_workflow.advisorActionItems.map((item) => `Advisor: ${item.task}`),
            ...data.follow_up_workflow.clientActionItems.map((item) => `Client: ${item.task}`)
          ]}
        />
      </Card>

      <Card title="Open Loops">
        <Bullets items={data.open_loops.map((loop) => `${loop.item} - owner: ${loop.owner}. ${loop.whyItMatters}`)} />
      </Card>

      <Card title="Follow-Up Planner">
        <div className="stack">
          <p>{data.follow_up_workflow.suggestedFollowUpFraming}</p>
          <Bullets items={data.follow_up_workflow.recommendedNextMeetingTopics.map((topic) => `Next topic: ${topic}`)} />
          <Bullets items={data.follow_up_workflow.unresolvedItems.map((item) => `Unresolved: ${item}`)} />
        </div>
      </Card>

      <Card title="Advisor Opportunities">
        <Bullets items={data.advisor_opportunities.map((item) => `${item.opportunity}: ${item.rationale}`)} />
      </Card>

      <Card title="Structured JSON Debug">
        <pre className="debugPanel">{debugJson}</pre>
      </Card>
    </div>
  );
}

export default function Home() {
  const [transcript, setTranscript] = useState(sampleTranscript);
  const [result, setResult] = useState<AnalyzeMeetingResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<CopyState>({});
  const [editableClientSummary, setEditableClientSummary] = useState("");
  const [editableAdvisorBrief, setEditableAdvisorBrief] = useState("");

  async function analyzeTranscript() {
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ transcript })
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Analysis failed.");
      }

      setResult(payload);
      setEditableClientSummary(payload.outputs.clientSummary);
      setEditableAdvisorBrief(payload.outputs.advisorBrief);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Analysis failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="appShell">
      <section className="leftPane">
        <div>
          <p className="eyebrow">Financial advisor meeting intelligence</p>
          <h1>AdvisorIQ</h1>
          <p className="intro">
            Convert household meeting transcripts into structured intelligence, client communication, and tactical advisor follow-up.
          </p>
        </div>

        <label className="inputLabel" htmlFor="transcript">
          Meeting Transcript
        </label>
        <textarea
          id="transcript"
          className="transcriptInput"
          value={transcript}
          onChange={(event) => setTranscript(event.target.value)}
          placeholder="Paste advisor and client conversation transcript..."
        />

        {error ? <div className="errorBox">{error}</div> : null}

        <button className="primaryButton" type="button" onClick={analyzeTranscript} disabled={loading}>
          {loading ? "Analyzing..." : "Analyze Meeting"}
        </button>

        <div className="workflowRail">
          <span>Transcript</span>
          <span>Structured JSON</span>
          <span>Generated Outputs</span>
        </div>
      </section>

      <section className="rightPane">
        <div className="dashboardHeader">
          <div>
            <p className="eyebrow">Dashboard</p>
            <h2>Meeting Intelligence Workspace</h2>
          </div>
          <span className="statusPill">{result ? "Analysis ready" : "Waiting for transcript"}</span>
        </div>
        <Dashboard
          result={result}
          copied={copied}
          setCopied={setCopied}
          editableClientSummary={editableClientSummary}
          editableAdvisorBrief={editableAdvisorBrief}
          setEditableClientSummary={setEditableClientSummary}
          setEditableAdvisorBrief={setEditableAdvisorBrief}
        />
      </section>
    </main>
  );
}

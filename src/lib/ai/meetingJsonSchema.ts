export const meetingJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "meeting_metadata",
    "client_profile",
    "goals",
    "financial_facts",
    "concerns_and_risks",
    "meeting_outcomes",
    "relationship_signals",
    "open_loops",
    "hesitation_signals",
    "confidence_signals",
    "emotional_cues",
    "misalignment_flags",
    "unresolved_decisions",
    "risk_flags",
    "advisor_opportunities",
    "follow_up_workflow"
  ],
  properties: {
    meeting_metadata: {
      type: "object",
      additionalProperties: false,
      required: ["meetingDate", "advisorName", "clientHouseholdName", "participants", "meetingType"],
      properties: {
        meetingDate: { type: "string" },
        advisorName: { type: "string" },
        clientHouseholdName: { type: "string" },
        participants: { type: "array", items: { type: "string" } },
        meetingType: { type: "string" }
      }
    },
    client_profile: {
      type: "object",
      additionalProperties: false,
      required: ["householdMembers", "lifeStage", "employmentStatus", "dependents", "communicationPreferences"],
      properties: {
        householdMembers: { type: "array", items: { type: "string" } },
        lifeStage: { type: "string" },
        employmentStatus: { type: "array", items: { type: "string" } },
        dependents: { type: "string" },
        communicationPreferences: { type: "array", items: { type: "string" } }
      }
    },
    goals: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "timeframe", "priority", "evidence"],
        properties: {
          title: { type: "string" },
          timeframe: { type: "string" },
          priority: { type: "string", enum: ["low", "medium", "high", "unknown"] },
          evidence: { type: "string" }
        }
      }
    },
    financial_facts: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["category", "fact", "sourceQuote"],
        properties: {
          category: { type: "string" },
          fact: { type: "string" },
          sourceQuote: { type: "string" }
        }
      }
    },
    concerns_and_risks: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["type", "description", "evidence", "severity"],
        properties: {
          type: { type: "string" },
          description: { type: "string" },
          evidence: { type: "string" },
          severity: { type: "string", enum: ["low", "medium", "high", "unknown"] }
        }
      }
    },
    meeting_outcomes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["decision", "owner", "dueDate", "status"],
        properties: {
          decision: { type: "string" },
          owner: { type: "string" },
          dueDate: { type: "string" },
          status: { type: "string", enum: ["decided", "pending", "unresolved"] }
        }
      }
    },
    relationship_signals: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["label", "evidence", "interpretation", "sentiment"],
        properties: {
          label: { type: "string" },
          evidence: { type: "string" },
          interpretation: { type: "string" },
          sentiment: { type: "string", enum: ["positive", "neutral", "strained", "unknown"] }
        }
      }
    },
    open_loops: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["item", "owner", "neededBy", "whyItMatters"],
        properties: {
          item: { type: "string" },
          owner: { type: "string" },
          neededBy: { type: "string" },
          whyItMatters: { type: "string" }
        }
      }
    },
    hesitation_signals: { type: "array", items: { $ref: "#/$defs/sourceBackedSignal" } },
    confidence_signals: { type: "array", items: { $ref: "#/$defs/sourceBackedSignal" } },
    emotional_cues: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["label", "emotion", "evidence", "interpretation"],
        properties: {
          label: { type: "string" },
          emotion: {
            type: "string",
            enum: ["hesitation", "confidence", "stress", "uncertainty", "discomfort", "relief", "unknown"]
          },
          evidence: { type: "string" },
          interpretation: { type: "string" }
        }
      }
    },
    misalignment_flags: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["conflict", "whyItMatters", "evidence", "recommendedAdvisorResponse"],
        properties: {
          conflict: { type: "string" },
          whyItMatters: { type: "string" },
          evidence: { type: "array", items: { type: "string" } },
          recommendedAdvisorResponse: { type: "string" }
        }
      }
    },
    unresolved_decisions: { type: "array", items: { type: "string" } },
    risk_flags: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["type", "description", "evidence", "severity"],
        properties: {
          type: { type: "string" },
          description: { type: "string" },
          evidence: { type: "string" },
          severity: { type: "string", enum: ["low", "medium", "high", "unknown"] }
        }
      }
    },
    advisor_opportunities: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["opportunity", "type", "rationale", "suggestedPositioning"],
        properties: {
          opportunity: { type: "string" },
          type: { type: "string", enum: ["planning", "education", "service_expansion"] },
          rationale: { type: "string" },
          suggestedPositioning: { type: "string" }
        }
      }
    },
    follow_up_workflow: {
      type: "object",
      additionalProperties: false,
      required: [
        "advisorActionItems",
        "clientActionItems",
        "recommendedNextMeetingTopics",
        "suggestedFollowUpFraming",
        "unresolvedItems"
      ],
      properties: {
        advisorActionItems: { type: "array", items: { $ref: "#/$defs/actionItem" } },
        clientActionItems: { type: "array", items: { $ref: "#/$defs/actionItem" } },
        recommendedNextMeetingTopics: { type: "array", items: { type: "string" } },
        suggestedFollowUpFraming: { type: "string" },
        unresolvedItems: { type: "array", items: { type: "string" } }
      }
    }
  },
  $defs: {
    sourceBackedSignal: {
      type: "object",
      additionalProperties: false,
      required: ["label", "evidence", "interpretation"],
      properties: {
        label: { type: "string" },
        evidence: { type: "string" },
        interpretation: { type: "string" }
      }
    },
    actionItem: {
      type: "object",
      additionalProperties: false,
      required: ["task", "owner", "priority", "dueDate"],
      properties: {
        task: { type: "string" },
        owner: { type: "string", enum: ["advisor", "client", "both"] },
        priority: { type: "string", enum: ["low", "medium", "high"] },
        dueDate: { type: "string" }
      }
    }
  }
} as const;

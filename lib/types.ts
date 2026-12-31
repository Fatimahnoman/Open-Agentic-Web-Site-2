export type StepId = 1 | 2 | 3 | 4 | 5;

export type StepStatus =
  | "idle"
  | "pending"
  | "active"
  | "completed"
  | "confirmed"
  | "cancelled"
  | "error"
  | "skipped";

export type IntentKind = "READ" | "WRITE";

export interface ActivityEntry {
  id: string;
  time: string;
  kind: "PROMPT" | "BRIDGE" | "SITE 1" | "AGENT" | "GATE";
  label: string;
  status: "ok" | "info" | "error";
  latencyMs?: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "agent";
  time: string;
  text: string;
}

export interface ChainState {
  runId: number;
  prompt: string;
  promptTime: string;
  activeStep: StepId;
  statuses: Record<StepId, StepStatus>;
  resolvedModel: string;
  analysisNote: string;
  servicesLatencyMs: number | null;
  servicesCount: number;
  serviceUrl: string;
  matchedServiceId: string | null;
  matchReason: string;
  quoteId: string | null;
  quoteError: string | null;
  idempotencyKey: string | null;
  busy: boolean;
  intent: IntentKind;
}

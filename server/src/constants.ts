export const DEAL_STAGES = [
  "LEAD",
  "QUALIFIED",
  "PROPOSAL",
  "NEGOTIATION",
  "WON",
  "LOST",
] as const;
export type DealStage = (typeof DEAL_STAGES)[number];

export const TASK_STATUSES = ["OPEN", "DONE"] as const;
export type TaskStatusValue = (typeof TASK_STATUSES)[number];

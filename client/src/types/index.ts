export const DEAL_STAGES = [
  "LEAD",
  "QUALIFIED",
  "PROPOSAL",
  "NEGOTIATION",
  "WON",
  "LOST",
] as const;
export type DealStage = (typeof DEAL_STAGES)[number];

export const DEAL_STAGE_LABELS: Record<DealStage, string> = {
  LEAD: "Lead",
  QUALIFIED: "Qualified",
  PROPOSAL: "Proposal",
  NEGOTIATION: "Negotiation",
  WON: "Won",
  LOST: "Lost",
};

export const TASK_STATUSES = ["OPEN", "DONE"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface Company {
  id: string;
  name: string;
  industry?: string | null;
  website?: string | null;
  phone?: string | null;
  address?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { contacts: number; deals: number };
  contacts?: Contact[];
  deals?: Deal[];
  tasks?: Task[];
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  jobTitle?: string | null;
  notes?: string | null;
  companyId?: string | null;
  company?: Company | null;
  createdAt: string;
  updatedAt: string;
  deals?: Deal[];
  tasks?: Task[];
}

export interface Deal {
  id: string;
  title: string;
  stage: DealStage;
  value: number;
  probability: number;
  expectedCloseDate?: string | null;
  notes?: string | null;
  companyId?: string | null;
  company?: Company | null;
  contactId?: string | null;
  contact?: Contact | null;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  dueDate?: string | null;
  status: TaskStatus;
  companyId?: string | null;
  company?: Company | null;
  contactId?: string | null;
  contact?: Contact | null;
  dealId?: string | null;
  deal?: Deal | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardData {
  pipelineValue: number;
  openDealCount: number;
  wonValue: number;
  wonCount: number;
  lostValue: number;
  lostCount: number;
  companyCount: number;
  contactCount: number;
  dealsByStage: { stage: DealStage; value: number; count: number }[];
  upcomingTasks: Task[];
  recentDeals: Deal[];
}

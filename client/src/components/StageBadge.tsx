import type { DealStage } from "../types";
import { DEAL_STAGE_LABELS } from "../types";

const STAGE_STYLES: Record<DealStage, string> = {
  LEAD: "bg-slate-100 text-slate-700",
  QUALIFIED: "bg-sky-100 text-sky-700",
  PROPOSAL: "bg-amber-100 text-amber-700",
  NEGOTIATION: "bg-violet-100 text-violet-700",
  WON: "bg-emerald-100 text-emerald-700",
  LOST: "bg-rose-100 text-rose-700",
};

export default function StageBadge({ stage }: { stage: DealStage }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STAGE_STYLES[stage]}`}
    >
      {DEAL_STAGE_LABELS[stage]}
    </span>
  );
}

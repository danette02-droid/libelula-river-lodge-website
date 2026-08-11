import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DashboardData } from "../types";
import { DEAL_STAGE_LABELS, DEAL_STAGES } from "../types";

const STAGE_COLORS: Record<string, string> = {
  LEAD: "#86b6ef",
  QUALIFIED: "#5598e7",
  PROPOSAL: "#2a78d6",
  NEGOTIATION: "#1c5cab",
  WON: "#0ca30c",
  LOST: "#d03b3b",
};

const currency = (n: number) =>
  n >= 1000 ? `$${(n / 1000).toFixed(0)}K` : `$${n}`;

export default function PipelineChart({ data }: { data: DashboardData["dealsByStage"] }) {
  const byStage = new Map(data.map((d) => [d.stage, d]));
  const chartData = DEAL_STAGES.map((stage) => ({
    stage,
    label: DEAL_STAGE_LABELS[stage],
    value: byStage.get(stage)?.value ?? 0,
    count: byStage.get(stage)?.count ?? 0,
  }));

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 24, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#e1e0d9" strokeDasharray="0" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={{ stroke: "#c3c2b7" }}
            tick={{ fill: "#52514e", fontSize: 12 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#898781", fontSize: 12 }}
            tickFormatter={currency}
            width={48}
          />
          <Tooltip
            cursor={{ fill: "rgba(37,52,168,0.06)" }}
            formatter={(value, _name, item) => {
              const count = (item.payload as { count: number }).count;
              return [`$${Number(value).toLocaleString()} (${count} deal${count === 1 ? "" : "s"})`, ""];
            }}
            labelFormatter={(label) => label}
            contentStyle={{ borderRadius: 8, borderColor: "#e1e0d9", fontSize: 13 }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={48}>
            {chartData.map((entry) => (
              <Cell key={entry.stage} fill={STAGE_COLORS[entry.stage]} />
            ))}
            <LabelList
              dataKey="value"
              position="top"
              formatter={(value: unknown) =>
                typeof value === "number" && value > 0 ? currency(value) : ""
              }
              style={{ fill: "#52514e", fontSize: 11, fontWeight: 600 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

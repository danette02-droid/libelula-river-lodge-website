import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { dashboardApi } from "../api/resources";
import type { DashboardData } from "../types";
import StatCard from "../components/StatCard";
import StageBadge from "../components/StageBadge";
import PipelineChart from "../components/PipelineChart";

const currency = (n: number) => `$${n.toLocaleString()}`;

function formatDueDate(dueDate?: string | null) {
  if (!dueDate) return "No due date";
  const date = new Date(dueDate);
  const isPast = date.getTime() < Date.now();
  const formatted = date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return isPast ? `${formatted} (overdue)` : formatted;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dashboardApi
      .get()
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-rose-600">Failed to load dashboard: {error}</p>;
  if (!data) return <p className="text-slate-500">Loading...</p>;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Overview of Hypatia Smart Technologies' sales pipeline.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard
          label="Open pipeline value"
          value={currency(data.pipelineValue)}
          sublabel={`${data.openDealCount} open deal${data.openDealCount === 1 ? "" : "s"}`}
        />
        <StatCard
          label="Won"
          value={currency(data.wonValue)}
          sublabel={`${data.wonCount} deal${data.wonCount === 1 ? "" : "s"}`}
        />
        <StatCard
          label="Companies"
          value={String(data.companyCount)}
        />
        <StatCard
          label="Contacts"
          value={String(data.contactCount)}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-700">Pipeline by stage</h2>
        <PipelineChart data={data.dealsByStage} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700">Upcoming tasks</h2>
            <Link to="/tasks" className="text-xs font-medium text-brand-600 hover:underline">
              View all
            </Link>
          </div>
          {data.upcomingTasks.length === 0 ? (
            <p className="text-sm text-slate-400">No open tasks.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-slate-100">
              {data.upcomingTasks.map((task) => (
                <li key={task.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{task.title}</p>
                    <p className="text-xs text-slate-400">
                      {task.company?.name ??
                        (task.contact ? `${task.contact.firstName} ${task.contact.lastName}` : "")}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500">{formatDueDate(task.dueDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700">Recent deals</h2>
            <Link to="/deals" className="text-xs font-medium text-brand-600 hover:underline">
              View all
            </Link>
          </div>
          {data.recentDeals.length === 0 ? (
            <p className="text-sm text-slate-400">No deals yet.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-slate-100">
              {data.recentDeals.map((deal) => (
                <li key={deal.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{deal.title}</p>
                    <p className="text-xs text-slate-400">{deal.company?.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">{currency(deal.value)}</span>
                    <StageBadge stage={deal.stage} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

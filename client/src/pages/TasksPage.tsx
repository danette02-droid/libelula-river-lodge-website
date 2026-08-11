import { useEffect, useState } from "react";
import { companiesApi, contactsApi, dealsApi, tasksApi } from "../api/resources";
import type { Company, Contact, Deal, Task } from "../types";
import Modal from "../components/Modal";
import { Field, Select, TextArea } from "../components/FormFields";

const emptyForm = {
  title: "",
  description: "",
  dueDate: "",
  companyId: "",
  contactId: "",
  dealId: "",
};

function formatDueDate(dueDate?: string | null) {
  if (!dueDate) return null;
  const date = new Date(dueDate);
  const isPast = date.getTime() < Date.now();
  const formatted = date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  return { formatted, isPast };
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"OPEN" | "ALL">("OPEN");

  const load = () => {
    tasksApi
      .list(filter === "OPEN" ? { status: "OPEN" } : undefined)
      .then(setTasks)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  useEffect(() => {
    companiesApi.list().then(setCompanies).catch(() => {});
    contactsApi.list().then(setContacts).catch(() => {});
    dealsApi.list().then(setDeals).catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await tasksApi.create({
        title: form.title,
        description: form.description,
        dueDate: form.dueDate || null,
        companyId: form.companyId || null,
        contactId: form.contactId || null,
        dealId: form.dealId || null,
      });
      setShowForm(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function toggleDone(task: Task) {
    const nextStatus = task.status === "OPEN" ? "DONE" : "OPEN";
    setTasks((prev) =>
      filter === "OPEN" && nextStatus === "DONE"
        ? prev.filter((t) => t.id !== task.id)
        : prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );
    try {
      await tasksApi.update(task.id, { status: nextStatus });
    } catch {
      load();
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Tasks</h1>
          <p className="mt-1 text-sm text-slate-500">Follow-ups and reminders.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          + New task
        </button>
      </div>

      <div className="flex gap-2">
        {(["OPEN", "ALL"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              filter === f ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {f === "OPEN" ? "Open" : "All"}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <ul className="divide-y divide-slate-100">
          {tasks.map((task) => {
            const due = formatDueDate(task.dueDate);
            return (
              <li key={task.id} className="flex items-center gap-3 px-4 py-3">
                <input
                  type="checkbox"
                  checked={task.status === "DONE"}
                  onChange={() => toggleDone(task)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <div className="flex-1">
                  <p className={`text-sm font-medium ${task.status === "DONE" ? "text-slate-400 line-through" : "text-slate-800"}`}>
                    {task.title}
                  </p>
                  <p className="text-xs text-slate-400">
                    {[task.company?.name, task.contact && `${task.contact.firstName} ${task.contact.lastName}`, task.deal?.title]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                {due && (
                  <span className={`text-xs ${due.isPast && task.status === "OPEN" ? "font-medium text-rose-600" : "text-slate-500"}`}>
                    {due.formatted}
                  </span>
                )}
              </li>
            );
          })}
          {tasks.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-slate-400">No tasks found.</li>
          )}
        </ul>
      </div>

      {showForm && (
        <Modal title="New task" onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {error && <p className="text-sm text-rose-600">{error}</p>}
            <Field label="Title" required value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
            <TextArea label="Description" value={form.description} onChange={(v) => setForm({ ...form, description: v })} />
            <Field label="Due date" type="date" value={form.dueDate} onChange={(v) => setForm({ ...form, dueDate: v })} />
            <Select
              label="Company"
              value={form.companyId}
              onChange={(v) => setForm({ ...form, companyId: v })}
              options={companies.map((c) => ({ value: c.id, label: c.name }))}
            />
            <Select
              label="Contact"
              value={form.contactId}
              onChange={(v) => setForm({ ...form, contactId: v })}
              options={contacts.map((c) => ({ value: c.id, label: `${c.firstName} ${c.lastName}` }))}
            />
            <Select
              label="Deal"
              value={form.dealId}
              onChange={(v) => setForm({ ...form, dealId: v })}
              options={deals.map((d) => ({ value: d.id, label: d.title }))}
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
              >
                Create
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

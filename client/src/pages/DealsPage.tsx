import { useEffect, useState } from "react";
import { companiesApi, contactsApi, dealsApi } from "../api/resources";
import type { Company, Contact, Deal, DealStage } from "../types";
import { DEAL_STAGE_LABELS, DEAL_STAGES } from "../types";
import Modal from "../components/Modal";
import { Field, Select, TextArea } from "../components/FormFields";

const emptyForm = {
  title: "",
  stage: "LEAD" as DealStage,
  value: "",
  probability: "10",
  expectedCloseDate: "",
  companyId: "",
  contactId: "",
  notes: "",
};

const currency = (n: number) => `$${n.toLocaleString()}`;

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    dealsApi.list().then(setDeals).catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
    companiesApi.list().then(setCompanies).catch(() => {});
    contactsApi.list().then(setContacts).catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await dealsApi.create({
        title: form.title,
        stage: form.stage,
        value: form.value ? Number(form.value) : 0,
        probability: form.probability ? Number(form.probability) : 10,
        expectedCloseDate: form.expectedCloseDate || null,
        companyId: form.companyId || null,
        contactId: form.contactId || null,
        notes: form.notes,
      });
      setShowForm(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function moveStage(deal: Deal, stage: DealStage) {
    setDeals((prev) => prev.map((d) => (d.id === deal.id ? { ...d, stage } : d)));
    try {
      await dealsApi.update(deal.id, { stage });
    } catch {
      load();
    }
  }

  const contactsForCompany = form.companyId
    ? contacts.filter((c) => c.companyId === form.companyId)
    : contacts;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Deals</h1>
          <p className="mt-1 text-sm text-slate-500">Sales pipeline by stage.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          + New deal
        </button>
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <div className="grid grid-cols-1 gap-4 overflow-x-auto sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {DEAL_STAGES.map((stage) => {
          const stageDeals = deals.filter((d) => d.stage === stage);
          const stageValue = stageDeals.reduce((sum, d) => sum + d.value, 0);
          return (
            <div key={stage} className="flex min-w-[220px] flex-col rounded-xl bg-slate-100 p-3">
              <div className="mb-2 flex items-center justify-between px-1">
                <h2 className="text-xs font-semibold uppercase text-slate-600">
                  {DEAL_STAGE_LABELS[stage]}
                </h2>
                <span className="text-xs text-slate-400">{stageDeals.length}</span>
              </div>
              <p className="mb-3 px-1 text-xs text-slate-400">{currency(stageValue)}</p>
              <div className="flex flex-col gap-2">
                {stageDeals.map((deal) => (
                  <div key={deal.id} className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
                    <p className="text-sm font-medium text-slate-800">{deal.title}</p>
                    {deal.company && <p className="text-xs text-slate-400">{deal.company.name}</p>}
                    <p className="mt-1 text-sm font-semibold text-brand-700">{currency(deal.value)}</p>
                    <select
                      value={deal.stage}
                      onChange={(e) => moveStage(deal, e.target.value as DealStage)}
                      className="mt-2 w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs focus:border-brand-500 focus:outline-none"
                    >
                      {DEAL_STAGES.map((s) => (
                        <option key={s} value={s}>
                          {DEAL_STAGE_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
                {stageDeals.length === 0 && (
                  <p className="px-1 text-xs text-slate-400">No deals</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showForm && (
        <Modal title="New deal" onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {error && <p className="text-sm text-rose-600">{error}</p>}
            <Field label="Title" required value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
            <Select
              label="Stage"
              required
              value={form.stage}
              onChange={(v) => setForm({ ...form, stage: v as DealStage })}
              options={DEAL_STAGES.map((s) => ({ value: s, label: DEAL_STAGE_LABELS[s] }))}
            />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Value ($)" type="number" value={form.value} onChange={(v) => setForm({ ...form, value: v })} />
              <Field
                label="Probability (%)"
                type="number"
                value={form.probability}
                onChange={(v) => setForm({ ...form, probability: v })}
              />
            </div>
            <Field
              label="Expected close date"
              type="date"
              value={form.expectedCloseDate}
              onChange={(v) => setForm({ ...form, expectedCloseDate: v })}
            />
            <Select
              label="Company"
              value={form.companyId}
              onChange={(v) => setForm({ ...form, companyId: v, contactId: "" })}
              options={companies.map((c) => ({ value: c.id, label: c.name }))}
            />
            <Select
              label="Contact"
              value={form.contactId}
              onChange={(v) => setForm({ ...form, contactId: v })}
              options={contactsForCompany.map((c) => ({ value: c.id, label: `${c.firstName} ${c.lastName}` }))}
            />
            <TextArea label="Notes" value={form.notes} onChange={(v) => setForm({ ...form, notes: v })} />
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

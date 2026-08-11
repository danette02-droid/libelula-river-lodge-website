import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { companiesApi } from "../api/resources";
import type { Company } from "../types";
import StageBadge from "../components/StageBadge";

export default function CompanyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [company, setCompany] = useState<Company | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    companiesApi.get(id).then(setCompany).catch((e) => setError(e.message));
  }, [id]);

  async function handleDelete() {
    if (!id || !window.confirm("Delete this company? This cannot be undone.")) return;
    await companiesApi.remove(id);
    navigate("/companies");
  }

  if (error) return <p className="text-rose-600">{error}</p>;
  if (!company) return <p className="text-slate-500">Loading...</p>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <Link to="/companies" className="text-sm text-brand-600 hover:underline">
            ← Companies
          </Link>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">{company.name}</h1>
          <p className="mt-1 text-sm text-slate-500">{company.industry || "No industry set"}</p>
        </div>
        <button
          onClick={handleDelete}
          className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
        >
          Delete
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">Details</h2>
          <dl className="flex flex-col gap-2 text-sm">
            <Detail label="Website" value={company.website} />
            <Detail label="Phone" value={company.phone} />
            <Detail label="Address" value={company.address} />
            <Detail label="Notes" value={company.notes} />
          </dl>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">Contacts</h2>
          {company.contacts && company.contacts.length > 0 ? (
            <ul className="flex flex-col divide-y divide-slate-100">
              {company.contacts.map((c) => (
                <li key={c.id} className="py-2">
                  <Link to={`/contacts/${c.id}`} className="font-medium text-brand-700 hover:underline">
                    {c.firstName} {c.lastName}
                  </Link>
                  <p className="text-xs text-slate-400">{c.jobTitle || c.email}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">No contacts yet.</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">Deals</h2>
          {company.deals && company.deals.length > 0 ? (
            <ul className="flex flex-col divide-y divide-slate-100">
              {company.deals.map((d) => (
                <li key={d.id} className="flex items-center justify-between py-2">
                  <span className="text-sm font-medium text-slate-800">{d.title}</span>
                  <StageBadge stage={d.stage} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">No deals yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase text-slate-400">{label}</dt>
      <dd className="text-slate-700">{value || "—"}</dd>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { contactsApi } from "../api/resources";
import type { Contact } from "../types";
import StageBadge from "../components/StageBadge";

export default function ContactDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [contact, setContact] = useState<Contact | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    contactsApi.get(id).then(setContact).catch((e) => setError(e.message));
  }, [id]);

  async function handleDelete() {
    if (!id || !window.confirm("Delete this contact? This cannot be undone.")) return;
    await contactsApi.remove(id);
    navigate("/contacts");
  }

  if (error) return <p className="text-rose-600">{error}</p>;
  if (!contact) return <p className="text-slate-500">Loading...</p>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <Link to="/contacts" className="text-sm text-brand-600 hover:underline">
            ← Contacts
          </Link>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            {contact.firstName} {contact.lastName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {contact.jobTitle}
            {contact.jobTitle && contact.company ? " at " : ""}
            {contact.company && (
              <Link to={`/companies/${contact.company.id}`} className="text-brand-600 hover:underline">
                {contact.company.name}
              </Link>
            )}
          </p>
        </div>
        <button
          onClick={handleDelete}
          className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
        >
          Delete
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">Details</h2>
          <dl className="flex flex-col gap-2 text-sm">
            <Detail label="Email" value={contact.email} />
            <Detail label="Phone" value={contact.phone} />
            <Detail label="Notes" value={contact.notes} />
          </dl>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">Deals</h2>
          {contact.deals && contact.deals.length > 0 ? (
            <ul className="flex flex-col divide-y divide-slate-100">
              {contact.deals.map((d) => (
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

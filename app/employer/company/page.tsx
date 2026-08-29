"use client";

import { useEffect, useState } from "react";
import { CITIES } from "@/lib/mock-data";
import { employerCompany, saveEmployerCompany } from "@/lib/api";
import type { Company } from "@/lib/types";

const field =
  "mt-1 w-full rounded-[12px] border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary";

const colors = ["#2563EB", "#0F766E", "#1B4F9C", "#E31C3D", "#7C3AED", "#9A3412"];

export default function EmployerCompanyPage() {
  const [company, setCompany] = useState<Company | null>(null);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    industry: "",
    city: "Lahore",
    website: "",
    employees: "",
    about: "",
    color: "#2563EB",
  });

  useEffect(() => {
    employerCompany()
      .then((data) => {
        setCompany(data.company);
        if (data.company) {
          setForm({
            name: data.company.name,
            industry: data.company.industry,
            city: data.company.city,
            website: data.company.website,
            employees: data.company.employees,
            about: data.company.about,
            color: data.company.color,
          });
        }
      })
      .finally(() => setReady(true));
  }, []);

  if (!ready) return <p className="text-sm text-muted">Loading company…</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Company profile</h1>
        <p className="text-sm text-muted">
          {company?.verified ? "Verified employer on CareerPak." : "Submit details. An admin can add the verified badge."}
        </p>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      {saved && <p className="text-sm text-accent">Company saved.</p>}
      <form
        className="space-y-4 rounded-[16px] border border-border bg-card p-6 shadow-card"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          try {
            const data = await saveEmployerCompany(form);
            setCompany(data.company);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
          } catch (err) {
            setError(err instanceof Error ? err.message : "Could not save company.");
          }
        }}
      >
        <label className="block text-sm font-medium">
          Company name
          <input required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
        </label>
        <label className="block text-sm font-medium">
          Industry
          <input required value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className={field} />
        </label>
        <label className="block text-sm font-medium">
          City
          <select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={field}>
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Website
          <input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className={field} />
        </label>
        <label className="block text-sm font-medium">
          Employees
          <input value={form.employees} onChange={(e) => setForm({ ...form, employees: e.target.value })} className={field} placeholder="50–200" />
        </label>
        <label className="block text-sm font-medium">
          About
          <textarea required minLength={20} rows={5} value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} className={field} />
        </label>
        <div>
          <p className="text-sm font-medium">Brand color</p>
          <div className="mt-2 flex gap-2">
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setForm({ ...form, color: c })}
                className="h-8 w-8 rounded-full border border-border"
                style={{ backgroundColor: c, outline: form.color === c ? "2px solid var(--primary)" : undefined }}
                aria-label={c}
              />
            ))}
          </div>
        </div>
        <button type="submit" className="rounded-[12px] bg-primary px-5 py-2.5 text-sm font-semibold text-white">
          Save company
        </button>
      </form>
    </div>
  );
}

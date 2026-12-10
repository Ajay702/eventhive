/** Placeholder registration card used in the builder's live preview. */
export function RegistrationMock() {
  return (
    <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-lg ring-1 ring-black/5">
      <h3 className="text-xl font-bold">Register</h3>
      <p className="mt-1 text-sm text-slate-500">Your registration form appears here.</p>
      <div className="mt-4 space-y-3">
        {["Full name", "Email", "Phone"].map((l) => (
          <div key={l}>
            <div className="mb-1 text-xs font-medium text-slate-600">{l}</div>
            <div className="h-10 rounded-lg border border-slate-200 bg-slate-50" />
          </div>
        ))}
        <div className="h-11 rounded-[var(--lp-radius)]" style={{ background: "var(--lp-primary)" }} />
      </div>
    </div>
  );
}

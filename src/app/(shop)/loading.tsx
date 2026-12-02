export default function Loading() {
  return (
    <div className="container-page animate-pulse py-8">
      <div className="h-8 w-64 rounded bg-ink-200" />
      <div className="mt-6 grid gap-4 lg:grid-cols-[280px_1fr]">
        <div className="h-96 rounded-[var(--radius-card)] bg-white ring-1 ring-ink-200" />
        <div className="space-y-3">{[0, 1, 2, 3].map((i) => <div key={i} className="h-32 rounded-[var(--radius-card)] bg-white ring-1 ring-ink-200" />)}</div>
      </div>
    </div>
  );
}

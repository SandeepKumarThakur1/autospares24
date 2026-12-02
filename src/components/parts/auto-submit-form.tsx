"use client";

/**
 * GET form for search filters. On desktop it submits itself on every change,
 * so filters apply instantly. On phones it waits for the "Show results" button,
 * so the filter drawer doesn't close after each tap.
 */
export function AutoSubmitForm({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <form
      id={id}
      method="get"
      action="/parts"
      className={className}
      onChange={(e) => {
        const t = e.target as unknown as HTMLInputElement;
        if (t.type === "number") return; // price inputs submit on blur/enter
        if (window.matchMedia("(min-width: 64rem)").matches || t.name === "sort") e.currentTarget.requestSubmit();
      }}
    >
      {children}
    </form>
  );
}

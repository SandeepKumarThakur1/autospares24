"use client";

import { useState } from "react";

export function NewsletterForm() {
  const [done, setDone] = useState(false);
  if (done) return <p className="mt-4 text-sm text-ok-600">Thanks! Newsletter sending will be connected with the email service.</p>;
  return (
    <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
      <input type="email" required placeholder="Email address" aria-label="Email address" className="h-10 min-w-0 flex-1 rounded-lg border border-ink-700 bg-ink-900 px-3 text-sm text-white placeholder:text-ink-500 outline-none focus:border-accent-600" />
      <button className="h-10 rounded-lg bg-accent-600 px-4 text-sm font-semibold text-white hover:bg-accent-700">Join</button>
    </form>
  );
}

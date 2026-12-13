"use client";

import { useState } from "react";

export default function ContactForm() {
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
    e.target.reset();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-white border border-sand p-5">
      <h2 className="font-extrabold mb-4">پیام به ما</h2>

      {sent && (
        <p className="mb-4 rounded-xl bg-leaf/10 px-4 py-3 text-sm text-leaf">
          پیام شما ثبت شد. به‌زودی پاسخ می‌دهیم.
        </p>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <input
          required
          name="name"
          placeholder="نام شما"
          className="rounded-xl border border-sand bg-cream/40 px-3 py-2.5 text-sm outline-none focus:border-brand"
        />
        <input
          required
          name="phone"
          dir="ltr"
          placeholder="شماره تماس"
          className="rounded-xl border border-sand bg-cream/40 px-3 py-2.5 text-sm outline-none focus:border-brand"
        />
        <div className="sm:col-span-2">
          <textarea
            required
            name="message"
            rows={5}
            placeholder="متن پیام…"
            className="w-full rounded-xl border border-sand bg-cream/40 px-3 py-2.5 text-sm outline-none focus:border-brand"
          />
        </div>
      </div>

      <button
        type="submit"
        className="mt-4 rounded-xl bg-brand px-6 py-3 font-semibold text-cream hover:bg-brand-dark transition"
      >
        ارسال پیام
      </button>
    </form>
  );
}

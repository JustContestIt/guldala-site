"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/icons";
import { ym } from "@/lib/metrika";

// Right after the checkout (?new=1): the request is in, the manager answers in WhatsApp (call 14.12.2026: the main button
// opens the chat with only the order number typed in). ?new=1 leaves the address, so a reload or a shared link neither shows this again nor empties a basket
export function SentNotice({ title, text, wa, ok, close }: { title: string; text: string; wa: string; ok: string; close: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const shown = useRef(false); // the page kept hidden (cacheComponents' Activity) runs Effects again when it comes back
  useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    ref.current?.showModal();
    ym("reachGoal", "order"); // the site's request is in: Metrica's goal «order» (a JavaScript event)
    const url = new URL(location.href);
    url.searchParams.delete("new");
    history.replaceState(history.state, "", url);
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="sent-title"
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="pop m-auto w-[calc(100%-1.5rem)] max-w-md rounded-3xl bg-white p-6 text-ink shadow-xl backdrop:bg-[#15231b80] sm:p-8"
    >
      <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-mint text-accent">
        <Icon name="check" className="size-6" strokeWidth={2.2} />
      </span>
      <h2 id="sent-title" className="mt-4 text-2xl">{title}</h2>
      <p className="mt-2">{text}</p>
      <form method="dialog" className="mt-6 grid gap-2">
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => ref.current?.close()}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-dark"
        >
          <Icon name="whatsapp" className="size-5" /> {ok}
        </a>
        <button className="inline-flex min-h-11 w-full items-center justify-center rounded-xl px-5 text-sm font-semibold text-accent-dark hover:bg-mint">{close}</button>
      </form>
    </dialog>
  );
}

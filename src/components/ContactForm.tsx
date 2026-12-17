"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { CONTACT_EMAIL, TOPICS, mailto } from "@/lib/site";


/**
 * Composes an email in the visitor's own email app. Nothing is sent or stored by this site.
 */
export function ContactForm({ initialTopic = "idea" }: { initialTopic?: string }) {
  const [topic, setTopic] = useState(initialTopic);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);
  const [copied, setCopied] = useState(false);
  const t = TOPICS.find((x) => x.id === topic) ?? TOPICS[1];

  const href = mailto(t.subject, `${message.trim()}${name.trim() ? `\n\n${name.trim()}` : ""}`);

  return (
    <form
      className="rounded-3xl border border-rule bg-parchment p-5 md:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        window.location.href = href;
        setOpened(true);
      }}
    >
      <fieldset>
        <legend className="font-semibold">What is it about?</legend>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Topic">
          {TOPICS.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={topic === x.id} className="chip !py-1.5 text-sm" onClick={() => setTopic(x.id)}>
              {x.label}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="mt-6 block">
        <span className="font-semibold">Your message</span>
        <textarea
          required
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            topic === "error"
              ? "Which page, which number, and where you think the right value comes from."
              : topic === "fruit"
                ? "Which fruit, and what it is called where you live."
                : "Tell me what you liked, what confused you, or what you would change."
          }
          className="mt-2 w-full rounded-2xl border border-rule bg-paper px-4 py-3 text-[1rem] placeholder:text-ink-3 focus:border-forest-2 focus:outline-none"
        />
      </label>

      <label className="mt-4 block">
        <span className="font-semibold">Your name</span> <span className="text-ink-3">(optional)</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          className="mt-2 h-11 w-full max-w-sm rounded-full border border-rule bg-paper px-4 focus:border-forest-2 focus:outline-none"
        />
      </label>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary">
          Open in my email app
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={async () => {
            await navigator.clipboard?.writeText(CONTACT_EMAIL).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied && <Icon name="check" />}
          {copied ? "Email address copied" : "Copy email address"}
        </button>
      </div>
      <p className="mt-4 text-sm text-ink-3" aria-live="polite">
        {opened
          ? "Your email app should have opened with the message ready. If it didn't, copy the address above and paste your message into any email."
          : "This opens your own email app with your message filled in. Nothing is sent or stored by this website."}
      </p>
    </form>
  );
}

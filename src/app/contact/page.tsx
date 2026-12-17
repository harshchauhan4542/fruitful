import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { HeaderDecor, Leaf } from "@/components/ui/Decor";
import { CONTACT_EMAIL, TOPICS, mailto } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell us what you like about Fruitful, suggest an improvement, report a wrong number or ask for a fruit to be added.",
};

export default function ContactPage() {
  return (
    <div className="relative isolate mx-auto max-w-[80rem] px-5 md:px-10 pt-10 md:pt-14 pb-20">
      <HeaderDecor />
      <header className="mb-10 max-w-3xl">
        <h1 className="display text-[clamp(2.4rem,6vw,4rem)] text-forest">Say hello</h1>
        <p className="mt-4 text-lg text-ink-2">
          Fruitful is a one-person side project. If you like it, if something is confusing, or if you spot a number that looks wrong, I would love to
          hear from you. I read every message.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>

        <aside className="lg:col-span-5 grid content-start gap-8">
          <div>
            <h2 className="display text-2xl text-forest">Or email me directly</h2>
            <a href={`mailto:${CONTACT_EMAIL}`} className="link mt-2 inline-block break-all text-lg font-semibold">
              {CONTACT_EMAIL}
            </a>
          </div>

          <div>
            <h2 className="display text-2xl text-forest">Quick notes</h2>
            <p className="mt-1 text-sm text-ink-3">Each opens an email with the subject filled in.</p>
            <ul className="mt-4 grid gap-2">
              {TOPICS.map((t) => (
                <li key={t.id}>
                  <a
                    href={mailto(t.subject)}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-rule px-4 py-3 hover:border-forest-2 hover:bg-mist"
                  >
                    <span>{t.label}</span>
                    <Leaf className="w-4 flex-none text-sage transition-transform group-hover:rotate-45 group-hover:text-forest-2" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-mist p-5 text-sm text-ink-2">
            <p className="font-semibold text-ink">Reporting a wrong number?</p>
            <p className="mt-1">
              Please include the fruit, the nutrient and where you saw a different value. Every figure on this site comes from a named source, so I can check
              it against that source and correct it.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { shortRef } from "@/components/Evidence";
import { Slice } from "@/components/ui/Slice";
import { Icon } from "@/components/ui/Icon";
import { fruits, references } from "@/lib/data";
import { CONDITIONS, INTENTS, matchIntents, type ConditionId, type Intent } from "@/lib/intents";
import { getGoal, recommend, type Recommendation } from "@/lib/recommend";
import { getRegion, isLocalNow, seasonStatus } from "@/lib/regions";
import { usePrefs } from "@/lib/store";
import { useCurrentMonth } from "@/lib/useNow";

const POPULAR = ["regular", "immune", "full", "hydrate", "heart", "blood-sugar", "energy", "more-fibre"];

export function GoalFinder() {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const intent = INTENTS.find((i) => i.id === params.get("i")) ?? null;
  const conds = new Set((params.get("c") ?? "").split(",").filter(Boolean) as ConditionId[]);
  const [prefs] = usePrefs();
  const month = useCurrentMonth();
  const region = getRegion(prefs.region);

  const [aboutOpen, setAboutOpen] = useState(false);
  const aboutRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aboutOpen) return;
    const onDown = (e: MouseEvent) => {
      if (aboutRef.current && !aboutRef.current.contains(e.target as Node)) setAboutOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAboutOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [aboutOpen]);

  function update(next: { i?: string | null; c?: ConditionId[] }) {
    const q = new URLSearchParams(params.toString());
    if (next.i !== undefined) {
      if (next.i) q.set("i", next.i);
      else q.delete("i");
    }
    if (next.c !== undefined) {
      if (next.c.length) q.set("c", next.c.join(","));
      else q.delete("c");
    }
    router.replace(`${path}?${q.toString()}`, { scroll: false });
  }
  const toggle = (id: ConditionId) => {
    const s = new Set(conds);
    if (s.has(id)) s.delete(id);
    else s.add(id);
    update({ c: CONDITIONS.map((c) => c.id).filter((c) => s.has(c)) });
  };

  // Cheap (30 fruits), so computed on every render.
  const result = (() => {
    if (!intent) return null;
    const goal = getGoal(intent.goal);
    const hidden: { name: string; why: string }[] = [];
    const flags = new Map<string, string[]>();
    const pool = fruits.filter((f) => {
      if (conds.has("season") && month && !(isLocalNow(f, region.code, month) || seasonStatus(f, region.code, month) === "year-round")) {
        return false;
      }
      for (const c of CONDITIONS) {
        if (!conds.has(c.id)) continue;
        const r = c.test(f);
        if (r === "remove") {
          hidden.push({ name: f.name, why: c.label });
          return false;
        }
        if (r) flags.set(f.slug, [...(flags.get(f.slug) ?? []), r]);
      }
      return true;
    });
    const { ranked } = recommend(goal.id, pool);
    return { goal, ranked, hidden, flags };
  })();

  return (
    <div>
      <section aria-label="Tell us what you want" className="rounded-3xl border border-rule bg-parchment p-4 md:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <IntentBox intent={intent} onPick={(i) => update({ i: i.id })} />

          <div className="relative" ref={aboutRef}>
            <button
              type="button"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-rule bg-paper px-4 text-[0.95rem] font-semibold hover:border-ink-3 whitespace-nowrap"
              aria-expanded={aboutOpen}
              aria-controls="about-menu"
              onClick={() => setAboutOpen((o) => !o)}
            >
              <Icon name="filter" />
              About me
              {conds.size > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-forest-2 px-1.5 text-xs text-paper tnum">{conds.size}</span>
              )}
              <Icon name="chevron" className={`text-ink-3 transition-transform ${aboutOpen ? "rotate-180" : ""}`} />
            </button>
            {aboutOpen && (
              <div id="about-menu" className="filter-pop absolute right-0 lg:right-0 left-0 lg:left-auto z-30 mt-2 w-[min(92vw,22rem)] rounded-2xl border border-rule bg-parchment p-4 shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
                <p className="text-sm font-semibold">About me</p>
                <p className="text-xs text-ink-3">Optional. Changes which fruit we suggest.</p>
                <div className="mt-3 grid gap-0.5">
                  {CONDITIONS.map((c) => (
                    <label key={c.id} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-mist">
                      <input type="checkbox" checked={conds.has(c.id)} onChange={() => toggle(c.id)} className="h-4 w-4 accent-[var(--forest-2)]" />
                      <span className="text-[0.95rem]">I {c.label}</span>
                    </label>
                  ))}
                </div>
                <div className="mt-3 flex justify-between border-t border-rule pt-3">
                  <button type="button" className="link text-sm" onClick={() => update({ c: [] })}>
                    Clear
                  </button>
                  <button type="button" className="btn btn-primary btn-small" onClick={() => setAboutOpen(false)}>
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-xs font-semibold text-ink-3 whitespace-nowrap">Popular:</span>
          {POPULAR.map((id) => {
            const i = INTENTS.find((x) => x.id === id)!;
            return (
              <button key={id} type="button" className="chip !py-1 text-sm whitespace-nowrap" aria-pressed={intent?.id === id} onClick={() => update({ i: id })}>
                {i.text}
              </button>
            );
          })}
        </div>

        {conds.size > 0 && (
          <ul className="mt-3 flex flex-wrap items-center gap-2" aria-label="About me">
            {CONDITIONS.filter((c) => conds.has(c.id)).map((c) => (
              <li key={c.id}>
                <button type="button" className="chip !py-1 text-sm" data-on="true" onClick={() => toggle(c.id)} aria-label={`Remove: I ${c.label}`}>
                  I {c.label} <Icon name="close" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {!result ? (
        <EmptyState onPick={(id) => update({ i: id })} />
      ) : (
        <Answer
          key={`${intent!.id}|${[...conds].sort().join(",")}`}
          intent={intent!}
          result={result}
          conds={conds}
          regionName={region.name}
          onClear={() => update({ c: [] })}
        />
      )}
    </div>
  );
}

function IntentBox({ intent, onPick }: { intent: Intent | null; onPick: (i: Intent) => void }) {
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const open = query !== null;
  const options = useMemo(() => (open ? matchIntents(query ?? "") : []), [open, query]);

  function choose(i: Intent) {
    onPick(i);
    setQuery(null);
    inputRef.current?.blur();
  }

  return (
    <div className="relative flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <label htmlFor={`${listId}-input`} className="display whitespace-nowrap text-2xl text-forest">
        I want to…
      </label>
      <div className="relative flex-1">
        <input
          ref={inputRef}
          id={`${listId}-input`}
          role="combobox"
          aria-expanded={open && options.length > 0}
          aria-controls={`${listId}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && options[active] ? `${listId}-${options[active].id}` : undefined}
          autoComplete="off"
          className="h-11 w-full rounded-full border border-rule bg-paper pl-11 pr-5 text-[1.0625rem] placeholder:text-ink-3 focus:border-forest-2 focus:outline-none"
          placeholder="e.g. feel less bloated, energy for the gym"
          value={query ?? intent?.text ?? ""}
          onFocus={() => {
            setQuery("");
            setActive(0);
          }}
          onBlur={() => setTimeout(() => setQuery(null), 120)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, options.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter" && options[active]) {
              e.preventDefault();
              choose(options[active]);
            } else if (e.key === "Escape") {
              setQuery(null);
              inputRef.current?.blur();
            }
          }}
        />
        <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        {open && (
          <ul
            id={`${listId}-list`}
            role="listbox"
            className="absolute z-30 mt-2 w-full max-h-80 overflow-auto rounded-2xl border border-rule bg-parchment p-2 shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
          >
            {options.length === 0 ? (
              <li className="px-4 py-3 text-ink-2">
                No match yet. Try words like “fibre”, “energy”, “heart” or “hydrated”.
              </li>
            ) : (
              options.map((o, idx) => (
                <li
                  key={o.id}
                  id={`${listId}-${o.id}`}
                  role="option"
                  aria-selected={idx === active}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    choose(o);
                  }}
                  onMouseEnter={() => setActive(idx)}
                  className={`flex items-center justify-between gap-4 rounded-xl px-4 py-2.5 cursor-pointer ${idx === active ? "bg-mist" : ""}`}
                >
                  <span>
                    <span className="text-ink-3">I want to </span>
                    <span className="font-semibold">{o.text}</span>
                  </span>
                  <span className="text-xs text-ink-3 whitespace-nowrap">{getGoal(o.goal).short}</span>
                </li>
              ))
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

function EmptyState({ onPick }: { onPick: (id: string) => void }) {
  const groups = [...new Set(INTENTS.map((i) => i.goal))].map((g) => ({ goal: getGoal(g), intents: INTENTS.filter((i) => i.goal === g) }));
  return (
    <section className="mt-14" aria-labelledby="browse-h">
      <h2 id="browse-h" className="display text-3xl">Or start from a goal</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map(({ goal, intents }) => (
          <li key={goal.id} className="card p-5 flex flex-col">
            <p className="display text-xl">{goal.title}</p>
            <p className="mt-1 text-sm text-ink-2">{goal.question}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {intents.map((i) => (
                <button key={i.id} type="button" onClick={() => onPick(i.id)} className="text-left text-sm font-semibold text-forest-2 hover:underline">
                  {i.text}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface Result {
  goal: ReturnType<typeof getGoal>;
  ranked: Recommendation[];
  hidden: { name: string; why: string }[];
  flags: Map<string, string[]>;
}

function Answer({
  intent,
  result,
  conds,
  regionName,
  onClear,
}: {
  intent: Intent;
  result: Result;
  conds: Set<ConditionId>;
  regionName: string;
  onClear: () => void;
}) {
  const { goal, ranked, hidden, flags } = result;
  const [first, second, third] = ranked;
  const rest = ranked.slice(3, 11);
  const active = CONDITIONS.filter((c) => conds.has(c.id));

  if (!first) {
    return (
      <section className="mt-12 card p-8 max-w-2xl" aria-live="polite">
        <h2 className="display text-3xl">Nothing fits all of that</h2>
        <p className="mt-3 text-ink-2">
          Your “About me” choices removed every fruit for this goal{conds.has("season") ? ` in ${regionName} this month` : ""}. Try turning one off.
        </p>
        <button type="button" className="btn btn-primary mt-6" onClick={onClear}>
          Clear my choices
        </button>
      </section>
    );
  }

  return (
    <section className="mt-12" aria-live="polite" aria-labelledby="answer-h">
      <h2 id="answer-h" className="display text-[clamp(1.9rem,4vw,3rem)] max-w-4xl">
        To {intent.text}, start with {first.fruit.name.toLowerCase()}.
      </h2>
      <p className="mt-3 text-lg text-ink-2 max-w-3xl">{goal.question.replace(/\?$/, "")}: here are the best fits{active.length ? " for you" : ""}, ranked by a rule you can check below.</p>

      <div className="mt-8 grid gap-5 lg:grid-cols-12">
        <PickCard rec={first} rank={1} big flags={flags.get(first.fruit.slug)} className="deal lg:col-span-6 lg:row-span-2" />
        {second && <PickCard rec={second} rank={2} flags={flags.get(second.fruit.slug)} className="deal lg:col-span-6" style={{ "--i": 1 } as React.CSSProperties} />}
        {third && <PickCard rec={third} rank={3} flags={flags.get(third.fruit.slug)} className="deal lg:col-span-6" style={{ "--i": 2 } as React.CSSProperties} />}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 panel p-6 md:p-8">
          <h3 className="display text-2xl">How to make it work</h3>
          <ul className="mt-4 grid gap-3">
            {goal.tips.map((t) => (
              <li key={t} className="flex gap-3">
                <svg className="mt-1 flex-none text-forest-2" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                  <path d="M4 10.5l4 4 8-9" />
                </svg>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5 border-t-2 border-sage pt-6">
          <h3 className="display text-2xl">Also good</h3>
          {rest.length ? (
            <ol start={4} className="mt-4 grid gap-1">
              {rest.map((r, i) => (
                <li key={r.fruit.slug} className="deal" style={{ "--i": 3 } as React.CSSProperties}>
                  <Link href={`/fruits/${r.fruit.slug}`} className="group flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-parchment">
                    <span className="w-6 text-sm text-ink-3 tnum">{i + 4}</span>
                    <span className="font-semibold group-hover:text-forest-2">{r.fruit.name}</span>
                    <span className="ml-auto text-sm text-ink-2 tnum">{r.metric}</span>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-ink-2">No other fruit fits your choices.</p>
          )}
        </div>
      </div>

      {(active.length > 0 || hidden.length > 0) && (
        <div className="mt-6 rounded-[1.25rem] border border-sun/50 bg-sun-tint p-6 md:p-8">
          <h3 className="display text-2xl">What your choices changed</h3>
          <ul className="mt-3 grid gap-2">
            {active.map((c) => (
              <li key={c.id}>
                <span className="font-semibold">I {c.label}.</span>{" "}
                <span className="text-ink-2">
                  {c.id === "season" ? `We show only fruit in season in ${regionName} this month.` : c.effect}
                  {c.refs.length > 0 && (
                    <>
                      {" "}Source:{" "}
                      {c.refs.map((r, i) => (
                        <span key={r}>
                          {i > 0 && "; "}
                          <a className="link" href={references[r].url} target="_blank" rel="noopener noreferrer">
                            {shortRef(references[r].text)}
                          </a>
                        </span>
                      ))}
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
          {hidden.length > 0 && (
            <p className="mt-4 text-sm text-ink-2">
              Hidden for you: {hidden.map((h) => h.name).join(", ")}.
            </p>
          )}
        </div>
      )}

      <details className="mt-6 card p-6 md:p-8 group">
        <summary className="cursor-pointer list-none flex items-center justify-between gap-4">
          <span className="display text-2xl">How we picked</span>
          <span className="text-forest-2 font-semibold text-sm group-open:hidden">Show the rule</span>
          <span className="text-forest-2 font-semibold text-sm hidden group-open:inline">Hide</span>
        </summary>
        <div className="mt-4 grid gap-4 md:grid-cols-2 text-[0.975rem]">
          <div>
            <p className="font-semibold">The rule</p>
            <p className="mt-1 text-ink-2">{goal.rule}</p>
          </div>
          <div>
            <p className="font-semibold">Worth knowing</p>
            <p className="mt-1 text-ink-2">{goal.caveat}</p>
            <p className="mt-3 text-sm text-ink-2">
              Sources:{" "}
              {goal.refs.map((r, i) => (
                <span key={r}>
                  {i > 0 && "; "}
                  <a className="link" href={references[r].url} target="_blank" rel="noopener noreferrer">
                    {shortRef(references[r].text)}
                  </a>
                </span>
              ))}
              . Nutrient values from USDA FoodData Central.
            </p>
          </div>
        </div>
      </details>
      <p className="mt-6 text-sm text-ink-3">General information, not medical advice. If you have a health condition, check changes with a professional.</p>
    </section>
  );
}

function PickCard({
  rec,
  rank,
  big = false,
  flags,
  className = "",
  style,
}: {
  style?: React.CSSProperties;
  rec: Recommendation;
  rank: number;
  big?: boolean;
  flags?: string[];
  className?: string;
}) {
  const f = rec.fruit;
  const allFlags = [...(flags ?? []), ...rec.flags.filter((x) => !(flags ?? []).includes(x))];
  return (
    <Link
      href={`/fruits/${f.slug}`}
      style={{ "--fruit": f.color, ...style } as React.CSSProperties}
      className={`group flex gap-5 sm:gap-7 border-t-2 border-sage pt-6 ${big ? "flex-col sm:flex-row lg:flex-col" : "flex-row items-start"} ${className}`}
    >
      <div className={`relative flex-none ${big ? "w-56 sm:w-64 lg:w-80" : "w-24 sm:w-32"}`}>
        <Slice img={f.image} color={f.color} vt={f.slug} sizes={big ? "20rem" : "8rem"} className="w-full transition-transform duration-500 group-hover:rotate-[8deg]" />
        <span className={`absolute -left-1 -top-1 grid place-items-center rounded-full bg-ink text-paper font-bold tnum ${big ? "h-12 w-12 text-lg" : "h-8 w-8 text-sm"}`}>
          <span className="sr-only">Rank </span>{rank}
        </span>
      </div>
      <div className="flex flex-col gap-2 min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className={`display ${big ? "text-4xl" : "text-2xl"} group-hover:text-forest-2`}>{f.name}</h3>
          {rec.tier && <span className="pill">{rec.tier}</span>}
        </div>
        <p className={`font-bold tnum ${big ? "text-2xl" : "text-lg"} text-forest-2`}>
          {rec.metric} <span className="text-base font-medium text-ink-2">in {f.serving.label.toLowerCase()}</span>
        </p>
        <p className="text-ink-2">{rec.reasons[0]}</p>
        {rec.evidence[0] && big && (
          <p className="text-sm text-ink-2">
            <span className={`grade grade-${rec.evidence[0].g} mr-2 !w-6 !h-6 text-xs`}>{rec.evidence[0].g}</span>
            {rec.evidence[0].t}
          </p>
        )}
        {allFlags.length > 0 && (
          <ul className="mt-1 grid gap-1">
            {allFlags.map((x) => (
              <li key={x} className="text-sm text-alert flex gap-2">
                <Icon name="warn" className="mt-1" />
                <span>{x}</span>
              </li>
            ))}
          </ul>
        )}
        <span className="mt-auto pt-2 text-sm font-semibold text-forest-2">See {f.name.toLowerCase()} in full</span>
      </div>
    </Link>
  );
}

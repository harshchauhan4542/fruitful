"use client";

import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/Photo";
import { whatsappUrl } from "@/components/FruitActions";
import { RegionSelect } from "@/components/RegionSelect";
import { fruits, getFruit } from "@/lib/data";
import { fmt } from "@/lib/nutrition";
import { useFavourites, useRecent, useShoppingList } from "@/lib/store";
import type { Fruit } from "@/lib/types";

function Thumbs({ list, empty }: { list: Fruit[]; empty: React.ReactNode }) {
  if (!list.length) return <div className="mt-4 text-ink-2">{empty}</div>;
  return (
    <ul className="mt-5 grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-4">
      {list.map((f) => (
        <li key={f.slug}>
          <Link href={`/fruits/${f.slug}`} className="group block">
            <div className={`relative aspect-square overflow-hidden ${f.image.blend ? "bg-paper" : "bg-parchment"}`}>
              <Photo img={f.image} sizes="10rem" />
            </div>
            <p className="display text-lg mt-1.5 group-hover:text-forest">{f.name}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SavedView() {
  const { favs, toggle } = useFavourites();
  const { recent, clear } = useRecent();
  const { items, add, toggle: tick, remove, clearDone } = useShoppingList();
  const [text, setText] = useState("");
  const [suggest, setSuggest] = useState("");
  const [copied, setCopied] = useState(false);

  const favFruits = favs.map(getFruit).filter((f): f is Fruit => !!f);
  const recentFruits = recent.map(getFruit).filter((f): f is Fruit => !!f);
  const open = items.filter((i) => !i.done);
  const listText = `My fruit shopping list:\n${open.map((i) => `- ${i.text}`).join("\n")}`;

  return (
    <div className="grid gap-16 lg:grid-cols-12">
      <section className="lg:col-span-5 lg:order-2" aria-labelledby="list-h">
        <div className="bg-parchment p-6 md:p-8">
          <h2 id="list-h" className="display text-4xl">Shopping list</h2>
          <form
            className="mt-5 flex gap-3 items-end"
            onSubmit={(e) => {
              e.preventDefault();
              const t = text.trim();
              if (!t) return;
              const match = fruits.find((f) => f.name.toLowerCase() === t.toLowerCase());
              add(match ? match.name : t, match?.slug);
              setText("");
            }}
          >
            <label className="flex-1">
              <span className="sr-only">Add an item</span>
              <input
                list="fruit-names"
                className="field w-full"
                placeholder="Add a fruit or anything else"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <datalist id="fruit-names">
                {fruits.map((f) => (
                  <option key={f.slug} value={f.name} />
                ))}
              </datalist>
            </label>
            <button type="submit" className="btn btn-primary btn-small">Add</button>
          </form>

          {items.length === 0 ? (
            <p className="mt-6 text-ink-2">
              Your list is empty. Add items here, or use &ldquo;Add to shopping list&rdquo; on any fruit page.
            </p>
          ) : (
            <ul className="mt-6">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 border-b border-rule py-2.5">
                  <input
                    id={`item-${i.id}`}
                    type="checkbox"
                    checked={i.done}
                    onChange={() => tick(i.id)}
                    className="w-5 h-5 accent-[var(--forest)]"
                  />
                  <label htmlFor={`item-${i.id}`} className={`flex-1 ${i.done ? "line-through text-ink-2" : ""}`}>
                    {i.text}
                  </label>
                  {i.slug && (
                    <Link href={`/fruits/${i.slug}`} className="text-xs link text-ink-2">
                      Nutrition
                    </Link>
                  )}
                  <button type="button" onClick={() => remove(i.id)} className="text-ink-2 hover:text-alert p-1" aria-label={`Remove ${i.text}`}>
                    <svg width="14" height="14" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden>
                      <path d="M5 5l14 14M19 5L5 19" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {items.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              <a
                href={whatsappUrl(listText)}
                target="_blank"
                rel="noopener noreferrer"
                className={`btn btn-ghost btn-small ${open.length ? "" : "pointer-events-none opacity-50"}`}
                aria-disabled={!open.length}
              >
                Send list on WhatsApp
              </a>
              <button
                type="button"
                className="btn btn-ghost btn-small"
                disabled={!open.length}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(listText);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  } catch {
                    /* clipboard unavailable */
                  }
                }}
              >
                {copied ? "Copied" : "Copy list"}
              </button>
              {items.some((i) => i.done) && (
                <button type="button" className="btn btn-ghost btn-small" onClick={clearDone}>
                  Remove ticked items
                </button>
              )}
            </div>
          )}

          {favFruits.some((f) => !items.some((i) => i.slug === f.slug && !i.done)) && (
            <div className="mt-8">
              <label className="text-sm flex items-center gap-2">
                <span className="text-ink-2">Add a favourite</span>
                <select className="field text-sm flex-1" value={suggest} onChange={(e) => setSuggest(e.target.value)}>
                  <option value="">Choose…</option>
                  {favFruits
                    .filter((f) => !items.some((i) => i.slug === f.slug && !i.done))
                    .map((f) => (
                      <option key={f.slug} value={f.slug}>
                        {f.name}
                      </option>
                    ))}
                </select>
                <button
                  type="button"
                  className="btn btn-ghost btn-small"
                  disabled={!suggest}
                  onClick={() => {
                    const f = getFruit(suggest);
                    if (f) add(f.name, f.slug);
                    setSuggest("");
                  }}
                >
                  Add
                </button>
              </label>
            </div>
          )}
        </div>
      </section>

      <div className="lg:col-span-7 lg:order-1 grid gap-16 content-start">
        <section aria-labelledby="fav-h">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="fav-h" className="display text-4xl">Favourites</h2>
            {favFruits.length > 1 && (
              <Link href={`/compare?f=${favFruits.slice(0, 3).map((f) => f.slug).join(",")}`} className="link text-sm">
                Compare {favFruits.length > 3 ? "the first three" : "these"}
              </Link>
            )}
          </div>
          {favFruits.length > 0 ? (
            <ul className="mt-5">
              {favFruits.map((f) => (
                <li key={f.slug} className="flex items-center gap-4 border-b border-rule py-3">
                  <Link href={`/fruits/${f.slug}`} className={`relative w-16 h-16 shrink-0 overflow-hidden ${f.image.blend ? "bg-paper" : "bg-parchment"}`}>
                    <Photo img={f.image} sizes="4rem" />
                  </Link>
                  <div className="flex-1">
                    <Link href={`/fruits/${f.slug}`} className="display text-2xl hover:text-forest">{f.name}</Link>
                    <p className="text-sm text-ink-2 tnum">
                      {fmt(f.nutrients.energy)} kcal, {f.nutrients.fibre == null ? "fibre not reported" : `${fmt(f.nutrients.fibre, 1)} g fibre`}, {fmt(f.nutrients.vitC)} mg vitamin C per 100 g
                    </p>
                  </div>
                  <button type="button" className="text-sm link text-ink-2" onClick={() => toggle(f.slug)}>
                    Remove<span className="sr-only"> {f.name} from favourites</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-ink-2">
              No favourites yet. Tap the heart on any fruit in the <Link href="/fruits" className="link">library</Link> to keep it here.
            </p>
          )}
        </section>

        <section aria-labelledby="recent-h">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="recent-h" className="display text-4xl">Recently viewed</h2>
            {recentFruits.length > 0 && (
              <button type="button" className="link text-sm" onClick={clear}>
                Clear history
              </button>
            )}
          </div>
          <Thumbs list={recentFruits} empty={<>Fruits you open will appear here.</>} />
        </section>

        <section aria-labelledby="pref-h">
          <h2 id="pref-h" className="display text-4xl">Your settings</h2>
          <p className="mt-2 text-sm text-ink-2">
            Region sets seasons and currency; units change how serving weights are shown. Saved only in this browser.
          </p>
          <div className="mt-5">
            <RegionSelect showUnits />
          </div>
        </section>
      </div>
    </div>
  );
}

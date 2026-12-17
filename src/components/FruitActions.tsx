"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFavourites, useRecent, useShoppingList } from "@/lib/store";

export function RecordVisit({ slug }: { slug: string }) {
  const { push } = useRecent();
  useEffect(() => {
    push(slug);
  }, [slug, push]);
  return null;
}

export function whatsappUrl(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function FavouriteButton({
  slug,
  name,
  className = "btn btn-ghost btn-small",
  compact = false,
}: {
  slug: string;
  name: string;
  className?: string;
  compact?: boolean;
}) {
  const { favs, toggle } = useFavourites();
  const on = favs.includes(slug);
  const label = on ? `Saved ${name} to favourites` : `Save ${name} to favourites`;
  return (
    <button type="button" className={className} aria-pressed={on} onClick={() => toggle(slug)} title={compact ? label : undefined}>
      <svg className="heart-icon" width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
        <path d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.4 4 7.3 4c2.1 0 3.6 1.1 4.7 2.7C13.1 5.1 14.6 4 16.7 4 20.6 4 23 8 21.5 11.7 19.5 16.4 12 21 12 21z" />
      </svg>
      {compact ? <span className="sr-only">{label}</span> : <>{on ? "Saved to favourites" : "Save to favourites"}<span className="sr-only"> {name}</span></>}
    </button>
  );
}

export function FruitActions({ slug, name, shareText }: { slug: string; name: string; shareText: string }) {
  const { items, add } = useShoppingList();
  const inList = items.some((i) => i.slug === slug && !i.done);
  const [copied, setCopied] = useState(false);

  return (
    <div className="flex flex-wrap gap-2.5">
      <FavouriteButton slug={slug} name={name} />
      <button type="button" className="btn btn-ghost btn-small" onClick={() => add(name, slug)} disabled={inList} aria-disabled={inList}>
        <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
          {inList ? <path d="M4 12l5 5L20 6" /> : <path d="M12 5v14M5 12h14" />}
        </svg>
        {inList ? "On your shopping list" : "Add to shopping list"}
      </button>
      <a
        className="btn btn-ghost btn-small"
        href={whatsappUrl(shareText)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          e.preventDefault();
          window.open(whatsappUrl(`${shareText}\n${window.location.href}`), "_blank", "noopener,noreferrer");
        }}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          <path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.8 11.9 11.9 0 004.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.2z" />
        </svg>
        Share on WhatsApp
      </a>
      <button
        type="button"
        className="btn btn-ghost btn-small"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(`${shareText}\n${window.location.href}`);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            /* clipboard unavailable */
          }
        }}
      >
        {copied ? "Copied" : "Copy summary"}
      </button>
      <Link className="btn btn-ghost btn-small" href={`/compare?f=${slug}`}>
        Compare with another fruit
      </Link>
    </div>
  );
}

import { references } from "@/lib/data";
import type { Grade } from "@/lib/types";

export const GRADE_INFO: Record<Grade, { name: string; description: string }> = {
  A: { name: "Established", description: "Established nutritional fact, or strong and consistent evidence from food composition data or systematic reviews." },
  B: { name: "Strong association", description: "Consistent findings from large cohort studies or randomised trials, though cause and effect may not be fully proven." },
  C: { name: "Preliminary", description: "Small, short or laboratory studies. Interesting, but not enough to act on." },
  D: { name: "Unsupported", description: "A popular claim that is unsupported or contradicted by the evidence." },
};

export function GradeMark({ grade, withName = false }: { grade: Grade; withName?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2" title={`Grade ${grade}: ${GRADE_INFO[grade].name}`}>
      <span className={`grade grade-${grade}`} aria-hidden>
        {grade}
      </span>
      <span className={withName ? "text-sm font-semibold" : "sr-only"}>
        {withName ? GRADE_INFO[grade].name : `Evidence grade ${grade}, ${GRADE_INFO[grade].name.toLowerCase()}.`}
      </span>
    </span>
  );
}

/** Ordered citation registry for one page. */
export class Citations {
  order: string[] = [];
  n(id: string): number {
    let i = this.order.indexOf(id);
    if (i === -1) {
      this.order.push(id);
      i = this.order.length - 1;
    }
    return i + 1;
  }
}

export function Cite({ ids, cites }: { ids: string[]; cites: Citations }) {
  const valid = ids.filter((id) => references[id]);
  if (!valid.length) return null;
  return (
    <sup className="ml-0.5 tnum text-[0.7em]">
      {valid.map((id, i) => {
        const n = cites.n(id);
        return (
          <span key={id}>
            {i > 0 && ","}
            <a href={`#ref-${id}`} className="text-forest hover:underline" aria-label={`Reference ${n}`}>
              {n}
            </a>
          </span>
        );
      })}
    </sup>
  );
}

export function ReferenceList({ cites, title = "References" }: { cites: Citations; title?: string }) {
  if (!cites.order.length) return null;
  return (
    <section aria-labelledby={title ? "refs-h" : undefined} aria-label={title ? undefined : "References"}>
      {title && <h2 id="refs-h" className="display text-3xl">{title}</h2>}
      <ol className="mt-5 grid gap-3 text-sm text-ink-2 list-decimal pl-5 marker:tnum">
        {cites.order.map((id) => {
          const r = references[id];
          return (
            <li key={id} id={`ref-${id}`} className="scroll-mt-24 pl-1">
              {r.text}{" "}
              <a className="link break-all" href={r.url} target="_blank" rel="noopener noreferrer">
                {r.url.replace(/^https?:\/\//, "")}
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Walks a JSX tree and registers every <Cite> in document order, so numbering is fixed before rendering. */
export function collectCites(node: unknown, cites: Citations): void {
  if (node == null || typeof node !== "object") return;
  if (Array.isArray(node)) {
    node.forEach((n) => collectCites(n, cites));
    return;
  }
  const el = node as { type?: unknown; props?: { ids?: string[]; children?: unknown } };
  if (el.type === Cite && el.props?.ids) {
    el.props.ids.filter((id) => references[id]).forEach((id) => cites.n(id));
    return;
  }
  if (el.props && "children" in el.props) collectCites(el.props.children, cites);
}

/** A short label for a reference: "Reynolds et al., 2019" or the publishing organisation. */
export function shortRef(text: string): string {
  const year = text.match(/\b(19|20)\d{2}\b/g)?.pop();
  const author = text.match(/^([A-Z][\p{L}'-]+) [A-Z]{1,3}(,|\.)/u);
  if (author) {
    const single = author[2] === ".";
    return `${author[1]}${single ? "" : " et al."}${year ? `, ${year}` : ""}`;
  }
  // Organisation: up to the first full stop that ends a real word (skips "U.S.").
  const m = text.match(/^(.*?[\p{L})]{3,})\.\s/u);
  return m ? m[1] : text;
}

import { ViewTransition } from "react";
import { Photo } from "@/components/Photo";
import type { ImageCredit } from "@/lib/types";

/**
 * A fruit photo presented as a cross-section: rind (the fruit's colour),
 * pith (a white ring) and flesh (the photo). The site's one signature shape.
 */
export function Slice({
  img,
  color,
  sizes,
  cut = false,
  preload = false,
  eager = false,
  className = "",
  vt,
}: {
  img: ImageCredit;
  color: string;
  sizes: string;
  /** Play the one-time "cut open" reveal. Use once per page at most. */
  cut?: boolean;
  preload?: boolean;
  eager?: boolean;
  className?: string;
  /** Shared-element name: the same fruit's slice morphs between pages. Unique per page. */
  vt?: string;
}) {
  const slice = (
    <div className={`slice ${cut ? "slice-cut" : ""} ${className}`} style={{ "--fruit": color } as React.CSSProperties}>
      <div className="slice-pith">
        <div className="slice-flesh">
          <Photo img={img} sizes={sizes} preload={preload} eager={eager} blend={false} />
        </div>
      </div>
    </div>
  );
  if (!vt) return slice;
  return (
    <ViewTransition name={`slice-${vt}`} share="slice-morph" default="none">
      {slice}
    </ViewTransition>
  );
}

import { useEffect, useRef, useState, type UIEvent } from "react";

import { laneIndexOf } from "../model/lanes";
import { MAX_VISIBLE_ROWS, ROW } from "../model/timeline-layout";
import { OVERSCAN_ROWS } from "../model/timeline-style";
import type { DesignObject } from "../objects/registry";

/**
 * Which rows of a long list are rendered. A selected object's row is brought into view.
 */
export function useRowWindow(
  rows: readonly (readonly DesignObject[])[],
  selectedId: string | null,
  ready: boolean,
) {
  const verticalScroller = useRef<HTMLDivElement>(null);
  const [firstRow, setFirstRow] = useState(0);

  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    setFirstRow(Math.floor(event.currentTarget.scrollTop / ROW));
  };

  useEffect(() => {
    const element = verticalScroller.current;
    const index = laneIndexOf(rows, selectedId);
    if (!element || index < 0) return;
    const top = index * ROW;
    if (top < element.scrollTop) element.scrollTop = top;
    else if (top + ROW > element.scrollTop + element.clientHeight) {
      element.scrollTop = top + ROW - element.clientHeight;
    }
  }, [selectedId, rows, ready]);

  const from = Math.max(0, firstRow - OVERSCAN_ROWS);
  const shown = rows.slice(
    from,
    firstRow + MAX_VISIBLE_ROWS + 1 + OVERSCAN_ROWS,
  );
  return { verticalScroller, onScroll, from, shown };
}

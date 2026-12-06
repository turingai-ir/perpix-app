import { useEffect, useRef, useState, type UIEvent } from "react";
import type Konva from "konva";

import { MAX_VISIBLE_ROWS, ROW } from "../model/timeline-layout";
import { OVERSCAN_ROWS } from "../model/timeline-style";
import type { DesignObject } from "../objects/registry";

/**
 * Which rows of a long list are drawn. Scrolling moves their group on the canvas; React is told only when a
 * different row comes into view. A selected object's row is brought into view.
 */
export function useRowWindow(
  rows: readonly DesignObject[],
  selectedId: string | null,
  ready: boolean,
) {
  const verticalScroller = useRef<HTMLDivElement>(null);
  const rowsGroup = useRef<Konva.Group>(null);
  const [firstRow, setFirstRow] = useState(0);

  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const top = event.currentTarget.scrollTop;
    rowsGroup.current?.y(-top);
    rowsGroup.current?.getLayer()?.batchDraw();
    setFirstRow(Math.floor(top / ROW));
  };

  useEffect(() => {
    const element = verticalScroller.current;
    const index = rows.findIndex((object) => object.id === selectedId);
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
  return { verticalScroller, rowsGroup, onScroll, from, shown };
}

import { useEffect, useRef, useState } from "react";
import { Group, Layer, Path, Rect, Stage, Transformer } from "react-konva";
import type Konva from "konva";

import {
  MIN_ICON_SIZE,
  type DesignDocument,
  type IconItem,
} from "../model/document";
import {
  ICON_VIEWBOX,
  iconPath,
  type IconCatalog,
} from "../model/icon-catalog";

const SELECTION_COLOR = "#3b82f6";
/** Breathing room kept around the canvas inside its area, in screen pixels. */
const MARGIN = 16;

interface DesignCanvasProps {
  width: number;
  height: number;
  items: DesignDocument["items"];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onItemChange: (item: IconItem) => void;
  label: string;
  catalog: IconCatalog;
}

/** The size of an element, kept up to date as it is resized. */
function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}

/**
 * The canvas: a stage the size of the design, drawn smaller to fit the screen. Everything on it is in canvas
 * pixels, so what is saved does not depend on the screen it was made on.
 */
export function DesignCanvas({
  width,
  height,
  items,
  selectedId,
  onSelect,
  onItemChange,
  label,
  catalog,
}: DesignCanvasProps) {
  const [areaRef, area] = useElementSize<HTMLDivElement>();
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);

  const scale = Math.min(
    Math.max(area.width - MARGIN * 2, 0) / width,
    Math.max(area.height - MARGIN * 2, 0) / height,
  );

  useEffect(() => {
    const transformer = transformerRef.current;
    const stage = stageRef.current;
    if (!transformer || !stage) return;
    const node = selectedId
      ? stage.findOne((candidate: Konva.Node) => candidate.id() === selectedId)
      : undefined;
    transformer.nodes(node ? [node] : []);
    transformer.getLayer()?.batchDraw();
  }, [selectedId, items, scale]);

  const deselectOnBackground = (event: Konva.KonvaEventObject<Event>) => {
    if (event.target.name() === "background") onSelect(null);
  };

  return (
    <div
      ref={areaRef}
      className="flex size-full items-center justify-center"
      data-testid="design-canvas-area"
    >
      {scale > 0 ? (
        <figure
          aria-label={label}
          className="shadow-popover"
          style={{ width: width * scale, height: height * scale }}
        >
          <Stage
            ref={stageRef}
            width={width * scale}
            height={height * scale}
            scaleX={scale}
            scaleY={scale}
            onPointerDown={deselectOnBackground}
          >
            <Layer>
              <Rect
                name="background"
                width={width}
                height={height}
                fill="#ffffff"
              />
              {items.map((item) =>
                catalog.get(item.icon) ? (
                  <IconNode
                    key={item.id}
                    item={item}
                    catalog={catalog}
                    onSelect={onSelect}
                    onChange={onItemChange}
                  />
                ) : null,
              )}
              <Transformer
                ref={transformerRef}
                keepRatio
                rotateEnabled
                flipEnabled={false}
                enabledAnchors={[
                  "top-left",
                  "top-right",
                  "bottom-left",
                  "bottom-right",
                ]}
                anchorSize={14}
                anchorCornerRadius={7}
                borderStroke={SELECTION_COLOR}
                anchorStroke={SELECTION_COLOR}
                anchorStrokeWidth={2}
                borderStrokeWidth={1.5}
                boundBoxFunc={(previous, next) =>
                  next.width < MIN_ICON_SIZE * scale ? previous : next
                }
              />
            </Layer>
          </Stage>
        </figure>
      ) : null}
    </div>
  );
}

interface IconNodeProps {
  item: IconItem;
  catalog: IconCatalog;
  onSelect: (id: string) => void;
  onChange: (item: IconItem) => void;
}

/** One icon: a square hit area (an icon's own strokes are too thin to tap) and its vector outline. */
function IconNode({ item, catalog, onSelect, onChange }: IconNodeProps) {
  const factor = item.size / ICON_VIEWBOX;

  return (
    <Group
      id={item.id}
      x={item.x}
      y={item.y}
      offsetX={ICON_VIEWBOX / 2}
      offsetY={ICON_VIEWBOX / 2}
      scaleX={factor}
      scaleY={factor}
      rotation={item.rotation}
      draggable
      onPointerDown={() => onSelect(item.id)}
      onDragEnd={(event) =>
        onChange({ ...item, x: event.target.x(), y: event.target.y() })
      }
      onTransformEnd={(event) => {
        const node = event.target;
        onChange({
          ...item,
          x: node.x(),
          y: node.y(),
          rotation: node.rotation(),
          size: Math.max(MIN_ICON_SIZE, node.scaleX() * ICON_VIEWBOX),
        });
      }}
    >
      <Rect width={ICON_VIEWBOX} height={ICON_VIEWBOX} fill="transparent" />
      <Path data={iconPath(catalog, item.icon)} fill={item.color} />
    </Group>
  );
}

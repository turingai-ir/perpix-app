import type { ComponentType } from "react";
import type { IconProps } from "@phosphor-icons/react";
import { z } from "zod";

import { animationSchema } from "../model/animation/animation";
import { DEFAULT_CLIP, type Timing } from "../model/timeline";
import type { ToolCategoryId } from "../model/tool-categories";
import type { DesignObject } from "./design-object";

/** What every object on the canvas has, whatever it is: where it is, how big, how turned. */
export const baseObjectSchema = z.object({
  id: z.string(),
  /** The centre of the object, in canvas pixels. */
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  /** In degrees, clockwise. */
  rotation: z.number(),
  /** When it appears, in seconds from the start of the design. */
  start: z.number().min(0).default(0),
  /** How long it stays, in seconds. */
  duration: z.number().positive().default(DEFAULT_CLIP),
  /** 0 is clear, 1 is solid. */
  opacity: z.number().min(0).max(1).default(1),
  /** How the object comes in and goes out of the design. */
  animation: animationSchema.default({}),
});
export type BaseObject = z.infer<typeof baseObjectSchema>;

/** What a new object starts with for the fields above. */
export const BASE_DEFAULTS: Pick<BaseObject, "opacity" | "animation"> = {
  opacity: 1,
  animation: {},
};

/** A kind of object is told apart from the others by its `kind`. */
interface KindedObject extends BaseObject {
  kind: string;
}

/**
 * What an object is drawn on: a canvas on the page, or an `OffscreenCanvas` in a worker. Drawing code that takes
 * this runs in both, and so the editor, an export and a thumbnail all show the same picture.
 */
export type Painter =
  | CanvasRenderingContext2D
  | OffscreenCanvasRenderingContext2D;

/**
 * How one kind of object is drawn on a `Painter`, in a box of `object.width` by `object.height` at 0,0. It has no
 * React and no translations, so the editor, a worker export and a thumbnail can all call it.
 */
export interface ObjectPainter<T extends KindedObject> {
  kind: T["kind"];
  /** Fetches what drawing needs (a font, an icon set) before the first paint. */
  load?: () => Promise<unknown>;
  /** Its picture changes with time (a video), so it is never kept as a still picture between frames. */
  live?: boolean;
  /** `time` is where the design is, in seconds, for what changes with it (a caption); most kinds ignore it. */
  paint: (painter: Painter, object: T, time: number) => void;
}

/** The fields of an object that a property panel may change; its identity and kind never change. */
type ObjectPatch<T extends KindedObject> = T extends unknown
  ? Partial<Omit<T, "id" | "kind">>
  : never;

/** How a kind of object may be transformed on the canvas. */
export interface TransformRules {
  rotate: boolean;
  /** Resizing keeps the proportions; the handles are then only the corners. */
  keepRatio: boolean;
  /** The smallest side, in canvas pixels. */
  minSize: number;
}

export interface CanvasSize {
  width: number;
  height: number;
}

export interface AddPanelProps<T extends KindedObject> {
  /** The design the object is added to: what it brings along (a video) is kept with it. */
  designId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The canvas the object will be put on, so it can start at a fitting size. */
  canvas: CanvasSize;
  /** When the object should appear and for how long: from the playhead, for as long as there is room. */
  timing: Timing;
  onCreate: (object: T) => void;
}

export interface PropertiesProps<T extends KindedObject> {
  /** The design the object is in: what it brought along (a video's file) is kept with it. */
  designId: string;
  object: T;
  onChange: (patch: ObjectPatch<T>) => void;
  /** The canvas the object is on, for what it makes from itself (a video's captions). */
  canvas: CanvasSize;
  /** Everything on the canvas, for what depends on the others (a video's caption). */
  objects: readonly DesignObject[];
  /** Puts a new object on the canvas and selects it. */
  onAdd: (object: DesignObject) => void;
  /** Removes this object and puts `object` in its place, then selects it. */
  onSwap: (object: DesignObject) => void;
  /** Whether the object can be dragged on the canvas; a video is held still until this is turned on. */
  moving?: boolean;
  onToggleMove?: () => void;
  /** Opens inline canvas editing for the selected object when supported (e.g. text). */
  onEdit?: () => void;
}

/**
 * Everything the editor needs to know about one kind of object. The canvas, the toolbar and the document speak
 * only this contract, so a new kind (text, an image, a shape) is a new definition in the registry and changes
 * none of them.
 */
export interface ObjectDefinition<T extends KindedObject> {
  kind: T["kind"];
  /** Reads one stored object of this kind. */
  schema: z.ZodType<T>;
  transform: TransformRules;
  /** Its picture changes with time (a video): it is never cached as a bitmap on the canvas. */
  live?: boolean;
  /** The object with a new clip timing; a kind whose clip has limits (a video's length) keeps them here. */
  retime?: (object: T, timing: Timing) => T;
  /** Fetches what drawing the object needs (a font, an icon set) before the editor opens. */
  load?: () => Promise<unknown>;
  /** What the object is called on the timeline. */
  describe: (object: T) => string;
  /** What the object looks like, drawn with Konva in a box of `object.width` by `object.height` at 0,0. */
  Content: ComponentType<{ object: T }>;
  /** Its own controls, shown in the toolbar while it is selected. */
  Properties?: ComponentType<PropertiesProps<T>>;
  /** How a new one is made; a kind that is only made from another (captions, from a video) has none. */
  add?: {
    /** Where its tool is found in the dock. */
    category: ToolCategoryId;
    /** The message key of the button's label. */
    labelKey: string;
    Icon: ComponentType<IconProps>;
    Panel: ComponentType<AddPanelProps<T>>;
  };
}

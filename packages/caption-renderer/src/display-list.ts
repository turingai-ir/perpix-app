/**
 * What a caption looks like at one moment, as a list of drawing commands. It
 * says what to draw and where, and nothing about how: any platform that can
 * fill shapes and text can run it.
 */

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Stroke {
  color: string;
  width: number;
  cap?: "butt" | "round" | "square";
  join?: "round" | "bevel" | "miter";
  /** Dash and gap lengths, to draw a shape along its length. */
  dash?: number[];
  dashOffset?: number;
}

/** A colour, or a gradient along a line in the shape's own space. */
export type Paint =
  | string
  | {
      kind: "linear";
      from: { x: number; y: number };
      to: { x: number; y: number };
      stops: Array<[number, string]>;
    };

export interface Shadow {
  color: string;
  blur: number;
  offsetX: number;
  offsetY: number;
}

export interface TextLook {
  /** CSS font shorthand: style, weight, size and family. */
  font: string;
  /** The height of one line, in px. */
  lineHeight: number;
  /** The direction of the word itself; the page's must not leak into it. */
  direction: "ltr" | "rtl" | "inherit";
  fill: Paint;
  stroke?: { color: string; width: number; join: "round" | "bevel" | "miter" };
  shadow?: Shadow;
  /** Whether the outline casts the shadow too, or only the fill. */
  shadowOnStroke: boolean;
}

export type Command =
  /**
   * Opens a group whose parts share a transform. The offset is applied last, so
   * a shape can turn or grow around its own middle. Everything up to the
   * matching `pop` is clipped and, if `blur` is set, blurred as one picture.
   */
  | {
      op: "push";
      x?: number;
      y?: number;
      rotation?: number;
      skewX?: number;
      scaleX?: number;
      scaleY?: number;
      offsetX?: number;
      offsetY?: number;
      /** Multiplies the opacity of everything inside; a group at 0 or less draws nothing. */
      opacity?: number;
      clip?: Bounds;
      blur?: { radius: number; bounds: Bounds };
    }
  | { op: "pop" }
  /** A rectangle from the group's origin. */
  | {
      op: "rect";
      width: number;
      height: number;
      radius?: number;
      fill?: string;
      stroke?: Stroke;
    }
  | {
      op: "ellipse";
      radiusX: number;
      radiusY: number;
      fill?: string;
      stroke?: Stroke;
    }
  | { op: "polyline"; points: number[]; stroke: Stroke }
  | {
      op: "star";
      points: number;
      inner: number;
      outer: number;
      fill?: string;
      stroke?: Stroke;
    }
  /** Text whose first line starts at the group's origin, left-aligned. */
  | ({ op: "text"; text: string } & TextLook)
  /**
   * Lays the part of the picture named `source` that shows the subject back
   * over everything drawn so far, so text drawn before it appears behind the
   * subject. The picture and its mask belong to the host; the executor only
   * asks the host to draw them.
   */
  | { op: "cutout"; source: string };

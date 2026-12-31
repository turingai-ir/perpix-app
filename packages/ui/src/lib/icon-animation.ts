import type { MouseEventHandler, PointerEventHandler } from "react";

const TAP_ANIMATION_MS = 750;
const tapTimers = new WeakMap<HTMLElement, number>();
const frameTimers = new WeakMap<HTMLElement, number>();

type ReactIconProps = {
  onMouseEnter?: (event: unknown) => void;
  onMouseLeave?: (event: unknown) => void;
};

type IconAnimationHandlers<T extends HTMLElement> = {
  onMouseEnter?: MouseEventHandler<T>;
  onMouseLeave?: MouseEventHandler<T>;
  onPointerDown?: PointerEventHandler<T>;
  onPointerCancel?: PointerEventHandler<T>;
};

function getReactProps(element: HTMLElement): ReactIconProps | null {
  const key = Object.keys(element).find((name) =>
    name.startsWith("__reactProps$"),
  );
  if (!key) return null;
  return (element as unknown as Record<string, ReactIconProps>)[key] ?? null;
}

function dispatchToIcons(container: HTMLElement, active: boolean): void {
  const type = active ? "mouseover" : "mouseout";
  for (const svg of container.querySelectorAll("svg")) {
    const wrapper = svg.parentElement;
    if (!wrapper || wrapper === container || wrapper.tagName !== "DIV") {
      continue;
    }
    const reactProps = getReactProps(wrapper);
    const handler = active
      ? reactProps?.onMouseEnter
      : reactProps?.onMouseLeave;
    if (handler) {
      handler({ currentTarget: wrapper, target: wrapper });
    } else {
      wrapper.dispatchEvent(
        new MouseEvent(type, { bubbles: true, relatedTarget: container }),
      );
    }
  }
}

function clearTimers(container: HTMLElement): void {
  const tapTimer = tapTimers.get(container);
  if (tapTimer !== undefined) {
    window.clearTimeout(tapTimer);
    tapTimers.delete(container);
  }
  const frameTimer = frameTimers.get(container);
  if (frameTimer !== undefined) {
    window.cancelAnimationFrame(frameTimer);
    frameTimers.delete(container);
  }
}

/**
 * Forwards hover state from an interactive control (such as `Button` or
 * `ToolbarButton`) to any `@animateicons/react` wrapper (`div > svg`) inside it,
 * so icons animate even when `[&_svg]:pointer-events-none` is set or when the
 * pointer lands on the button's label or padding.
 */
export function triggerChildIcons(
  container: HTMLElement | null,
  active: boolean,
): void {
  if (!container) return;
  clearTimers(container);
  dispatchToIcons(container, active);
}

/**
 * Plays a full icon animation cycle on touch tap or click: resets to `normal`
 * first so icons whose end-pose matches their start-pose (like `CirclePlusIcon`
 * at 90°) always replay cleanly, then returns to `normal` after the animation.
 */
export function pulseChildIcons(container: HTMLElement | null): void {
  if (!container) return;
  clearTimers(container);
  dispatchToIcons(container, false);
  const frame = window.requestAnimationFrame(() => {
    frameTimers.delete(container);
    if (!container.isConnected) return;
    dispatchToIcons(container, true);
    const timer = window.setTimeout(() => {
      tapTimers.delete(container);
      if (container.isConnected) {
        dispatchToIcons(container, false);
      }
    }, TAP_ANIMATION_MS);
    tapTimers.set(container, timer);
  });
  frameTimers.set(container, frame);
}

/**
 * Composes hover and touch-tap icon animation with existing event handlers on an
 * interactive element, so consumer callbacks are preserved.
 */
export function withIconAnimation<T extends HTMLElement>(
  handlers: IconAnimationHandlers<T> = {},
  disabled = false,
): Required<IconAnimationHandlers<T>> {
  return {
    onMouseEnter: (event) => {
      if (!disabled) triggerChildIcons(event.currentTarget, true);
      handlers.onMouseEnter?.(event);
    },
    onMouseLeave: (event) => {
      triggerChildIcons(event.currentTarget, false);
      handlers.onMouseLeave?.(event);
    },
    onPointerDown: (event) => {
      if (!disabled && event.pointerType !== "mouse") {
        pulseChildIcons(event.currentTarget);
      }
      handlers.onPointerDown?.(event);
    },
    onPointerCancel: (event) => {
      if (event.pointerType !== "mouse") {
        triggerChildIcons(event.currentTarget, false);
      }
      handlers.onPointerCancel?.(event);
    },
  };
}

/**
 * Returns hover and touch-tap event handlers that animate any `@animateicons/react`
 * child icons inside an interactive element.
 */
export function iconAnimationProps<T extends HTMLElement>(disabled = false) {
  return withIconAnimation<T>({}, disabled);
}

import type { MouseEvent, PointerEvent } from "react";

const TAP_ANIMATION_MS = 750;
const tapTimers = new WeakMap<HTMLElement, number>();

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
  const pending = tapTimers.get(container);
  if (pending !== undefined) {
    window.clearTimeout(pending);
    tapTimers.delete(container);
  }
  const type = active ? "mouseover" : "mouseout";
  for (const svg of container.querySelectorAll("svg")) {
    const wrapper = svg.parentElement;
    if (wrapper && wrapper !== container && wrapper.tagName === "DIV") {
      wrapper.dispatchEvent(
        new MouseEvent(type, { bubbles: true, relatedTarget: container }),
      );
    }
  }
}

/**
 * Plays a full icon animation cycle on touch tap (`pointerType !== "mouse"`),
 * waiting for the animation to finish before returning the icon to its rest pose.
 */
export function pulseChildIcons(container: HTMLElement | null): void {
  if (!container) return;
  triggerChildIcons(container, true);
  const timer = window.setTimeout(() => {
    tapTimers.delete(container);
    if (container.isConnected) {
      triggerChildIcons(container, false);
    }
  }, TAP_ANIMATION_MS);
  tapTimers.set(container, timer);
}

/**
 * Returns hover and touch-tap event handlers that animate any `@animateicons/react`
 * child icons inside an interactive element.
 */
export function iconAnimationProps<T extends HTMLElement>(disabled = false) {
  return {
    onMouseEnter: (event: MouseEvent<T>) => {
      if (!disabled) triggerChildIcons(event.currentTarget, true);
    },
    onMouseLeave: (event: MouseEvent<T>) => {
      triggerChildIcons(event.currentTarget, false);
    },
    onPointerDown: (event: PointerEvent<T>) => {
      if (!disabled && event.pointerType !== "mouse") {
        pulseChildIcons(event.currentTarget);
      }
    },
    onPointerCancel: (event: PointerEvent<T>) => {
      if (event.pointerType !== "mouse") {
        triggerChildIcons(event.currentTarget, false);
      }
    },
  };
}

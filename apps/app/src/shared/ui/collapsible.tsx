"use client";

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { withIconAnimation } from "@perpix/ui/lib/icon-animation";

function Collapsible({ ...props }: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

function CollapsibleTrigger({
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  ...props
}: CollapsiblePrimitive.Trigger.Props) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      {...withIconAnimation(
        { onMouseEnter, onMouseLeave, onPointerDown, onPointerCancel },
        Boolean(props.disabled),
      )}
      {...props}
    />
  );
}

function CollapsibleContent({ ...props }: CollapsiblePrimitive.Panel.Props) {
  return (
    <CollapsiblePrimitive.Panel data-slot="collapsible-content" {...props} />
  );
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };

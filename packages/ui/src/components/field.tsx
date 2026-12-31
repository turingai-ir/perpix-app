import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "@perpix/ui/lib/utils";

/**
 * One form field: a label, its control, a hint and an error, already tied together for screen readers. Any Base UI
 * control inside it is labelled by itself; a control of your own goes through `FieldControl render`.
 */
function Field({ className, ...props }: FieldPrimitive.Root.Props) {
  return (
    <FieldPrimitive.Root
      data-slot="field"
      className={cn("flex w-full min-w-0 flex-col gap-group", className)}
      {...props}
    />
  );
}

function FieldLabel({ className, ...props }: FieldPrimitive.Label.Props) {
  return (
    <FieldPrimitive.Label
      data-slot="field-label"
      className={cn(
        "text-footnote font-medium text-foreground data-disabled:opacity-55 data-invalid:text-destructive",
        className,
      )}
      {...props}
    />
  );
}

function FieldControl(props: FieldPrimitive.Control.Props) {
  return <FieldPrimitive.Control data-slot="field-control" {...props} />;
}

function FieldDescription({
  className,
  ...props
}: FieldPrimitive.Description.Props) {
  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      className={cn("text-caption text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Shows whenever it has something to say; whether the value is wrong is the form's decision. */
function FieldError({
  className,
  children,
  match = true,
  ...props
}: FieldPrimitive.Error.Props) {
  if (!children) return null;
  return (
    <FieldPrimitive.Error
      data-slot="field-error"
      match={match}
      role="alert"
      className={cn("text-caption font-medium text-destructive", className)}
      {...props}
    >
      {children}
    </FieldPrimitive.Error>
  );
}

export { Field, FieldControl, FieldDescription, FieldError, FieldLabel };

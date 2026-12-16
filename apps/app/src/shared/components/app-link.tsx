import { Link, type LinkProps } from "react-router";

/** Internal link that always animates the page change (View Transitions; instant where unsupported). */
export function AppLink({
  ref,
  ...props
}: LinkProps & { ref?: React.Ref<HTMLAnchorElement> }) {
  return <Link ref={ref} viewTransition {...props} />;
}

import { forwardRef } from "react";
import { Link, type LinkProps } from "react-router";

/** Internal link that always animates the page change (View Transitions; instant where unsupported). */
export const AppLink = forwardRef<HTMLAnchorElement, LinkProps>(
  function AppLink(props, ref) {
    return <Link ref={ref} viewTransition {...props} />;
  },
);

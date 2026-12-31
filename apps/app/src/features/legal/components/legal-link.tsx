import type { FC, ReactNode } from "react";

import { isStoreBuild } from "@/shared/lib/app-store";
import { isNativeCapacitor } from "@/shared/lib/platform";

import { legalUrl, type LegalDocument } from "../model/documents";
import { LegalDialog } from "./legal-dialog";

interface LegalLinkProps {
  document: LegalDocument;
  className?: string;
  children: ReactNode;
}

/** Opens the document over the page in the Android app, and on the website in a browser. */
export const LegalLink: FC<LegalLinkProps> = ({
  document,
  className,
  children,
}) =>
  isNativeCapacitor() || isStoreBuild() ? (
    <LegalDialog
      document={document}
      trigger={<button type="button" className={className} />}
    >
      {children}
    </LegalDialog>
  ) : (
    <a
      className={className}
      href={legalUrl(document)}
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  );

import type { FC } from "react";

import { ToolPicker } from "../connect/tool-picker";
import { DevelopersFaq } from "../public/developers-faq";

/** Permanent Guide tab combining setup guides for every tool and developer FAQ. */
export const GuidePanel: FC = () => (
  <div className="flex flex-col gap-section">
    <ToolPicker />
    <DevelopersFaq />
  </div>
);

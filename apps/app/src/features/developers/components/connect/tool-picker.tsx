import type { FC } from "react";
import { generatePath, Link, useLocation } from "react-router";

import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useMemberPath } from "../../hooks/use-member-path";
import { TOOL_GROUPS, TOOLS } from "../../model/tools";
import { CustomKeyButton } from "../connections/custom-key-button";
import { ToolIcon } from "../tool-icon";

export const ToolPicker: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  // Keeps "?model=" from the models tab.
  const { search } = useLocation();
  const { isMember, memberPath } = useMemberPath();

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-col gap-1">
        <Typography variant="title-3" weight="semibold" render={<h3 />}>
          {t("pages.developers.connect.pickTitle")}
        </Typography>
        <Typography variant="subhead" tone="muted">
          {t("pages.developers.connect.pickHint")}
        </Typography>
      </div>
      {TOOL_GROUPS.map((group) => (
        <section
          key={group.id}
          aria-labelledby={`connect-group-${group.id}`}
          className="flex flex-col gap-group"
        >
          <Typography
            id={`connect-group-${group.id}`}
            variant="footnote"
            weight="medium"
            tone="muted"
            render={<h4 />}
          >
            {t(`pages.developers.connect.groups.${group.id}`)}
          </Typography>
          <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {group.tools.map((tool) => (
              <li key={tool}>
                <Link
                  to={memberPath(
                    generatePath(APP_ROUTES_KEY.developers.connect.tool.path, {
                      tool,
                    }) + search,
                  )}
                  className="flex h-full pressable items-center gap-2 rounded-card glass-flat p-3 focus-ring transition-colors hover-capable:hover:border-primary/40"
                >
                  <ToolIcon tool={tool} />
                  <span dir="ltr" className="text-footnote font-semibold">
                    {TOOLS[tool].label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {group.id === "code" && isMember && <CustomKeyButton />}
        </section>
      ))}
    </div>
  );
};

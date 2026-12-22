import type { FC } from "react";
import { generatePath, Link, useLocation } from "react-router";

import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { TOOL_GROUPS } from "../../model/connect-tools";
import { getToolOption } from "../../model/snippets";
import { ToolIcon } from "../tool-icon";

export const ToolPicker: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  // Keeps "?model=" from the models tab.
  const { search } = useLocation();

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
                  to={{
                    pathname: generatePath(
                      APP_ROUTES_KEY.developers.connect.path,
                      { tool },
                    ),
                    search,
                  }}
                  className="flex pressable h-full items-center gap-2 rounded-card glass-flat p-3 focus-ring transition-colors hover-capable:hover:border-primary/40"
                >
                  <ToolIcon tool={tool} />
                  <span dir="ltr" className="text-footnote font-semibold">
                    {getToolOption(tool).label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {group.id === "code" && (
            <Link
              to={APP_ROUTES_KEY.developers.keys.path}
              className="self-start rounded-control text-footnote text-primary focus-ring hover:underline"
            >
              {t("pages.developers.connect.otherScopes")}
            </Link>
          )}
        </section>
      ))}
    </div>
  );
};

import { useRef } from "react";
import { ImagePlusIcon, Trash2Icon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Slider } from "@perpix/ui/components/slider";
import { Typography } from "@perpix/ui/components/typography";
import { UploadTile } from "@perpix/ui/components/upload-tile";
import { useAppTranslate } from "@/shared/hooks";
import { LOGO_ACCEPT } from "../../model/logo-image";
import { LOGO_POSITIONS, type LogoPosition } from "../../storage/brand-kit";
import type { ReadyForm } from "./use-ready-form";

const POSITION_GRID: readonly LogoPosition[] = [
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
];

/** Logo uploader plus placement corner, scale and watermark opacity controls. */
export function BrandLogoEditor({ form }: { form: ReadyForm }) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const picker = useRef<HTMLInputElement>(null);
  const { draft, busy, logoProblem } = form;
  const position: LogoPosition = draft.logoPosition ?? "top-left";
  const scalePercent = Math.round((draft.logoScale ?? 1) * 100);
  const opacityPercent = Math.round((draft.logoOpacity ?? 1) * 100);

  return (
    <section
      aria-label={key("logo")}
      className="flex flex-col gap-group rounded-card glass-flat p-inset"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-subhead font-semibold">{key("logo")}</h3>
        <Typography variant="caption" tone="muted">
          {key("logoHint")}
        </Typography>
      </div>

      <div className="flex flex-wrap items-center gap-group">
        {draft.logo ? (
          <>
            <div className="flex size-20 shrink-0 items-center justify-center rounded-control border border-border bg-muted/60 p-2">
              <img
                src={draft.logo.src}
                alt={key("logoAlt")}
                className="max-h-full max-w-full object-contain"
                style={{ opacity: draft.logoOpacity ?? 1 }}
              />
            </div>
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                loading={busy}
                disabled={busy}
                onClick={() => picker.current?.click()}
              >
                <ImagePlusIcon aria-hidden />
                {key("changeLogo")}
              </Button>
              <Button
                variant="plain"
                size="sm"
                className="text-destructive"
                aria-label={key("removeLogo")}
                onClick={() => form.patch({ logo: undefined })}
              >
                <Trash2Icon aria-hidden />
                {key("removeLogo")}
              </Button>
            </div>
          </>
        ) : (
          <UploadTile
            size="wide"
            disabled={busy}
            label={key("pickLogo")}
            icon={<ImagePlusIcon aria-hidden />}
            onClick={() => picker.current?.click()}
          />
        )}
        <input
          ref={picker}
          type="file"
          accept={LOGO_ACCEPT}
          hidden
          data-testid="brand-logo-input"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            void form.pickLogo(file);
          }}
        />
      </div>

      {logoProblem ? (
        <p role="alert" className="text-footnote text-destructive">
          {key(`problems.${logoProblem}`)}
        </p>
      ) : null}

      {draft.logo ? (
        <div className="flex flex-col gap-group border-t border-border/60 pt-3">
          <div className="flex items-center justify-between gap-3">
            <Typography variant="footnote" weight="medium">
              {key("logoPosition")}
            </Typography>
            <fieldset dir="ltr" className="grid grid-cols-2 gap-1">
              <legend className="sr-only">{key("logoPosition")}</legend>
              {POSITION_GRID.map((corner) => {
                if (!LOGO_POSITIONS.includes(corner)) return null;
                const active = position === corner;
                return (
                  <Button
                    key={corner}
                    size="xs"
                    shape="rounded"
                    variant="subtle"
                    aria-pressed={active}
                    className="justify-center px-2"
                    onClick={() => form.patch({ logoPosition: corner })}
                  >
                    <span className="text-caption">
                      {key(`positions.${corner}`)}
                    </span>
                  </Button>
                );
              })}
            </fieldset>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <Typography variant="footnote" weight="medium">
                {key("logoScale")}
              </Typography>
              <Typography variant="caption" tone="muted" numeric>
                {scalePercent}%
              </Typography>
            </div>
            <Slider
              aria-label={key("logoScale")}
              min={60}
              max={160}
              step={5}
              value={scalePercent}
              onValueChange={(value) => {
                const next = Array.isArray(value)
                  ? (value[0] ?? scalePercent)
                  : value;
                form.patch({ logoScale: next / 100 });
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <Typography variant="footnote" weight="medium">
                {key("logoOpacity")}
              </Typography>
              <Typography variant="caption" tone="muted" numeric>
                {opacityPercent}%
              </Typography>
            </div>
            <Slider
              aria-label={key("logoOpacity")}
              min={30}
              max={100}
              step={5}
              value={opacityPercent}
              onValueChange={(value) => {
                const next = Array.isArray(value)
                  ? (value[0] ?? opacityPercent)
                  : value;
                form.patch({ logoOpacity: next / 100 });
              }}
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}

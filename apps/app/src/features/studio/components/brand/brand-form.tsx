import { useRef } from "react";
import { ImagePlusIcon, Trash2Icon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { LOGO_ACCEPT } from "../../model/logo-image";
import { CaptionFontPicker } from "../../objects/caption/caption-font-picker";
import { ColorInput } from "../color-input";
import type { BrandForm } from "./use-brand-form";

/** The font PerPix ships: picking it is picking none of the user's own. */
const BUILT_IN = "Dastkhat";

/** Logo, page name, colours and font. Each is optional; a logo or a page name is needed. */
export function BrandFields({ form }: { form: BrandForm }) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const picker = useRef<HTMLInputElement>(null);
  const { draft, busy, problem, missing } = form;

  return (
    <div className="flex flex-col gap-block">
      <Typography variant="subhead" tone="muted">
        {key("intro")}
      </Typography>
      <section aria-label={key("logo")} className="flex flex-col gap-group">
        <h3 className="text-subhead font-semibold">{key("logo")}</h3>
        <div className="flex flex-wrap items-center gap-group">
          {draft.logo ? (
            <img
              src={draft.logo.src}
              alt={key("logoAlt")}
              className="size-16 rounded-control bg-muted object-contain p-1"
            />
          ) : null}
          <Button
            variant="outline"
            shape="pill"
            loading={busy}
            disabled={busy}
            onClick={() => picker.current?.click()}
          >
            <ImagePlusIcon aria-hidden />
            {key(draft.logo ? "changeLogo" : "pickLogo")}
          </Button>
          {draft.logo ? (
            <Button
              variant="plain"
              shape="pill"
              size="icon"
              aria-label={key("removeLogo")}
              onClick={() => form.patch({ logo: undefined })}
            >
              <Trash2Icon aria-hidden />
            </Button>
          ) : null}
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
        {problem ? (
          <p role="alert" className="text-footnote text-destructive">
            {key(`problems.${problem}`)}
          </p>
        ) : null}
      </section>
      <Input
        label={key("handle")}
        dir="ltr"
        placeholder="@yourshop"
        maxLength={60}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="done"
        value={draft.handle ?? ""}
        errorText={missing ? key("needOne") : undefined}
        error={missing}
        onChange={(event) => form.patch({ handle: event.target.value })}
      />
      <fieldset className="flex flex-col gap-group">
        <legend className="text-subhead font-semibold">{key("colors")}</legend>
        {(["primary", "accent"] as const).map((name) => (
          <label
            key={name}
            className="flex min-h-touch items-center justify-between gap-3"
          >
            <Typography variant="subhead">{key(name)}</Typography>
            <ColorInput
              value={draft.colors[name]}
              onChange={(event) => form.setColor(name, event.target.value)}
            />
          </label>
        ))}
      </fieldset>
      <CaptionFontPicker
        family={draft.fontFamily ?? BUILT_IN}
        onSelect={(family) =>
          form.patch({
            fontFamily: family === BUILT_IN ? undefined : family,
          })
        }
      />
      <Typography variant="footnote" tone="muted">
        {key("note")}
      </Typography>
    </div>
  );
}

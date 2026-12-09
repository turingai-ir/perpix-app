import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "vite-plus/test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const componentsDir = path.resolve(__dirname, "../src/components");
const stylesDir = path.resolve(__dirname, "../src/styles");

const REQUIRED_COMPONENTS = [
  "accordion.tsx",
  "alert-dialog.tsx",
  "alert.tsx",
  "avatar.tsx",
  "backdrop.tsx",
  "badge.tsx",
  "bottom-navigation.tsx",
  "breadcrumb.tsx",
  "button-group.tsx",
  "button.tsx",
  "card.tsx",
  "chart.tsx",
  "checkbox.tsx",
  "chip.tsx",
  "context-menu.tsx",
  "dialog.tsx",
  "direction-provider.tsx",
  "divider.tsx",
  "dropdown-menu.tsx",
  "input.tsx",
  "link.tsx",
  "menubar.tsx",
  "number-field.tsx",
  "popover.tsx",
  "progress.tsx",
  "radio-group.tsx",
  "scroll-area.tsx",
  "select.tsx",
  "sheet.tsx",
  "skeleton.tsx",
  "slider.tsx",
  "switch.tsx",
  "table.tsx",
  "tabs.tsx",
  "textarea.tsx",
  "toast.tsx",
  "toggle-group.tsx",
  "toggle.tsx",
  "toolbar.tsx",
  "tooltip.tsx",
  "typography.tsx",
];

describe("PerPix Component Audit - 6 Pillars", () => {
  // Pillar 1: Theme & Liquid Glass Tokens
  describe("Pillar 1: Dual-Theme Liquid Glass Fidelity", () => {
    const tokensCss = fs.readFileSync(
      path.join(stylesDir, "tokens.css"),
      "utf8",
    );
    const themeCss = fs.readFileSync(path.join(stylesDir, "theme.css"), "utf8");

    test("tokens.css defines soft glass highlights in dark mode", () => {
      assert.ok(
        tokensCss.includes(".dark"),
        "tokens.css must declare .dark section",
      );
      // Dark mode glass edge must be softened (<= 14%) to eliminate harsh wireframe border
      assert.ok(
        tokensCss.includes("--glass-edge-light: oklch(1 0 0 / 10%)") ||
          tokensCss.includes("--glass-edge-light: oklch(1 0 0 / 12%)") ||
          tokensCss.includes("--glass-edge-light: oklch(1 0 0 / 14%)"),
        "Dark mode --glass-edge-light must be softened to prevent wireframe borders",
      );
    });

    test("theme.css supports iOS 14-17 / Safari with -webkit-backdrop-filter", () => {
      assert.ok(
        themeCss.includes("-webkit-backdrop-filter"),
        "theme.css must declare -webkit-backdrop-filter alongside backdrop-filter",
      );
      assert.ok(
        themeCss.includes("(-webkit-backdrop-filter: blur(1px))"),
        "theme.css @supports must check for -webkit-backdrop-filter for iOS Safari compatibility",
      );
    });

    test("theme.css has fallbacks for reduced transparency and contrast", () => {
      assert.ok(
        themeCss.includes("prefers-reduced-transparency"),
        "theme.css must support prefers-reduced-transparency",
      );
      assert.ok(
        themeCss.includes("prefers-contrast: more"),
        "theme.css must support prefers-contrast: more",
      );
    });

    test("button, badge and toast do not use dark-ink foreground tokens on translucent glass", () => {
      for (const file of ["button.tsx", "badge.tsx", "toast.tsx"]) {
        const content = fs.readFileSync(path.join(componentsDir, file), "utf8");
        assert.ok(
          !content.includes("text-success-foreground") &&
            !content.includes("text-destructive-foreground"),
          `${file} must not use text-*-foreground on glass-tinted surfaces (causes black text in dark mode)`,
        );
      }
    });
  });

  // Pillar 2: Multi-Device & Mobile-First
  describe("Pillar 2: Multi-Device & Mobile-First Baseline", () => {
    test("all interactive controls define pointer-coarse hit target sizing (>= 44px)", () => {
      const coarseChecks = [
        {
          file: "button.tsx",
          pattern: /pointer-coarse:(h-touch|min-h-touch|size-touch)/,
        },
        { file: "input.tsx", pattern: /pointer-coarse:(h-touch|min-h-touch)/ },
        { file: "textarea.tsx", pattern: /pointer-coarse:before:min-h-touch/ },
        { file: "select.tsx", pattern: /pointer-coarse:(h-touch|min-h-touch)/ },
        { file: "checkbox.tsx", pattern: /pointer-coarse:size-6/ },
        { file: "switch.tsx", pattern: /pointer-coarse:(h-7|size-6)/ },
        { file: "slider.tsx", pattern: /pointer-coarse:(size-7|h-2\.5)/ },
        {
          file: "tabs.tsx",
          pattern: /pointer-coarse:(h-touch-lg|min-h-touch)/,
        },
        { file: "table.tsx", pattern: /pointer-coarse:min-h-touch/ },
        { file: "chart.tsx", pattern: /pointer-coarse:min-h-touch/ },
        { file: "sheet.tsx", pattern: /pointer-coarse:min-h-touch/ },
        { file: "dropdown-menu.tsx", pattern: /pointer-coarse:min-h-touch/ },
        { file: "menubar.tsx", pattern: /pointer-coarse:min-h-touch/ },
        {
          file: "link.tsx",
          pattern: /pointer-coarse:(before:min-h-touch|min-h-touch)/,
        },
        {
          file: "breadcrumb.tsx",
          pattern: /pointer-coarse:(before:min-h-touch|min-h-touch)/,
        },
        {
          file: "typography.tsx",
          pattern: /pointer-coarse:before:min-h-touch/,
        },
        {
          file: "bottom-navigation.tsx",
          pattern: /pointer-coarse:min-h-touch/,
        },
        { file: "card.tsx", pattern: /pointer-coarse:min-h-touch/ },
        { file: "alert.tsx", pattern: /pointer-coarse:before:min-h-touch/ },
        {
          file: "chip.tsx",
          pattern: /pointer-coarse:(before:min-h-touch|min-h-touch)/,
        },
        {
          file: "toast.tsx",
          pattern: /pointer-coarse:(before:min-h-touch|min-h-touch)/,
        },
        { file: "toggle.tsx", pattern: /pointer-coarse:min-h-touch/ },
        { file: "accordion.tsx", pattern: /pointer-coarse:min-h-touch-lg/ },
        { file: "number-field.tsx", pattern: /pointer-coarse:min-w-touch/ },
        { file: "toolbar.tsx", pattern: /pointer-coarse:min-h-touch/ },
        { file: "context-menu.tsx", pattern: /pointer-coarse:min-h-touch/ },
        {
          file: "radio-group.tsx",
          pattern: /pointer-coarse:before:min-h-touch/,
        },
      ];

      for (const { file, pattern } of coarseChecks) {
        const content = fs.readFileSync(path.join(componentsDir, file), "utf8");
        assert.ok(
          pattern.test(content),
          `${file} must specify pointer-coarse sizing for mobile touch targets >= 44px`,
        );
      }
    });

    test("sheet and dialog overlays declare overscroll-contain", () => {
      for (const file of [
        "dialog.tsx",
        "sheet.tsx",
        "select.tsx",
        "popover.tsx",
        "dropdown-menu.tsx",
      ]) {
        const content = fs.readFileSync(path.join(componentsDir, file), "utf8");
        assert.ok(
          content.includes("overscroll-contain"),
          `${file} must declare overscroll-contain to prevent modal scroll-chaining`,
        );
      }
    });
  });

  // Pillar 3: Native Feel & Tactility
  describe("Pillar 3: Native Mobile Feel & Tactility", () => {
    test("tactile controls invoke haptic feedback", () => {
      for (const file of [
        "button.tsx",
        "switch.tsx",
        "slider.tsx",
        "checkbox.tsx",
        "tabs.tsx",
        "dropdown-menu.tsx",
      ]) {
        const content = fs.readFileSync(path.join(componentsDir, file), "utf8");
        assert.ok(
          content.includes("triggerHaptic"),
          `${file} must integrate triggerHaptic for native tactile feedback`,
        );
      }
    });

    test("scrollable tabs disable CSS snap during active mouse dragging (snap-none)", () => {
      const tabsContent = fs.readFileSync(
        path.join(componentsDir, "tabs.tsx"),
        "utf8",
      );
      assert.ok(
        tabsContent.includes("snap-none"),
        "tabs.tsx must set snap-none during active dragging to eliminate stutter",
      );
    });

    test("scrollable tabs include frosted edge fade masks and nav arrows", () => {
      const tabsContent = fs.readFileSync(
        path.join(componentsDir, "tabs.tsx"),
        "utf8",
      );
      assert.ok(
        tabsContent.includes("getMaskImage") &&
          tabsContent.includes("showArrows"),
        "tabs.tsx must provide edge dissolution mask and floating navigation arrows",
      );
      assert.ok(
        tabsContent.includes("tabsListVariants") &&
          tabsContent.includes("data-variant") &&
          tabsContent.includes("previousLabel") &&
          tabsContent.includes("nextLabel"),
        "tabs.tsx must expose tabsListVariants, data-variant, and localized arrow labels",
      );
      assert.ok(
        !tabsContent.includes("transition-all") &&
          !tabsContent.includes('weight="bold"'),
        "tabs.tsx must not use transition-all or weight='bold' on Phosphor icons",
      );
      assert.ok(
        tabsContent.includes("onFocus") &&
          tabsContent.includes("prefers-reduced-motion: reduce"),
        "tabs.tsx must scroll focused tabs into view and respect prefers-reduced-motion",
      );
    });

    test("Switch exposes cva variants, forced-colors, and avoids transition-all or hardcoded white", () => {
      const switchContent = fs.readFileSync(
        path.join(componentsDir, "switch.tsx"),
        "utf8",
      );
      assert.ok(
        switchContent.includes("switchVariants") &&
          switchContent.includes("data-variant") &&
          switchContent.includes('data-slot="switch"'),
        "switch.tsx must export switchVariants and expose data-variant and data-slot",
      );
      assert.ok(
        !switchContent.includes("transition-all") &&
          !switchContent.includes("bg-white") &&
          !switchContent.includes("shadow-["),
        "switch.tsx must not use transition-all, bg-white, or arbitrary shadow values",
      );
      assert.ok(
        switchContent.includes("forced-colors:") &&
          switchContent.includes("pointer-coarse:before:min-h-touch"),
        "switch.tsx must support forced-colors and 44px coarse pointer hit target",
      );
    });

    test("Slider exposes cva variants, ink-alpha tracks, disabled/forced-colors states, and multi-thumb support", () => {
      const sliderContent = fs.readFileSync(
        path.join(componentsDir, "slider.tsx"),
        "utf8",
      );
      assert.ok(
        sliderContent.includes("sliderTrackVariants") &&
          sliderContent.includes("data-variant") &&
          sliderContent.includes('data-slot="slider"'),
        "slider.tsx must export sliderTrackVariants and expose data-variant and data-slot",
      );
      assert.ok(
        !sliderContent.includes("bg-white") &&
          !sliderContent.includes("border-white") &&
          !sliderContent.includes("min-h-[44px]"),
        "slider.tsx must avoid hardcoded white and pixel arbitrary 44px values",
      );
      assert.ok(
        sliderContent.includes("data-disabled:") &&
          sliderContent.includes("forced-colors:") &&
          sliderContent.includes("thumbValues.map"),
        "slider.tsx must style disabled and forced-colors states and support range thumbs",
      );
    });
  });

  // Pillar 4: Universal RTL & Bidirectional Compatibility
  describe("Pillar 4: Universal RTL & Bidirectional Compatibility", () => {
    test("no forbidden physical spacing classes (pl-, pr-, ml-, mr-) in component files", () => {
      const forbiddenPhysical = /\b(pl-\d|pr-\d|ml-\d|mr-\d)\b/;

      for (const file of REQUIRED_COMPONENTS) {
        const content = fs.readFileSync(path.join(componentsDir, file), "utf8");
        const match = forbiddenPhysical.exec(content);
        assert.strictEqual(
          match,
          null,
          `Found forbidden physical property ${match?.[0]} in ${file}. Use ps-, pe-, ms-, me- instead.`,
        );
      }
    });

    test("useDragScroll implements cross-browser RTL scroll normalization", () => {
      const hookContent = fs.readFileSync(
        path.resolve(__dirname, "../src/hooks/use-drag-scroll.ts"),
        "utf8",
      );
      assert.ok(
        hookContent.includes("getRtlScrollType"),
        "useDragScroll must normalize RTL scroll types across Chromium, WebKit, and Gecko",
      );
      assert.ok(
        hookContent.includes("distFromStart") &&
          hookContent.includes("distFromEnd"),
        "useDragScroll must compute normalized start and end distances in RTL",
      );
    });

    test("tabs arrow icons rotate 180 degrees in RTL", () => {
      const tabsContent = fs.readFileSync(
        path.join(componentsDir, "tabs.tsx"),
        "utf8",
      );
      assert.ok(
        tabsContent.includes("rtl:rotate-180"),
        "Tabs arrow buttons must include rtl:rotate-180 to point toward their logical destination",
      );
    });
  });

  // Pillar 5: Accessibility & WCAG 2.2 Standards
  describe("Pillar 5: Accessibility & WCAG 2.2 Standards", () => {
    test("interactive inputs and triggers declare focus-ring", () => {
      for (const file of [
        "button.tsx",
        "input.tsx",
        "textarea.tsx",
        "table.tsx",
        "chart.tsx",
        "select.tsx",
        "checkbox.tsx",
        "switch.tsx",
        "slider.tsx",
        "tabs.tsx",
        "toast.tsx",
        "popover.tsx",
        "dropdown-menu.tsx",
        "menubar.tsx",
        "link.tsx",
        "breadcrumb.tsx",
        "typography.tsx",
        "bottom-navigation.tsx",
        "card.tsx",
        "alert.tsx",
        "chip.tsx",
        "dialog.tsx",
        "toggle.tsx",
        "accordion.tsx",
        "number-field.tsx",
        "toolbar.tsx",
        "context-menu.tsx",
        "scroll-area.tsx",
        "radio-group.tsx",
        "alert-dialog.tsx",
      ]) {
        const content = fs.readFileSync(path.join(componentsDir, file), "utf8");
        assert.ok(
          content.includes("focus-ring"),
          `${file} must provide visible focus indicators with focus-ring`,
        );
      }
    });

    test("icons are marked aria-hidden", () => {
      for (const file of [
        "input.tsx",
        "textarea.tsx",
        "table.tsx",
        "chart.tsx",
        "select.tsx",
        "dialog.tsx",
        "sheet.tsx",
        "toast.tsx",
        "dropdown-menu.tsx",
        "menubar.tsx",
        "link.tsx",
        "breadcrumb.tsx",
        "typography.tsx",
        "alert.tsx",
        "chip.tsx",
        "accordion.tsx",
        "number-field.tsx",
        "context-menu.tsx",
      ]) {
        const content = fs.readFileSync(path.join(componentsDir, file), "utf8");
        assert.ok(
          content.includes("aria-hidden"),
          `${file} must mark decorative icons as aria-hidden`,
        );
      }
    });
  });

  // Pillar 6: State Completeness & Edge Cases
  describe("Pillar 6: State Completeness & Edge Cases", () => {
    test("Dialog and Sheet provide dedicated scrollable Body components", () => {
      const dialogContent = fs.readFileSync(
        path.join(componentsDir, "dialog.tsx"),
        "utf8",
      );
      const sheetContent = fs.readFileSync(
        path.join(componentsDir, "sheet.tsx"),
        "utf8",
      );

      assert.ok(
        dialogContent.includes("DialogBody"),
        "dialog.tsx must export DialogBody for long content with pinned header/footer",
      );
      assert.ok(
        dialogContent.includes("dialogVariants") &&
          dialogContent.includes("data-variant") &&
          dialogContent.includes("data-size"),
        "dialog.tsx must export dialogVariants and expose data-variant and data-size",
      );
      assert.ok(
        sheetContent.includes("SheetBody"),
        "sheet.tsx must export SheetBody for long bottom-sheet content",
      );
      assert.ok(
        sheetContent.includes("sheetVariants") &&
          sheetContent.includes("data-variant") &&
          sheetContent.includes("forced-colors:bg-[ButtonText]"),
        "sheet.tsx must export sheetVariants, data-variant, and forced-colors grabber handle",
      );
      assert.ok(
        sheetContent.includes("safe-area-inset-bottom") &&
          sheetContent.includes("safe-area-inset-top"),
        "sheet.tsx must apply safe-area insets across edge sides",
      );
    });

    test("Select exposes cva variants, auto aria-invalid, forced-colors, and avoids transition-all or weight='bold'", () => {
      const selectContent = fs.readFileSync(
        path.join(componentsDir, "select.tsx"),
        "utf8",
      );
      assert.ok(
        selectContent.includes("selectTriggerVariants") &&
          selectContent.includes("data-variant") &&
          selectContent.includes("aria-invalid"),
        "select.tsx must export selectTriggerVariants, data-variant, and set aria-invalid on error",
      );
      assert.ok(
        !selectContent.includes("transition-all") &&
          !selectContent.includes("focus-ring-destructive") &&
          !selectContent.includes('weight="bold"'),
        "select.tsx must not use transition-all, non-existent focus-ring-destructive, or weight='bold'",
      );
      assert.ok(
        selectContent.includes("min-w-(--anchor-width)") &&
          selectContent.includes("forced-colors:"),
        "select.tsx must match trigger anchor width and support forced-colors",
      );
    });

    test("Input supports startIcon, endIcon, clearable, and error states", () => {
      const inputContent = fs.readFileSync(
        path.join(componentsDir, "input.tsx"),
        "utf8",
      );
      assert.ok(
        inputContent.includes("startIcon"),
        "input.tsx must support startIcon",
      );
      assert.ok(
        inputContent.includes("endIcon"),
        "input.tsx must support endIcon",
      );
      assert.ok(
        inputContent.includes("clearable"),
        "input.tsx must support clearable",
      );
      assert.ok(
        inputContent.includes("error"),
        "input.tsx must support error state",
      );
    });

    test("Toast supports stacked deck collapse behavior", () => {
      const toastContent = fs.readFileSync(
        path.join(componentsDir, "toast.tsx"),
        "utf8",
      );
      assert.ok(
        toastContent.includes("stacked") &&
          toastContent.includes("--toast-index"),
        "toast.tsx must support stacked deck mode to prevent vertical screen overflow",
      );
      assert.ok(
        toastContent.includes("ToastProgress") &&
          toastContent.includes("toast-countdown"),
        "toast.tsx must export ToastProgress for auto-remove visual countdown",
      );
      assert.ok(
        toastContent.includes("Toaster") &&
          toastContent.includes("globalToastManager"),
        "toast.tsx must export Toaster and globalToastManager for imperative toast calls",
      );
      assert.ok(
        toastContent.includes("closeLabel") &&
          toastContent.includes("aria-label"),
        "toast.tsx must expose closeLabel and aria-label on ToastClose",
      );
      assert.ok(
        toastContent.includes("safe-area-inset-bottom"),
        "toast.tsx viewport must respect safe-area-inset-bottom",
      );
      assert.ok(
        !toastContent.includes("transition-all"),
        "toast.tsx must not use transition-all",
      );
      assert.ok(
        toastContent.includes("ltr:origin-left") &&
          toastContent.includes("rtl:origin-right") &&
          toastContent.includes(
            "group-focus-within/toast-viewport:[animation-play-state:paused]",
          ),
        "ToastProgress must use bidirectional transform-origin and pause on focus-within",
      );
    });

    test("Tooltip exposes cva variants, dark/forced-colors borders, and hides on coarse pointers", () => {
      const tooltipContent = fs.readFileSync(
        path.join(componentsDir, "tooltip.tsx"),
        "utf8",
      );
      assert.ok(
        tooltipContent.includes("tooltipVariants") &&
          tooltipContent.includes("data-variant") &&
          tooltipContent.includes('data-slot="tooltip-content"'),
        "tooltip.tsx must export tooltipVariants and expose data-variant and data-slot",
      );
      assert.ok(
        tooltipContent.includes("dark:border-glass-edge-light") &&
          tooltipContent.includes("forced-colors:border-[CanvasText]"),
        "tooltip.tsx must define visible edges in dark mode and forced-colors mode",
      );
      assert.ok(
        tooltipContent.includes("pointer-coarse:hidden"),
        "tooltip.tsx must hide hover tooltips on coarse touch devices",
      );
    });

    test("Input supports startIcon, endIcon, clearable, passwordToggle, and helperText", () => {
      const inputContent = fs.readFileSync(
        path.join(componentsDir, "input.tsx"),
        "utf8",
      );
      assert.ok(
        inputContent.includes("startIcon"),
        "input.tsx must support startIcon",
      );
      assert.ok(
        inputContent.includes("endIcon"),
        "input.tsx must support endIcon",
      );
      assert.ok(
        inputContent.includes("clearable"),
        "input.tsx must support clearable",
      );
      assert.ok(
        inputContent.includes("showPasswordToggle"),
        "input.tsx must support showPasswordToggle",
      );
      assert.ok(
        inputContent.includes("helperText"),
        "input.tsx must support helperText",
      );
      assert.ok(
        inputContent.includes("inputVariants") &&
          inputContent.includes("aria-describedby") &&
          inputContent.includes("clearLabel"),
        "input.tsx must export inputVariants, link helper/error via aria-describedby, and expose clearLabel",
      );
      assert.ok(
        !inputContent.includes("transition-all") &&
          !inputContent.includes("backdrop-blur-") &&
          !inputContent.includes("tabIndex={-1}") &&
          !inputContent.includes("min-h-[44px]"),
        "input.tsx must avoid transition-all, manual blur, tabIndex={-1}, and arbitrary 44px values",
      );
    });

    test("Button supports loadingText", () => {
      const buttonContent = fs.readFileSync(
        path.join(componentsDir, "button.tsx"),
        "utf8",
      );
      assert.ok(
        buttonContent.includes("loadingText"),
        "button.tsx must support loadingText for status during busy operations",
      );
      assert.ok(
        buttonContent.includes("buttonVariants") &&
          buttonContent.includes("data-variant") &&
          buttonContent.includes("aria-busy") &&
          buttonContent.includes("focusableWhenDisabled"),
        "button.tsx must export buttonVariants, data-variant, aria-busy, and focusableWhenDisabled during loading",
      );
      assert.ok(
        buttonContent.includes("motion-reduce:transition-none") &&
          buttonContent.includes("forced-colors:"),
        "button.tsx must respect prefers-reduced-motion and forced-colors",
      );
    });

    test("Checkbox supports tri-state indeterminate mode", () => {
      const checkboxContent = fs.readFileSync(
        path.join(componentsDir, "checkbox.tsx"),
        "utf8",
      );
      assert.ok(
        checkboxContent.includes("MinusIcon") &&
          checkboxContent.includes("data-indeterminate"),
        "checkbox.tsx must support indeterminate tri-state with MinusIcon",
      );
      assert.ok(
        checkboxContent.includes("checkboxVariants") &&
          checkboxContent.includes("data-variant") &&
          checkboxContent.includes("aria-invalid") &&
          checkboxContent.includes("forced-colors:"),
        "checkbox.tsx must export checkboxVariants, data-variant, auto aria-invalid, and forced-colors",
      );
      assert.ok(
        !checkboxContent.includes("transition-all") &&
          !checkboxContent.includes("backdrop-blur-") &&
          !checkboxContent.includes("focus-ring-destructive") &&
          !checkboxContent.includes('weight="bold"') &&
          !checkboxContent.includes("min-h-[44px]") &&
          !checkboxContent.includes("shadow-["),
        "checkbox.tsx must avoid transition-all, manual blur, focus-ring-destructive, weight='bold', and arbitrary 44px/shadow values",
      );
    });

    test("Badge supports status dots, live ping, BadgeAnchor, and localized count overflow", () => {
      const badgeContent = fs.readFileSync(
        path.join(componentsDir, "badge.tsx"),
        "utf8",
      );
      assert.ok(
        badgeContent.includes("badgeVariants") &&
          badgeContent.includes("BadgeAnchor") &&
          badgeContent.includes('data-slot="badge"') &&
          badgeContent.includes('data-slot="badge-anchor"') &&
          badgeContent.includes("dotVariant") &&
          badgeContent.includes("animate-ping") &&
          badgeContent.includes("showZero") &&
          badgeContent.includes("formatBadgeCount") &&
          badgeContent.includes("overflowCount") &&
          badgeContent.includes("motion-reduce:animate-none"),
        "badge.tsx must support badgeVariants, BadgeAnchor, status dots, ping, showZero, localized count overflow, and reduced motion",
      );
      assert.ok(
        !badgeContent.includes("transition-all") &&
          !badgeContent.includes("backdrop-blur-") &&
          !/text-\[\d+px\]/.test(badgeContent),
        "badge.tsx must avoid transition-all, manual blur, and arbitrary pixel values",
      );
    });

    test("Avatar supports size variants, status badges, AvatarGroup, and autoInitials", () => {
      const avatarContent = fs.readFileSync(
        path.join(componentsDir, "avatar.tsx"),
        "utf8",
      );
      assert.ok(
        avatarContent.includes("status"),
        "avatar.tsx must support status indicator",
      );
      assert.ok(
        avatarContent.includes("AvatarGroup"),
        "avatar.tsx must export AvatarGroup",
      );
      assert.ok(
        avatarContent.includes("getInitials"),
        "avatar.tsx must export getInitials for name prop",
      );
      assert.ok(
        avatarContent.includes("avatarVariants") &&
          avatarContent.includes("data-variant") &&
          avatarContent.includes("data-size") &&
          avatarContent.includes(
            'role={role ?? (resolvedLabel ? "img" : undefined)}',
          ),
        "avatar.tsx must expose avatarVariants, data-variant, data-size, and img role when labeled",
      );
      assert.ok(
        !avatarContent.includes("text-[10px]") &&
          !avatarContent.includes("border-[1px]") &&
          !avatarContent.includes("border-[3px]"),
        "avatar.tsx must not use arbitrary pixel font sizes or border widths",
      );
    });

    test("Progress supports determinate and indeterminate states, variants, and localized value", () => {
      const progressContent = fs.readFileSync(
        path.join(componentsDir, "progress.tsx"),
        "utf8",
      );
      assert.ok(
        progressContent.includes("ProgressTrack"),
        "progress.tsx must export ProgressTrack",
      );
      assert.ok(
        progressContent.includes("ProgressIndicator"),
        "progress.tsx must export ProgressIndicator",
      );
      assert.ok(
        progressContent.includes("ProgressValue"),
        "progress.tsx must export ProgressValue",
      );
      assert.ok(
        progressContent.includes("ProgressLabel"),
        "progress.tsx must export ProgressLabel",
      );
      assert.ok(
        progressContent.includes("progressVariants"),
        "progress.tsx must declare progressVariants",
      );
      assert.ok(
        progressContent.includes("indeterminate"),
        "progress.tsx must support indeterminate state",
      );
      assert.ok(
        progressContent.includes('data-slot="progress"'),
        "progress.tsx must declare data-slot='progress'",
      );
      assert.ok(
        progressContent.includes("data-indeterminate:") &&
          !progressContent.includes("data-[status=indeterminate]"),
        "progress.tsx must target Base UI's data-indeterminate attribute",
      );
      assert.ok(
        !progressContent.includes("transition-all") &&
          !progressContent.includes("backdrop-blur-") &&
          !progressContent.includes("rgba(") &&
          !progressContent.includes("neutral-"),
        "progress.tsx must avoid transition-all, manual blur, rgba shadows, and hardcoded neutral colors",
      );
      assert.ok(
        progressContent.includes("forced-colors:") &&
          progressContent.includes("indeterminateLabel"),
        "progress.tsx must support forced-colors and localized indeterminateLabel",
      );
    });

    test("Popover exposes cva variants, closeLabel, and available-height sizing", () => {
      const popoverContent = fs.readFileSync(
        path.join(componentsDir, "popover.tsx"),
        "utf8",
      );
      assert.ok(
        popoverContent.includes("popoverVariants") &&
          popoverContent.includes("data-variant") &&
          popoverContent.includes("closeLabel"),
        "popover.tsx must export popoverVariants, data-variant, and optional closeLabel",
      );
      assert.ok(
        popoverContent.includes("--available-height") &&
          popoverContent.includes("aria-hidden"),
        "popover.tsx must bound height to --available-height and mark close icon aria-hidden",
      );
    });

    test("DropdownMenu exposes cva variants, forced-colors, and LTR shortcuts", () => {
      const menuContent = fs.readFileSync(
        path.join(componentsDir, "dropdown-menu.tsx"),
        "utf8",
      );
      assert.ok(
        menuContent.includes("dropdownMenuVariants") &&
          menuContent.includes("dropdownMenuItemVariants") &&
          menuContent.includes("data-variant"),
        "dropdown-menu.tsx must export dropdownMenuVariants, dropdownMenuItemVariants, and data-variant",
      );
      assert.ok(
        menuContent.includes("forced-colors:") &&
          menuContent.includes("--available-height") &&
          menuContent.includes('dir = "ltr"'),
        "dropdown-menu.tsx must support forced-colors, --available-height, and LTR shortcuts",
      );
    });

    test("Skeleton supports shapes, shimmer animation, and compound text/card presets", () => {
      const skeletonContent = fs.readFileSync(
        path.join(componentsDir, "skeleton.tsx"),
        "utf8",
      );
      assert.ok(
        skeletonContent.includes("skeletonVariants"),
        "skeleton.tsx must declare skeletonVariants",
      );
      assert.ok(
        skeletonContent.includes("SkeletonText"),
        "skeleton.tsx must export SkeletonText for multi-line loading",
      );
      assert.ok(
        skeletonContent.includes("shimmer"),
        "skeleton.tsx must support shimmer animation",
      );
      assert.ok(
        skeletonContent.includes('data-slot="skeleton"'),
        "skeleton.tsx must declare data-slot='skeleton'",
      );
      assert.ok(
        !skeletonContent.includes("bg-black") &&
          !skeletonContent.includes("bg-white") &&
          !skeletonContent.includes("rgba(") &&
          !skeletonContent.includes("rounded-md"),
        "skeleton.tsx must use semantic ink-alpha and radius tokens instead of hardcoded colors",
      );
      assert.ok(
        skeletonContent.includes("forced-colors:") &&
          skeletonContent.includes("motion-reduce:"),
        "skeleton.tsx must support forced-colors and prefers-reduced-motion",
      );
    });

    test("Textarea exposes cva variants, autoResize, clearable, showCount, and accessibility contracts", () => {
      const textareaContent = fs.readFileSync(
        path.join(componentsDir, "textarea.tsx"),
        "utf8",
      );
      assert.ok(
        textareaContent.includes("textareaVariants") &&
          textareaContent.includes('data-slot="textarea"') &&
          textareaContent.includes("data-variant") &&
          textareaContent.includes("data-size"),
        "textarea.tsx must export textareaVariants and expose data-slot, data-variant, and data-size",
      );
      assert.ok(
        textareaContent.includes("field-sizing-content") &&
          textareaContent.includes("scrollHeight") &&
          textareaContent.includes("clearLabel") &&
          textareaContent.includes("showCount") &&
          textareaContent.includes("aria-describedby") &&
          textareaContent.includes("aria-invalid"),
        "textarea.tsx must support cross-browser autoResize, clearable, showCount, and aria-describedby/aria-invalid",
      );
      assert.ok(
        textareaContent.includes("overscroll-contain") &&
          textareaContent.includes("pointer-coarse:text-base") &&
          textareaContent.includes("forced-colors:") &&
          textareaContent.includes("motion-reduce:transition-none"),
        "textarea.tsx must support overscroll-contain, iOS 16px text-base, forced-colors, and reduced motion",
      );
      assert.ok(
        !textareaContent.includes("transition-all") &&
          !textareaContent.includes("backdrop-blur-") &&
          !textareaContent.includes("min-h-[44px]") &&
          !textareaContent.includes("text-["),
        "textarea.tsx must avoid transition-all, manual blur, and arbitrary pixel values",
      );
    });

    test("Table exposes cva variants, density, sorting accessibility, thin-scrollbar, and logical alignment", () => {
      const tableContent = fs.readFileSync(
        path.join(componentsDir, "table.tsx"),
        "utf8",
      );
      assert.ok(
        tableContent.includes("tableVariants") &&
          tableContent.includes("DataTable") &&
          tableContent.includes('data-slot="data-table"') &&
          tableContent.includes('data-slot="table-container"') &&
          tableContent.includes('data-slot="table"') &&
          tableContent.includes('data-slot="table-row"') &&
          tableContent.includes('data-slot="table-head"') &&
          tableContent.includes('data-slot="table-cell"') &&
          tableContent.includes('data-slot="table-toolbar"') &&
          tableContent.includes('data-slot="table-empty"') &&
          tableContent.includes('data-slot="table-loading"') &&
          tableContent.includes('data-slot="table-pagination"'),
        "table.tsx must export tableVariants and declare semantic table and helper data-slots",
      );
      assert.ok(
        tableContent.includes("thin-scrollbar") &&
          tableContent.includes("overscroll-x-contain") &&
          tableContent.includes("aria-sort") &&
          tableContent.includes("aria-selected") &&
          tableContent.includes("tabular-nums") &&
          tableContent.includes("rtl:rotate-180"),
        "table.tsx must support thin-scrollbar, overscroll-x-contain, aria-sort, aria-selected, tabular-nums, and RTL pagination arrows",
      );
      assert.ok(
        !tableContent.includes("transition-all") &&
          !tableContent.includes("backdrop-blur-") &&
          !tableContent.includes("text-["),
        "table.tsx must avoid transition-all, manual blur, and arbitrary pixel values",
      );
    });

    test("Chart exposes cva variants, semantic slots, theme/RTL sync, and loading/error/empty states", () => {
      const chartContent = fs.readFileSync(
        path.join(componentsDir, "chart.tsx"),
        "utf8",
      );
      assert.ok(
        chartContent.includes("chartVariants") &&
          chartContent.includes("chartCanvasVariants") &&
          chartContent.includes('data-slot="chart"') &&
          chartContent.includes('data-slot="chart-header"') &&
          chartContent.includes('data-slot="chart-title"') &&
          chartContent.includes('data-slot="chart-description"') &&
          chartContent.includes('data-slot="chart-toolbar"') &&
          chartContent.includes('data-slot="chart-canvas"') &&
          chartContent.includes('data-slot="chart-legend"') &&
          chartContent.includes('data-slot="chart-footer"') &&
          chartContent.includes('data-slot="chart-error"') &&
          chartContent.includes('data-slot="chart-empty"'),
        "chart.tsx must export chartVariants/chartCanvasVariants and declare semantic data-slots",
      );
      assert.ok(
        chartContent.includes("useChartTheme") &&
          chartContent.includes("aria-pressed") &&
          chartContent.includes("triggerHaptic") &&
          chartContent.includes("reducedMotion") &&
          chartContent.includes('role="img"'),
        "chart.tsx must support theme/RTL sync, interactive legend aria-pressed + haptics, reducedMotion, and accessible canvas role",
      );
      assert.ok(
        !chartContent.includes("transition-all") &&
          !chartContent.includes("backdrop-blur-") &&
          !chartContent.includes("text-["),
        "chart.tsx must avoid transition-all, manual blur, and arbitrary pixel values",
      );
    });

    test("Menubar builds on Base UI Menubar/Menu, supports RTL submenus/shortcuts, haptics, and forced-colors", () => {
      const menubarContent = fs.readFileSync(
        path.join(componentsDir, "menubar.tsx"),
        "utf8",
      );
      assert.ok(
        menubarContent.includes("@base-ui/react/menubar") &&
          menubarContent.includes("@base-ui/react/menu") &&
          menubarContent.includes("menubarVariants") &&
          menubarContent.includes('data-slot="menubar"') &&
          menubarContent.includes('data-slot="menubar-trigger"') &&
          menubarContent.includes('data-slot="menubar-content"') &&
          menubarContent.includes('data-slot="menubar-item"') &&
          menubarContent.includes('data-slot="menubar-checkbox-item"') &&
          menubarContent.includes('data-slot="menubar-radio-item"') &&
          menubarContent.includes('data-slot="menubar-sub-trigger"') &&
          menubarContent.includes('data-slot="menubar-shortcut"'),
        "menubar.tsx must wrap Base UI Menubar/Menu primitives and declare semantic data-slots",
      );
      assert.ok(
        menubarContent.includes("rtl:rotate-180") &&
          menubarContent.includes('dir = "ltr"') &&
          menubarContent.includes("end-2") &&
          menubarContent.includes("overscroll-contain") &&
          menubarContent.includes("triggerHaptic") &&
          menubarContent.includes("forced-colors:"),
        "menubar.tsx must support RTL submenus/shortcuts, logical indicators, overscroll-contain, haptics, and forced-colors",
      );
      assert.ok(
        !menubarContent.includes("transition-all") &&
          !menubarContent.includes("backdrop-blur-") &&
          !/text-\[\d+px\]/.test(menubarContent),
        "menubar.tsx must avoid transition-all, manual blur, and arbitrary pixel values",
      );
    });

    test("Link uses Base UI useRender, supports external safety, disabled aria-disabled, RTL external icon, and forced-colors", () => {
      const linkContent = fs.readFileSync(
        path.join(componentsDir, "link.tsx"),
        "utf8",
      );
      assert.ok(
        linkContent.includes("@base-ui/react/use-render") &&
          linkContent.includes("linkVariants") &&
          linkContent.includes('"data-slot": "link"') &&
          linkContent.includes("aria-disabled") &&
          linkContent.includes("noopener noreferrer") &&
          linkContent.includes("rtl:-scale-x-100") &&
          linkContent.includes("forced-colors:"),
        "link.tsx must use Base UI useRender, expose linkVariants, and support external rel, aria-disabled, RTL icon mirroring, and forced-colors",
      );
      assert.ok(
        !linkContent.includes("transition-all") &&
          !linkContent.includes("backdrop-blur-") &&
          !/text-\[\d+px\]/.test(linkContent),
        "link.tsx must avoid transition-all, manual blur, and arbitrary pixel values",
      );
    });

    test("Breadcrumb exposes semantic nav/list/page slots, useRender link, RTL separator, and forced-colors", () => {
      const breadcrumbContent = fs.readFileSync(
        path.join(componentsDir, "breadcrumb.tsx"),
        "utf8",
      );
      assert.ok(
        breadcrumbContent.includes("@base-ui/react/use-render") &&
          breadcrumbContent.includes("breadcrumbVariants") &&
          breadcrumbContent.includes('data-slot="breadcrumb"') &&
          breadcrumbContent.includes('data-slot="breadcrumb-list"') &&
          breadcrumbContent.includes('data-slot="breadcrumb-item"') &&
          breadcrumbContent.includes('"data-slot": "breadcrumb-link"') &&
          breadcrumbContent.includes('data-slot="breadcrumb-page"') &&
          breadcrumbContent.includes('data-slot="breadcrumb-separator"') &&
          breadcrumbContent.includes('data-slot="breadcrumb-ellipsis"') &&
          breadcrumbContent.includes('aria-current="page"') &&
          breadcrumbContent.includes("rtl:rotate-180") &&
          breadcrumbContent.includes("forced-colors:"),
        "breadcrumb.tsx must expose semantic parts, useRender on BreadcrumbLink, aria-current, RTL separator, and forced-colors",
      );
      assert.ok(
        !breadcrumbContent.includes("transition-all") &&
          !breadcrumbContent.includes("backdrop-blur-") &&
          !/text-\[\d+px\]/.test(breadcrumbContent),
        "breadcrumb.tsx must avoid transition-all, manual blur, and arbitrary pixel values",
      );
    });

    test("Typography exposes Apple HIG role variants, rich prose parts, Base UI useRender, tabular-nums, and copyable code", () => {
      const typographyContent = fs.readFileSync(
        path.join(componentsDir, "typography.tsx"),
        "utf8",
      );
      assert.ok(
        typographyContent.includes("@base-ui/react/use-render") &&
          typographyContent.includes("typographyVariants") &&
          typographyContent.includes("typographyListVariants") &&
          typographyContent.includes('"data-slot": "typography"') &&
          typographyContent.includes('data-slot="typography-lead"') &&
          typographyContent.includes('data-slot="typography-blockquote"') &&
          typographyContent.includes('"data-slot": "typography-list"') &&
          typographyContent.includes('data-slot="typography-code"') &&
          typographyContent.includes('data-slot="typography-kbd"') &&
          typographyContent.includes('data-slot="typography-mark"') &&
          typographyContent.includes("large-title") &&
          typographyContent.includes("tabular-nums") &&
          typographyContent.includes("text-start") &&
          typographyContent.includes('dir = "ltr"') &&
          typographyContent.includes("triggerHaptic") &&
          typographyContent.includes("forced-colors:"),
        "typography.tsx must use Base UI useRender, expose rich parts/variants, Apple HIG roles, tabular-nums, logical alignment, copyable code, and forced-colors",
      );
      assert.ok(
        !typographyContent.includes("transition-all") &&
          !typographyContent.includes("backdrop-blur-") &&
          !/text-\[\d+px\]/.test(typographyContent),
        "typography.tsx must avoid transition-all, manual blur, and arbitrary pixel values",
      );
    });

    test("BottomNavigation exposes cva variants, safe-area inset, Base UI useRender, aria-current, haptics, and forced-colors", () => {
      const bottomNavContent = fs.readFileSync(
        path.join(componentsDir, "bottom-navigation.tsx"),
        "utf8",
      );
      assert.ok(
        bottomNavContent.includes("@base-ui/react/use-render") &&
          bottomNavContent.includes("bottomNavigationVariants") &&
          bottomNavContent.includes("bottomNavigationItemVariants") &&
          bottomNavContent.includes('data-slot="bottom-navigation"') &&
          bottomNavContent.includes('data-slot="bottom-navigation-list"') &&
          bottomNavContent.includes('"data-slot": "bottom-navigation-item"') &&
          bottomNavContent.includes("safe-area-inset-bottom") &&
          bottomNavContent.includes("aria-current") &&
          bottomNavContent.includes("aria-disabled") &&
          bottomNavContent.includes("triggerHaptic") &&
          bottomNavContent.includes("forced-colors:"),
        "bottom-navigation.tsx must use Base UI useRender, expose variants/slots, safe-area inset, aria-current, aria-disabled, haptics, and forced-colors",
      );
      assert.ok(
        !bottomNavContent.includes("transition-all") &&
          !bottomNavContent.includes("backdrop-blur-") &&
          !/text-\[\d+px\]/.test(bottomNavContent),
        "bottom-navigation.tsx must avoid transition-all, manual blur, and arbitrary pixel values",
      );
    });

    test("Card exposes cva variants, semantic compound slots, Base UI useRender, interactive/selected/disabled states, and forced-colors", () => {
      const cardContent = fs.readFileSync(
        path.join(componentsDir, "card.tsx"),
        "utf8",
      );
      assert.ok(
        cardContent.includes("@base-ui/react/use-render") &&
          cardContent.includes("cardVariants") &&
          cardContent.includes('"data-slot": "card"') &&
          cardContent.includes('data-slot="card-header"') &&
          cardContent.includes('data-slot="card-title"') &&
          cardContent.includes('data-slot="card-description"') &&
          cardContent.includes('data-slot="card-action"') &&
          cardContent.includes('data-slot="card-content"') &&
          cardContent.includes('"data-slot": "card-media"') &&
          cardContent.includes('data-slot="card-footer"') &&
          cardContent.includes("aria-disabled") &&
          cardContent.includes("triggerHaptic") &&
          cardContent.includes("forced-colors:"),
        "card.tsx must use Base UI useRender, expose cardVariants and compound slots, aria-disabled, haptics, and forced-colors",
      );
      assert.ok(
        !cardContent.includes("transition-all") &&
          !cardContent.includes("backdrop-blur-") &&
          !/text-\[\d+px\]/.test(cardContent),
        "card.tsx must avoid transition-all, manual blur, and arbitrary pixel values",
      );
    });

    test("Alert exposes semantic variants, solid/glass surfaces, dismissible state, haptics, and forced-colors", () => {
      const alertContent = fs.readFileSync(
        path.join(componentsDir, "alert.tsx"),
        "utf8",
      );
      assert.ok(
        alertContent.includes("alertVariants") &&
          alertContent.includes('data-slot="alert"') &&
          alertContent.includes('data-slot="alert-title"') &&
          alertContent.includes('data-slot="alert-description"') &&
          alertContent.includes('data-slot="alert-action"') &&
          alertContent.includes("closeLabel") &&
          alertContent.includes("triggerHaptic") &&
          alertContent.includes("forced-colors:"),
        "alert.tsx must export alertVariants, expose compound slots, closeLabel, haptics, and forced-colors",
      );
      assert.ok(
        !alertContent.includes("transition-all") &&
          !alertContent.includes("backdrop-blur-") &&
          !/text-\[\d+px\]/.test(alertContent),
        "alert.tsx must avoid transition-all, manual blur, and arbitrary pixel values",
      );
    });

    test("Divider wraps Base UI Separator, exposes variants/insets/textAlign, and forced-colors", () => {
      const dividerContent = fs.readFileSync(
        path.join(componentsDir, "divider.tsx"),
        "utf8",
      );
      assert.ok(
        dividerContent.includes("@base-ui/react/separator") &&
          dividerContent.includes("dividerVariants") &&
          dividerContent.includes('data-slot="divider"') &&
          dividerContent.includes('data-slot="divider-label"') &&
          dividerContent.includes("textAlign") &&
          dividerContent.includes("decorative") &&
          dividerContent.includes("forced-colors:"),
        "divider.tsx must wrap Base UI Separator, expose dividerVariants, textAlign, decorative, and forced-colors",
      );
      assert.ok(
        !dividerContent.includes("transition-all") &&
          !dividerContent.includes("backdrop-blur-") &&
          !/text-\[\d+px\]/.test(dividerContent),
        "divider.tsx must avoid transition-all, manual blur, and arbitrary pixel values",
      );
    });

    test("Chip exposes ChipGroup, scrollable/maxSelections, loading, count, Base UI useRender, aria-pressed, and forced-colors", () => {
      const chipContent = fs.readFileSync(
        path.join(componentsDir, "chip.tsx"),
        "utf8",
      );
      assert.ok(
        chipContent.includes("@base-ui/react/use-render") &&
          chipContent.includes("chipVariants") &&
          chipContent.includes("ChipGroup") &&
          chipContent.includes("useDragScroll") &&
          chipContent.includes("maxSelections") &&
          chipContent.includes("aria-busy") &&
          chipContent.includes('data-slot="chip-group"') &&
          chipContent.includes('data-slot="chip"') &&
          chipContent.includes("aria-pressed") &&
          chipContent.includes("deleteLabel") &&
          chipContent.includes("triggerHaptic") &&
          chipContent.includes("forced-colors:"),
        "chip.tsx must use Base UI useRender, export chipVariants and ChipGroup, support scrollable/maxSelections, loading, aria-pressed, deleteLabel, haptics, and forced-colors",
      );
      assert.ok(
        !chipContent.includes("transition-all") &&
          !chipContent.includes("backdrop-blur-") &&
          !/text-\[\d+px\]/.test(chipContent),
        "chip.tsx must avoid transition-all, manual blur, and arbitrary pixel values",
      );
    });

    test("SelectField provides single/multiple selection, searchable, clearable, selectAll, and internal subcomponents", () => {
      const selectContent = fs.readFileSync(
        path.join(componentsDir, "select.tsx"),
        "utf8",
      );
      const useSelectContent = fs.readFileSync(
        path.resolve(__dirname, "../src/hooks/use-select.ts"),
        "utf8",
      );
      assert.ok(
        selectContent.includes("SelectField") &&
          selectContent.includes("useSelect") &&
          selectContent.includes('data-slot="select-field"') &&
          selectContent.includes("SelectFieldTrigger") &&
          selectContent.includes("SelectFieldDropdown") &&
          selectContent.includes("SelectFieldSearch") &&
          selectContent.includes("SelectFieldOptions") &&
          useSelectContent.includes("toggleSelectAll") &&
          useSelectContent.includes("clearAll") &&
          useSelectContent.includes("removeValue"),
        "select.tsx and use-select.ts must expose SelectField, modular subcomponents, selectAll, clearAll, and removeValue",
      );
    });

    test("Toggle and ToggleGroup expose Base UI primitives with glass/segment variants and haptic feedback", () => {
      const toggleContent = fs.readFileSync(
        path.join(componentsDir, "toggle.tsx"),
        "utf8",
      );
      const toggleGroupContent = fs.readFileSync(
        path.join(componentsDir, "toggle-group.tsx"),
        "utf8",
      );
      assert.ok(
        toggleContent.includes("@base-ui/react/toggle") &&
          toggleContent.includes('data-slot="toggle"') &&
          toggleContent.includes("toggleVariants") &&
          toggleContent.includes('triggerHaptic("selection")') &&
          toggleGroupContent.includes("@base-ui/react/toggle-group") &&
          toggleGroupContent.includes('data-slot="toggle-group"') &&
          toggleGroupContent.includes('data-slot="toggle-group-item"') &&
          toggleGroupContent.includes("toggleGroupVariants"),
        "toggle.tsx and toggle-group.tsx must wrap @base-ui/react primitives with variants and haptic feedback",
      );
    });

    test("Accordion exposes Base UI primitives with glass/card/plain variants and RTL caret", () => {
      const content = fs.readFileSync(
        path.join(componentsDir, "accordion.tsx"),
        "utf8",
      );
      assert.ok(
        content.includes("@base-ui/react/accordion") &&
          content.includes('data-slot="accordion"') &&
          content.includes('data-slot="accordion-trigger"') &&
          content.includes('data-slot="accordion-content"') &&
          content.includes("accordionVariants") &&
          content.includes("ChevronDownIcon") &&
          content.includes('triggerHaptic("selection")'),
        "accordion.tsx must wrap @base-ui/react/accordion with variants, ChevronDownIcon, and haptic feedback",
      );
    });

    test("NumberField exposes Base UI primitives with scrub area, tabular-nums, and no hardcoded labels", () => {
      const content = fs.readFileSync(
        path.join(componentsDir, "number-field.tsx"),
        "utf8",
      );
      assert.ok(
        content.includes("@base-ui/react/number-field") &&
          content.includes('data-slot="number-field"') &&
          content.includes("NumberFieldScrubArea") &&
          content.includes("tabular-nums") &&
          content.includes("pointer-coarse:text-base") &&
          content.includes("decrementLabel") &&
          content.includes("incrementLabel") &&
          content.includes('triggerHaptic("selection")'),
        "number-field.tsx must wrap @base-ui/react/number-field with scrub area, tabular-nums, i18n label props, and haptic feedback",
      );
    });

    test("ButtonGroup provides RTL-safe attached/spaced grouping with separator and text helpers", () => {
      const content = fs.readFileSync(
        path.join(componentsDir, "button-group.tsx"),
        "utf8",
      );
      assert.ok(
        content.includes('role="group"') &&
          content.includes('data-slot="button-group"') &&
          content.includes("ButtonGroupSeparator") &&
          content.includes("ButtonGroupText") &&
          content.includes("overflow-hidden") &&
          content.includes("rounded-control"),
        "button-group.tsx must expose ButtonGroup, ButtonGroupSeparator, ButtonGroupText with unified attached container rounding",
      );
    });

    test("Toolbar wraps Base UI Toolbar with glass variants, active state, and haptic feedback", () => {
      const content = fs.readFileSync(
        path.join(componentsDir, "toolbar.tsx"),
        "utf8",
      );
      assert.ok(
        content.includes("@base-ui/react/toolbar") &&
          content.includes('data-slot="toolbar"') &&
          content.includes("ToolbarGroup") &&
          content.includes("ToolbarButton") &&
          content.includes("ToolbarSeparator") &&
          content.includes('triggerHaptic("selection")'),
        "toolbar.tsx must wrap @base-ui/react/toolbar with subcomponents and haptic feedback",
      );
    });

    test("ContextMenu wraps Base UI ContextMenu with glass popup, submenus, shortcuts, and RTL caret", () => {
      const content = fs.readFileSync(
        path.join(componentsDir, "context-menu.tsx"),
        "utf8",
      );
      assert.ok(
        content.includes("@base-ui/react/context-menu") &&
          content.includes('data-slot="context-menu"') &&
          content.includes("ContextMenuContent") &&
          content.includes("ContextMenuCheckboxItem") &&
          content.includes("ContextMenuSubTrigger") &&
          content.includes("rtl:rotate-180"),
        "context-menu.tsx must wrap @base-ui/react/context-menu with full subcomponents and RTL submenu caret",
      );
    });

    test("ScrollArea wraps Base UI ScrollArea with logical inline-end scrollbar", () => {
      const content = fs.readFileSync(
        path.join(componentsDir, "scroll-area.tsx"),
        "utf8",
      );
      assert.ok(
        content.includes("@base-ui/react/scroll-area") &&
          content.includes('data-slot="scroll-area"') &&
          content.includes("ScrollBar") &&
          content.includes("end-1") &&
          content.includes("overscroll-contain"),
        "scroll-area.tsx must wrap @base-ui/react/scroll-area with logical end-1 positioning",
      );
    });

    test("RadioGroup wraps Base UI RadioGroup and Radio with haptic selection and card option helper", () => {
      const content = fs.readFileSync(
        path.join(componentsDir, "radio-group.tsx"),
        "utf8",
      );
      assert.ok(
        content.includes("@base-ui/react/radio-group") &&
          content.includes("@base-ui/react/radio") &&
          content.includes('data-slot="radio-group"') &&
          content.includes("RadioGroupItem") &&
          content.includes("RadioGroupCard") &&
          content.includes('triggerHaptic("selection")'),
        "radio-group.tsx must wrap @base-ui/react/radio-group and radio with haptic feedback",
      );
    });

    test("AlertDialog wraps Base UI AlertDialog with glass variants and action/cancel helpers", () => {
      const content = fs.readFileSync(
        path.join(componentsDir, "alert-dialog.tsx"),
        "utf8",
      );
      assert.ok(
        content.includes("@base-ui/react/alert-dialog") &&
          content.includes('data-slot="alert-dialog"') &&
          content.includes("AlertDialogContent") &&
          content.includes("AlertDialogAction") &&
          content.includes("AlertDialogCancel"),
        "alert-dialog.tsx must wrap @base-ui/react/alert-dialog with action and cancel helpers",
      );
    });

    test("the root keeps the 16px base and touch targets are fixed-pixel tokens, not root-relative", () => {
      const native = fs.readFileSync(
        path.join(stylesDir, "native.css"),
        "utf8",
      );
      const theme = fs.readFileSync(path.join(stylesDir, "theme.css"), "utf8");
      assert.doesNotMatch(
        native,
        /html\s*\{[^}]*font-size:/,
        "html must not override the 16px root: it is the kit's base",
      );
      assert.match(
        native,
        /max\(16px,\s*1em\)/,
        "touch inputs must stay at a fixed 16px so iOS does not zoom",
      );
      assert.match(
        theme,
        /--spacing-touch:\s*2\.5rem/,
        "theme.css must define --spacing-touch as 10 units (40px)",
      );
      assert.match(
        theme,
        /--spacing-touch-lg:\s*3rem/,
        "theme.css must define --spacing-touch-lg as 12 units (48px)",
      );
      for (const file of fs
        .readdirSync(componentsDir)
        .filter((name) => name.endsWith(".tsx"))) {
        const content = fs.readFileSync(path.join(componentsDir, file), "utf8");
        assert.doesNotMatch(
          content,
          /pointer-coarse:(?:[a-z-]+:)*(?:min-h|min-w|h|w|size)-(?:11|12)\b/,
          `${file} must size coarse targets with the touch tokens, not root-relative 11/12`,
        );
      }
    });

    describe("Size grid: every layout size is a whole multiple of the base unit", () => {
      /* The base is 1rem (16px); the unit is a quarter of it (--spacing: 0.25rem, 4px). Tailwind builds
         width, height, padding, margin, gap, inset and size from that unit, so only whole steps are allowed. */
      const LAYOUT =
        "(?:min-w|max-w|min-h|max-h|w|h|size|p[xytblrse]?|m[xytblrse]?|gap(?:-x|-y)?|space-[xy]|inset(?:-[xy])?|top|bottom|start|end|left|right|basis|scroll-[mp][xytblrse]?)";
      const componentFiles = (dir) =>
        fs
          .readdirSync(dir, { withFileTypes: true })
          .flatMap((entry) =>
            entry.isDirectory()
              ? componentFiles(path.join(dir, entry.name))
              : entry.name.endsWith(".tsx")
                ? [path.join(dir, entry.name)]
                : [],
          );
      const files = componentFiles(componentsDir);

      test("no fractional steps on layout utilities (p-1.5, size-3.5, gap-2.5 ...)", () => {
        const fractional = new RegExp(
          `(?:^|[\\s"'\`:])-?${LAYOUT}-\\d+\\.\\d+(?=[\\s"'\`]|$)`,
          "g",
        );
        const found = files.flatMap((file) => {
          const hits = fs.readFileSync(file, "utf8").match(fractional) ?? [];
          return hits.map((hit) => `${path.basename(file)}: ${hit.trim()}`);
        });
        assert.deepEqual(
          found,
          [],
          "use whole steps of the unit: " + found.slice(0, 8).join(", "),
        );
      });

      test("arbitrary layout lengths are multiples of the unit (or a hairline up to 2px)", () => {
        const arbitrary = new RegExp(
          `(?:^|[\\s"'\`:])-?${LAYOUT}-\\[([^\\]]+)\\]`,
          "g",
        );
        const bad = [];
        for (const file of files) {
          for (const match of fs
            .readFileSync(file, "utf8")
            .matchAll(arbitrary)) {
            for (const [, value] of match[1].matchAll(/(\d*\.?\d+)px/g)) {
              if (Number(value) > 2)
                bad.push(`${path.basename(file)}: ${match[0].trim()}`);
            }
            for (const [, value] of match[1].matchAll(/(\d*\.?\d+)rem/g)) {
              if (!Number.isInteger(Number(value) * 4))
                bad.push(`${path.basename(file)}: ${match[0].trim()}`);
            }
          }
        }
        assert.deepEqual(
          bad,
          [],
          "keep arbitrary lengths on the grid: " + bad.slice(0, 8).join(", "),
        );
      });

      test("spacing and radius tokens are on the grid", () => {
        const theme = fs.readFileSync(
          path.join(stylesDir, "theme.css"),
          "utf8",
        );
        const tokens = fs.readFileSync(
          path.join(stylesDir, "tokens.css"),
          "utf8",
        );
        const lines = [...theme.split("\n"), ...tokens.split("\n")].filter(
          (line) => /^\s*--(?:spacing|radius)[a-z0-9-]*:/.test(line),
        );
        assert.ok(
          lines.length > 8,
          "spacing and radius tokens must be defined",
        );
        for (const line of lines) {
          assert.doesNotMatch(
            line,
            /\d\s*px/,
            `${line.trim()} must not use px; express it in rem units of the base`,
          );
          for (const [, value] of line.matchAll(/(\d*\.?\d+)rem/g)) {
            assert.ok(
              Number.isInteger(Number(value) * 4),
              `${line.trim()} must be a multiple of 0.25rem`,
            );
          }
          assert.doesNotMatch(
            line,
            /\*\s*\d/,
            `${line.trim()} must not scale by a ratio; use whole units`,
          );
        }
      });
    });

    test("horizontal scrollers fade the hidden edge through one RTL-aware hook", () => {
      const hook = fs.readFileSync(
        path.join(__dirname, "../src/hooks/use-scroll-edge-fade.ts"),
        "utf8",
      );
      assert.ok(
        hook.includes("Math.abs(node.scrollLeft)") &&
          hook.includes("rtl") &&
          hook.includes("ResizeObserver"),
        "use-scroll-edge-fade must normalise RTL scrollLeft and re-measure on resize",
      );
      for (const file of ["table.tsx", "scroll-area.tsx"]) {
        const content = fs.readFileSync(path.join(componentsDir, file), "utf8");
        assert.ok(
          content.includes("useScrollEdgeFade"),
          `${file} must show an edge fade where it scrolls sideways`,
        );
      }
    });

    test("CardMedia composes through the render prop", () => {
      const content = fs.readFileSync(
        path.join(componentsDir, "card.tsx"),
        "utf8",
      );
      assert.match(
        content,
        /type CardMediaProps = useRender\.ComponentProps<"div">/,
        "CardMedia must accept Base UI's render prop so it can be the card's button",
      );
    });

    test("Backdrop is a fixed, decorative mesh behind glass, drawn from tokens", () => {
      const content = fs.readFileSync(
        path.join(componentsDir, "backdrop.tsx"),
        "utf8",
      );
      const theme = fs.readFileSync(path.join(stylesDir, "theme.css"), "utf8");
      const tokens = fs.readFileSync(
        path.join(stylesDir, "tokens.css"),
        "utf8",
      );
      assert.ok(
        content.includes('data-slot="backdrop"') &&
          content.includes('aria-hidden="true"') &&
          content.includes("pointer-events-none") &&
          content.includes("fixed") &&
          content.includes("backdropVariants"),
        "backdrop.tsx must render a fixed, aria-hidden, non-interactive layer with cva variants",
      );
      assert.ok(
        theme.includes("@utility backdrop-mesh"),
        "theme.css must define the backdrop-mesh utility",
      );
      assert.equal(
        (tokens.match(/--backdrop-mesh-1:/g) ?? []).length,
        2,
        "tokens.css must define the mesh colours for light and dark",
      );
    });
  });
});

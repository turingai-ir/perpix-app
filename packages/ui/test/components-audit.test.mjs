import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test, describe } from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const componentsDir = path.resolve(__dirname, "../src/components");
const stylesDir = path.resolve(__dirname, "../src/styles");

const REQUIRED_COMPONENTS = [
  "avatar.tsx",
  "badge.tsx",
  "button.tsx",
  "checkbox.tsx",
  "dialog.tsx",
  "direction-provider.tsx",
  "dropdown-menu.tsx",
  "glass-surface.tsx",
  "input.tsx",
  "popover.tsx",
  "progress.tsx",
  "select.tsx",
  "sheet.tsx",
  "skeleton.tsx",
  "slider.tsx",
  "switch.tsx",
  "tabs.tsx",
  "textarea.tsx",
  "toast.tsx",
  "tooltip.tsx",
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
          pattern: /pointer-coarse:(h-11|min-h-11|size-11)/,
        },
        { file: "input.tsx", pattern: /pointer-coarse:(h-11|min-h-11)/ },
        { file: "textarea.tsx", pattern: /pointer-coarse:before:min-h-11/ },
        { file: "select.tsx", pattern: /pointer-coarse:(h-11|min-h-11)/ },
        { file: "checkbox.tsx", pattern: /pointer-coarse:size-6/ },
        { file: "switch.tsx", pattern: /pointer-coarse:(h-7|size-6)/ },
        { file: "slider.tsx", pattern: /pointer-coarse:(size-7|h-2\.5)/ },
        { file: "tabs.tsx", pattern: /pointer-coarse:(h-12|min-h-11)/ },
        { file: "sheet.tsx", pattern: /pointer-coarse:min-h-11/ },
        { file: "dropdown-menu.tsx", pattern: /pointer-coarse:min-h-11/ },
        { file: "toast.tsx", pattern: /pointer-coarse:(before:min-h-11|min-h-11)/ },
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
      for (const file of ["dialog.tsx", "sheet.tsx", "select.tsx", "popover.tsx", "dropdown-menu.tsx"]) {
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
          switchContent.includes("pointer-coarse:before:min-h-11"),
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
        "select.tsx",
        "checkbox.tsx",
        "switch.tsx",
        "slider.tsx",
        "tabs.tsx",
        "toast.tsx",
        "popover.tsx",
        "dropdown-menu.tsx",
        "dialog.tsx",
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
        "select.tsx",
        "dialog.tsx",
        "sheet.tsx",
        "toast.tsx",
        "dropdown-menu.tsx",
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
          toastContent.includes("group-focus-within/toast-viewport:[animation-play-state:paused]"),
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

    test("Badge supports status dots, removable chips, and localized count overflow", () => {
      const badgeContent = fs.readFileSync(
        path.join(componentsDir, "badge.tsx"),
        "utf8",
      );
      assert.ok(
        badgeContent.includes("dot") && badgeContent.includes("removable"),
        "badge.tsx must support dot status indicators and removable chip tags",
      );
      assert.ok(
        badgeContent.includes("formatBadgeCount") &&
          badgeContent.includes("overflowCount"),
        "badge.tsx must support localized numeric counts with overflowCount",
      );
      assert.ok(
        badgeContent.includes("badgeVariants") &&
          badgeContent.includes("focus-ring") &&
          badgeContent.includes("triggerHaptic") &&
          badgeContent.includes("motion-reduce:animate-none"),
        "badge.tsx must support focus-ring for interactive badges, haptic feedback, and reduced motion",
      );
      assert.ok(
        !badgeContent.includes("transition-all") &&
          !badgeContent.includes("min-h-[44px]") &&
          badgeContent.includes("min-h-11"),
        "badge.tsx must avoid transition-all and arbitrary 44px values",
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
          avatarContent.includes('role={role ?? (resolvedLabel ? "img" : undefined)}'),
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

    test("GlassSurface exposes cva variants and soft/flat intensities", () => {
      const glassContent = fs.readFileSync(
        path.join(componentsDir, "glass-surface.tsx"),
        "utf8",
      );
      assert.ok(
        glassContent.includes("glassSurfaceVariants") &&
          glassContent.includes('data-slot="glass-surface"') &&
          glassContent.includes("data-intensity"),
        "glass-surface.tsx must export glassSurfaceVariants and expose data-slot and data-intensity",
      );
      assert.ok(
        glassContent.includes('"glass"') && glassContent.includes('"glass-flat"'),
        "glass-surface.tsx must map soft/flat intensities to glass and glass-flat utilities",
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
  });
});

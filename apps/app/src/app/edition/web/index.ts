import {
  HouseIcon,
  ImageIcon,
  LayoutGridIcon,
  TerminalIcon,
  VideoIcon,
} from "@animateicons/react/lucide";

import { APP_ROUTES_KEY } from "@/app/router/routes";
import { AREA_HUES } from "@/shared/lib/area-hues";

import { studioSidebarItem, studioTab } from "../studio-places";
import type { Edition } from "../types";

const { app, developers, gallery, generation, studio } = APP_ROUTES_KEY;

/** The website: every product. */
export const edition: Edition = {
  sidebar: [
    {
      key: "home",
      label: "pages.app.layout.sidebar.menu.home.label",
      href: app.path,
      Icon: HouseIcon,
    },
    {
      key: "image-generations",
      label: "pages.app.layout.sidebar.menu.imageGeneration.label",
      href: generation.image.path,
      Icon: ImageIcon,
      hue: AREA_HUES.image,
      badge: "pages.app.layout.sidebar.menu.imageGeneration.badge",
    },
    {
      key: "video-generation",
      label: "pages.app.layout.sidebar.menu.videoGeneration.label",
      href: generation.video.path,
      Icon: VideoIcon,
      hue: AREA_HUES.video,
      badge: "pages.app.layout.sidebar.menu.videoGeneration.badge",
    },
    studioSidebarItem,
    {
      key: "gallery",
      label: "pages.app.layout.sidebar.menu.gallery.label",
      href: gallery.path,
      Icon: LayoutGridIcon,
      hue: AREA_HUES.gallery,
    },
    {
      key: "developers",
      label: "pages.developers.navLabel",
      shortLabel: "pages.app.layout.phoneMenu.developers",
      href: developers.path,
      Icon: TerminalIcon,
      hue: AREA_HUES.developers,
    },
  ],
  tabs: [
    {
      key: "home",
      label: "pages.app.layout.sidebar.menu.home.label",
      href: app.path,
      Icon: HouseIcon,
    },
    {
      key: "image",
      label: "pages.app.layout.mobileNav.image",
      href: generation.image.path,
      Icon: ImageIcon,
      hue: AREA_HUES.image,
    },
    {
      key: "video",
      label: "pages.app.layout.mobileNav.video",
      href: generation.video.path,
      Icon: VideoIcon,
      hue: AREA_HUES.video,
    },
    studioTab,
  ],
  rootPaths: [
    app.path,
    gallery.path,
    generation.image.path,
    generation.video.path,
    studio.path,
  ],
  hasWallet: true,
  hasTaskHistory: true,
  planKinds: ["core", "caption"],
  getTaskUrl: (task, messageUuid) => {
    const page =
      task.task_type === "VIDEO" ? generation.video : generation.image;
    return `${page.path}/${task.uuid}#${messageUuid}`;
  },
};

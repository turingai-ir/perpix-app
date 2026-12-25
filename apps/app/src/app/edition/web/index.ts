import {
  HouseIcon,
  ImageIcon,
  LayoutGridIcon,
  TerminalIcon,
  VideoIcon,
  WandSparklesIcon,
} from "@animateicons/react/lucide";

import { APP_ROUTES_KEY } from "@/app/router/routes";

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
      tone: "image",
      badge: "pages.app.layout.sidebar.menu.imageGeneration.badge",
    },
    {
      key: "video-generation",
      label: "pages.app.layout.sidebar.menu.videoGeneration.label",
      href: generation.video.path,
      Icon: VideoIcon,
      tone: "video",
      badge: "pages.app.layout.sidebar.menu.videoGeneration.badge",
    },
    {
      key: "studio",
      label: "pages.app.layout.sidebar.menu.studio.label",
      href: studio.path,
      Icon: WandSparklesIcon,
      tone: "video",
      badge: "pages.app.layout.sidebar.menu.studio.badge",
    },
    {
      key: "gallery",
      label: "pages.app.layout.sidebar.menu.gallery.label",
      href: gallery.path,
      Icon: LayoutGridIcon,
    },
    {
      key: "developers",
      label: "pages.developers.navLabel",
      shortLabel: "pages.app.layout.phoneMenu.developers",
      href: developers.path,
      Icon: TerminalIcon,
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
    },
    {
      key: "video",
      label: "pages.app.layout.mobileNav.video",
      href: generation.video.path,
      Icon: VideoIcon,
    },
    {
      key: "studio",
      label: "pages.app.layout.mobileNav.studio",
      href: studio.path,
      Icon: WandSparklesIcon,
    },
  ],
  rootPaths: [
    app.path,
    gallery.path,
    generation.image.path,
    generation.video.path,
    studio.path,
  ],
  hasPhoneMenu: true,
  hasWallet: true,
  hasTaskHistory: true,
  planKinds: ["core", "caption"],
  getTaskUrl: (task, messageUuid) => {
    const page =
      task.task_type === "VIDEO" ? generation.video : generation.image;
    return `${page.path}/${task.uuid}#${messageUuid}`;
  },
};

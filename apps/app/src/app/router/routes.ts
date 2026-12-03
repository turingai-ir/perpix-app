export const APP_ROUTES_KEY = {
  auth: {
    path: "/auth",
    login: {
      path: "/auth/login",
      meta: {
        title: "pages.auth.login.title",
      },
    },
  },
  app: {
    path: "/",
    meta: {
      title: "pages.root.title",
    },
  },
  designPreview: {
    path: "/design-preview",
    meta: {
      title: "pages.designPreview.title",
    },
  },
  gallery: {
    path: "/gallery",
    meta: {
      title: "pages.gallery.title",
    },
  },
  profile: {
    root: {
      path: "/profile",
    },
    settings: {
      path: "/profile/settings",
      meta: {
        title: "pages.profile.settings.title",
      },
    },
    payments: {
      path: "/profile/payments",
      meta: {
        title: "pages.profile.payments.title",
      },
    },
    walletTransactions: {
      path: "/profile/wallet-transactions",
      meta: {
        title: "pages.profile.walletTransactions.title",
      },
    },
  },
  generation: {
    image: {
      path: "/generation/image",
      meta: {
        title: "pages.generation.image.title",
      },
      history: {
        path: "/generation/image/:chatId",
        meta: {
          title: "pages.generation.image.title",
        },
      },
    },
    video: {
      path: "/generation/video",
      meta: {
        title: "pages.generation.video.title",
      },
      history: {
        path: "/generation/video/:chatId",
        meta: {
          title: "pages.generation.video.title",
        },
      },
    },
  },
  payment: {
    result: {
      path: "/payment/verify/:paymentUuid",
      meta: {
        title: "pages.payment.result.title",
      },
    },
  },
  studio: {
    path: "/studio",
    meta: {
      title: "pages.studio.title",
    },
    project: {
      path: "/studio/:projectUuid",
      meta: {
        title: "pages.studio.title",
      },
    },
    edit: {
      path: "/studio/:projectUuid/edit",
      meta: {
        title: "pages.studio.title",
      },
    },
    styles: {
      path: "/studio/styles",
      meta: {
        title: "pages.studio.styles.title",
      },
    },
  },
  studioV2: {
    path: "/studio-v2",
    meta: {
      title: "pages.studioV2.title",
    },
    /** Dev only: the export spike of phase 4a. */
    spike: {
      path: "/studio-v2/_spike",
      meta: {
        title: "pages.studioV2.title",
      },
    },
    design: {
      path: "/studio-v2/:designUuid",
      meta: {
        title: "pages.studioV2.title",
      },
    },
  },
  editor: {
    path: "/editor",
    meta: {
      title: "pages.editor.title",
    },
  },
} as const;

export const studioProjectPath = (projectUuid: string): string =>
  `${APP_ROUTES_KEY.studio.path}/${projectUuid}`;

export const studioEditPath = (projectUuid: string): string =>
  `${APP_ROUTES_KEY.studio.path}/${projectUuid}/edit`;

export const studioV2DesignPath = (designUuid: string): string =>
  `${APP_ROUTES_KEY.studioV2.path}/${designUuid}`;

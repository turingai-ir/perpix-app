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
  apiShowcase: {
    path: "/api",
    meta: {
      title: "pages.developers.public.metaTitle",
      description: "pages.developers.public.metaDescription",
    },
  },
  gallery: {
    path: "/gallery",
    meta: {
      title: "pages.gallery.title",
    },
  },
  developers: {
    path: "/developers",
    meta: {
      title: "pages.developers.title",
      description: "pages.developers.metaDescription",
    },
    connect: {
      root: { path: "/developers/connect" },
      tool: { path: "/developers/connect/:tool" },
      meta: {
        title: "pages.developers.connect.metaTitle",
        description: "pages.developers.metaDescription",
      },
    },
    /** Old address of the key list; redirects to `/developers`. */
    keys: { path: "/developers/keys" },
    models: {
      path: "/developers/models",
      meta: {
        title: "pages.developers.tabs.models",
        description: "pages.developers.metaDescription",
      },
    },
    usage: {
      path: "/developers/usage",
      meta: {
        title: "pages.developers.tabs.usage",
        description: "pages.developers.metaDescription",
      },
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
    preferences: {
      path: "/profile/preferences",
      meta: {
        title: "pages.profile.preferences.title",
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
  checkout: {
    path: "/checkout",
    meta: {
      title: "pages.checkout.title",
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
  support: {
    path: "/support",
    meta: {
      title: "pages.support.title",
    },
  },
  studio: {
    path: "/studio",
    meta: {
      title: "pages.studio.title",
    },
    design: {
      path: "/studio/:designUuid",
      meta: {
        title: "pages.studio.title",
      },
    },
  },
} as const;

export const studioDesignPath = (designUuid: string): string =>
  `${APP_ROUTES_KEY.studio.path}/${designUuid}`;

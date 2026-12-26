# Studio storage

A design's document lives on the server. Its videos live **only on the user's device**, so nothing here may delete
them without one of the reasons below.

## Where things are kept

| What                              | Browser                            | Android app                                                          |
| --------------------------------- | ---------------------------------- | -------------------------------------------------------------------- |
| Videos                            | OPFS (`media-store.ts`, `opfs.ts`) | App's own files (`native-media.ts`), which the system does not evict |
| Drafts, thumbnails, export state  | IndexedDB (`local-store.ts`)       | IndexedDB                                                            |
| Brand kit (`brand-kit.ts`), fonts | IndexedDB, under `meta/`           | IndexedDB                                                            |

`media-file.ts` reads either kind. `move-to-app-files.ts` moves videos an older app version left in OPFS, and removes
the old copy only after the new one is proven equal.

## When data is deleted

- **Sign-out, password change, sign-out from another tab:** everything (`purgeStudioData`, called by
  `app/private-data.ts`). This is intended: the next person on the device must find nothing.
- **An expired session or a new session in another tab:** nothing.
- **A design past its `expire_at` or missing from a complete server list:** only after the server answers 404 for it
  (`janitor.ts`). Offline, errors and partial lists delete nothing.
- **Export leftovers:** finished files after 24 hours, abandoned jobs after 7 days (`sweep-plan.ts`).
- **Storage over 80 % full:** things that can be made again (proxies, thumbnails, waveforms) and exports already
  downloaded. Never the videos.

## What the browser may delete by itself

- `media-store.ts` asks for persistent storage; the browser may refuse.
- Safari deletes script-written storage of a site not visited during seven days of browser use. Home Screen apps are
  exempt and keep storage separate from Safari (<https://webkit.org/tracking-prevention/>). The video list therefore
  suggests adding the app to the Home Screen (`components/home-screen-notice.tsx`).
- A video that is gone is reported to the user, who can pick it again.

The brand kit and the studio preferences also live on the account (`services/settings-sync.ts`); what is here is
their copy, for offline use. Videos and fonts stay on the device.

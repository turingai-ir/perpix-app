# Editions

One code base, chosen when building:

| Build | Products | Buying | Command |
|---|---|---|---|
| Website | everything | our bank gateway | `pnpm build` |
| Our own APK | studio, account | our bank gateway | `android:release` |
| Bazaar, Myket | studio, account | none yet | `android:bazaar`, `android:myket` |

`VITE_APP_EDITION` (`web`, `studio`) sets the products and `VITE_APP_STORE` (`bazaar`, `myket`) the sales. A store build is always `studio`.

The studio build has two places, "my videos" and "my account". It has no gallery and no wallet: their addresses lead to the studio and to the account page. What the website keeps in the phone menu (plan, support, sign out) is on the account page there.

## How it works

`package.json` "imports" gives `#edition*` and `#sales*` two files each. `scripts/edition.ts` turns the variables into Vite `resolve.conditions`, which pick one. The other file and every page only it imports never enter the bundle.

| Import | Holds |
|---|---|
| `#edition` | menus, tabs, the plans it sells, where a finished task links |
| `#edition/routes`, `#edition/preload` | pages only that edition has |
| `#edition/task-history` | the side menu's list of generations |
| `#sales`, `#sales/routes` | plans, wallet charge, checkout |

## Rules

- To add or remove a page or menu item for one edition, edit its folder in `src/app/edition/`. Pages every edition has stay in `src/app/router/`.
- **An `if` does not remove a page from the bundle.** `cond ? [] : [{ lazy: () => import(page) }]` hides the route, but the page still ships. Swap the file.
- Shared code must not import `features/generation`, `features/dashboard` or `features/developers`. The build stops with the file names when one of them reaches the wrong edition.

Test: start the dev server with `VITE_APP_EDITION=studio`, then run `src/app/edition/_tests/studio-edition.spec.ts` with the same variable.

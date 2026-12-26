# Editions

One code base, chosen when building:

| Build | Products | Buying | Command |
|---|---|---|---|
| Website | everything | our bank gateway | `pnpm build` |
| Our own APK | studio, account | our bank gateway | `android:release` |
| Bazaar, Myket | studio, account | none yet | `android:bazaar`, `android:myket` |

`VITE_APP_EDITION` (`web`, `studio`) sets the products and `VITE_APP_STORE` (`bazaar`, `myket`) the sales. A store build is always `studio`.

The studio build is the website with fewer pages and sections: no dashboard, image or video generation, developers, gallery or wallet. Their addresses lead to the studio or the account page. Everything it does have (tabs, phone menu, side menu, account page) is the website's own code.

A difference between the builds is either a page or section one does not have, or logic the phone or a store requires (files, updates, buying). Never a second layout or label.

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
- Only the files listed in `scripts/edition-boundary.test.ts` may check the edition, the store or the phone. A new one fails that test until it is added with its reason.
- Shared code must not import `features/generation`, `features/dashboard` or `features/developers`. The build stops with the file names when one of them reaches the wrong edition.

Test: start the dev server with `VITE_APP_EDITION=studio`, then run `src/app/edition/_tests/studio-edition.spec.ts` with the same variable.

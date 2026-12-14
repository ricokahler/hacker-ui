# HackerUI progress

A living record of the HackerUI upgrade, organized by the six stages of the
Friday Product Lifecycle. It builds on #126 (head `28a4239`) and lands as one PR
to `master`. Update it as work lands. Newest outcomes go at the top of each
stage's **Outcomes** list.

Live site: https://hacker-ui.netlify.app/ · Flair: https://hacker-ui.netlify.app/flair/
Siblings: https://color2k.com · https://github.com/ricokahler/flair

## Status

| Stage | State |
| --- | --- |
| 1 Job | done: the workbench composes a working, accessible invite flow whose tint and scheme change without touching a control |
| 2 Value | done: trade-offs (setup, peers, accessibility) in README and Get Started; both paths tested |
| 3 Language | done: every component on Flair's recipe/slotRecipe; 5 new primitives; Field wiring; counts checked |
| 4 Access | done: Netlify serves `/`, `/flair/`, both tarballs, `/llms.txt`; install verified in a clean app |
| 5 Surfacing | done: eval in §5 covered by browser tests at 320/390/1280/1440, both schemes |
| 6 Completeness | done: 83/83 tests; two Sol passes, every must-fix fixed; ready for merge by the parent |

Flair is pinned in `scripts/setup-flair.sh` (`421d1ed`, Flair #218 merged, which
ships `recipe`, `slotRecipe` and their run-time metadata). The final pin
is the merged one.

## Baseline (28a4239, measured 2026-12-13 on mini)

- 16 components; package CSS 3.9 kB and JS 2.9 kB gzipped (Vite facts).
- Site build 2.1 s; site CSS 23.9 kB (4.9 kB gz), JS 256 kB (79 kB gz).
- `flair check`: no errors in 90 files and 76 blocks; 8 pairs checked, 21 unverified.
- `pnpm test`: 18 browser tests pass in 24 s (render at 390/1280 in both
  schemes, contrast under 9 tints, layer nesting, saved prefs before paint,
  keyboard, modal/drawer/menu).
- Setup: Flair builds from source; needs `wasm32-unknown-unknown`. On mini the
  toolchain is read-only, so a `rust-std` sysroot via `RUSTFLAGS=--sysroot`.

### Baseline gaps

1. **Job.** `master` is 0.x from 2020 (hiatus). #126 is an isolated gallery:
   each component alone, no workflow, no guidance on state (invalid, empty,
   loading, selected, current page).
2. **Value.** Trade-offs are implicit: setup cost (Flair from source, Rust),
   peer cost (Flair, optional React), and what accessibility the app still owns.
3. **Language.** Two API shapes: option functions (`button({variant})`) and
   object maps (`field.root`). No variant contract a tool can read. Field has
   no wiring between control, hint and error (`aria-describedby`, ids). No
   primitives for feedback, loading, empty states, segmented selection or
   navigation with a current item.
4. **Access.** No Get Started. hacker-ui.com points at an unrelated WordPress
   site. Flair is not hosted anywhere. No installable artifact; npm has only
   0.x.
5. **Surfacing.** A catalog to read, not a product to work in. Saved prefs
   cannot be reset; a stale or malformed saved value is not handled.
6. **Completeness.** No tests for validation and recovery, pref reset, stale
   prefs, interruption or the copy flow.

## 1 Job

Developers and agents compose a working, accessible product flow whose brand
changes (tint, scheme) without rewriting controls.

**Use case (spec).** A person on a phone (390) or desktop (1440):

1. picks a tint and a scheme from the sticky toolbar;
2. opens the composed workbench (a real settings-and-invite flow built only
   from HackerUI controls);
3. changes a real field and real variants (size, emphasis) and sees the
   controls change in place;
4. enters invalid input, sees the error tied to the field, and recovers;
5. commits locally (nothing is sent anywhere) and sees a success state and the
   resulting record;
6. copies the source of what they see for a teammate or an agent: the same
   imports in plain markup and React.

Edge cases the flow must cover: stale or malformed saved prefs, interruption
(reload mid-edit), focus after every transition, conflicting input (duplicate
entry), empty state (no records yet), failure (a simulated local error) and a
reset that clears local prefs.

## 2 Value

Native behavior first: a `<dialog>`, `popover`, `<input type="radio">`,
`:user-invalid`. One set of class strings works on plain markup and on React;
the React layer is a thin wrapper that adds wiring (ids, `aria-*`) and nothing
the platform already does.

Trade-offs, stated in README and Get Started:

- **Setup cost.** Flair compiles the styles. Until Flair is on npm it is built
  from a pinned source commit, which needs Rust for WebAssembly.
- **Peer cost.** `flair` is a peer; `react` is optional.
- **Accessibility responsibility.** HackerUI ships focus rings, contrast under
  any tint and the right element for each job. The app still owns labels,
  error text, focus after its own transitions and live-region wording.

Both paths (plain markup and React) are tested in the browser.

## 3 Language

Counted vocabulary (updated as code lands): **themes** 1 (+3 layers: tint,
dark, light) · **components** · **parts** · **variants**. Counts live in
`llms.txt` and are checked by a test.

Rules:

- One token source: `src/theme.ts`.
- One name per control, the same in classes, React and docs.
- State is native or ARIA (`:user-invalid`, `aria-invalid`, `aria-current`,
  `aria-pressed`, `:checked`, `aria-busy`), never a variant.
- Every component is a `recipe({ base, variants, defaultVariants,
  compoundVariants })` returning a class string, or a `slotRecipe({ slots,
  base, variants, defaultVariants })` returning a map of part to class string.
  Variant selections are typed; compounds are typed against them.

Missing jobs, each one primitive with classes and React:

| Job | Primitive | Native core |
| --- | --- | --- |
| Validation, help, errors | `field` slots: label, hint, error; React wires ids | `:user-invalid`, `aria-describedby`, `aria-errormessage` |
| Feedback | `alert` (accent, success, warning, danger) | `role=status` / `role=alert` |
| Loading | `progress` (determinate and indeterminate) | `<progress>`, `aria-busy` |
| Empty | `emptyState` slots: root, title, body, actions | headings and text |
| Selection | `segmented` | radio group: arrows and form value for free |
| Navigation | `navList` | `<nav>` links with `aria-current` |

Not added: tabs (needs scripted keyboard handling), toasts (timing and focus
belong to the app), date pickers. No padding of the component count.

## 4 Access

- **Humans:** the live workbench, copy buttons next to each outcome, and a Get
  Started page with honest setup.
- **Agents:** the same imports, `llms.txt`, Markdown guides in `docs/`, source
  and Git history.
- **Hosting:** Netlify builds HackerUI and Flair from the same pinned source.
  `/` is HackerUI, `/flair/` is Flair's site, `/hacker-ui.tgz` and
  `/flair/flair.tgz` are installable tarballs. No npm install command is shown
  until a release exists.
- No public auth, no external sends, no user data. Saved prefs are local and
  resettable.

## 5 Surfacing

An interactive working app over a static catalog, with a deep reference that
keeps one home per primitive.

**Eval (written before build; each item is a browser test or a measured
number):**

| Axis | Check |
| --- | --- |
| Safety | No requests to other origins; no `fetch`/form submission leaves the page; Tab reaches every control in the workbench with a visible ring; skip link works |
| Fidelity | The workbench renders the library's real classes and components; copied source equals the source that renders the demo |
| Stability | 390 and 1440, light and dark, no sideways scroll; reload keeps prefs; malformed saved prefs fall back to defaults; reset clears them |
| Flow | Invalid input shows the error tied by `aria-describedby`, focus moves to the first invalid field; fixing it clears the error; commit shows success and the record; duplicate entry shows a conflict; empty state before the first record; simulated failure shows a danger alert and keeps input |
| Cost | Package CSS and JS gz, site CSS and JS gz, build time, test time; reported here per change |

Design family, after color2k.com: Anton display (OFL, from the color2k repo),
a chunky deliberate wordmark, system sans and mono, cut-corner swatches, flat
hard shadows on hover and focus, high-contrast type on warm paper and on dark,
a sticky color/presets/scheme toolbar, a grouped anchor rail with a mobile
menu, a skip link, active links, copyable code next to the outcome, one
reading path. The hero is usable art direction and a real demo you can change
at once, distinct at 390 and 1440. No dashboard cards or gradients.

## 6 Completeness

Log of outcomes, design critique and gaps. Browser tests are preserved and
extended; build and real screenshots are checked before each report.

### Outcomes

- 2026-12-14: Sol pass 2 (final) verified 14 of 15 pass-1 fixes and found
  ten more; all fixed. Saves and removals run read, check and write inside
  Web Locks (`hacker-ui:invites`; a test with locks off fails 3/3); a refused
  storage write shows the danger alert and keeps input; a conflict lands on
  the field only if it still holds the submitted address; `/#50%` no longer
  empties the page; the initial-hash jump yields to any later navigation;
  both copied forms validate before handing off and clear errors on edit and
  Clear; the hero focuses Branch after its error renders, its tint strip
  gives 24px targets at 320, and Preview hides the meter. React `Field`
  keeps an explicit control id (links like `#email` work) and names the
  control by `aria-labelledby`. Get Started declares its form and builds
  before testing. `pnpm test` 83/83 in 102 s; site CSS 7.7 kB gz, JS
  114.2 kB gz; hacker-ui.tgz 27 kB, flair.tgz 479 kB.
- 2026-12-14: Sol pass 1 (14 findings) fixed. Deploy: the tarball check
  named the deleted `dist/recipe.js`; a stale local `dist` hid it, so build
  and typecheck now start from an empty `dist`. Library: progress fill uses
  `accentText`, segmented options are 44px on touch, Field's id always
  reaches its control. Site: saves re-read storage and sync tabs, copies are
  runnable and carry tint and scheme, `ada@example..com` is rejected, typing
  during a save is kept, role/notify drafts survive reload, saved tints must
  be opaque, copy fallback restores focus, the invites table has a caption,
  `#install` still lands, and a direct `/#section` link scrolls after render
  and fonts. Flair pinned at `421d1ed` (#218). Site CSS 7.7 kB gz, JS
  112.7 kB gz; `pnpm test` 91 s; `build-site.sh` serves `/`, `/flair/`,
  `/hacker-ui.tgz` (27 kB), `/flair/flair.tgz` (479 kB).
- 2026-12-14: Flair `e3cf477`: the shim is gone; components import
  `recipe`/`slotRecipe` from `flair`, which attaches `variantKeys`,
  `defaultVariants` and `slots`. Site landed (site worker): toolbar, live
  hero, invite workbench, rendered docs, a reference section per primitive
  with pickers generated from `variantKeys`; 46 site tests for the §5 eval.
  Site CSS 39.1 kB (7.7 kB gz), JS 359 kB (112 kB gz); `pnpm test` 60 s;
  `build-site.sh` 5 s warm. Get Started now leads with install and a first
  screen; the pin lives only in the script.
- 2026-12-14: Docs (Gemini 4 Neon): `docs/get-started.md` and seven guides,
  each checked against the code. Two findings fixed: React `Field` now keeps
  a control's own `id` and points the label at it; this file named an `info`
  alert tone that does not exist.
- 2026-12-14: llms.txt and README rewritten for the recipe API, with counts
  that `test/library.test.ts` checks against the package.
- 2026-12-14: Flair `e2ef7bd`: its `recipe`/`slotRecipe` replace the shim.
  `scripts/build-site.sh` (Netlify) serves HackerUI at `/`, Flair at `/flair/`,
  `/hacker-ui.tgz` and `/flair/flair.tgz` (25 kB and 478 kB).
  `scripts/verify-install.sh` installs both into a new Vite app: 17 classes
  from plain markup and React, all styled by one compiled stylesheet, no
  runtime. Package CSS gz and site numbers will be measured after the site lands.
- 2026-12-13: Every component is a recipe; field hint/error, alert, progress,
  emptyState, segmented, navList. 20 components, 43 parts, 10 variants with
  27 options.
- 2026-12-13: Branched from #126 `28a4239`. Baseline measured (above).
  Flair built at `47bf56c` with a `rust-std` sysroot.

### Work split

| Owner | Files |
| --- | --- |
| Lead (Opus) | `src/**`, `llms.txt`, `README.md`, `PROGRESS.md`, `package.json`, `scripts/**`, `netlify.toml`, `test/library.test.ts` |
| Site (Opus worker) | `site/**`, `test/site.test.ts`, `test/browser.ts`, `test/shots.ts`, `shots/**`, `site/public/fonts/**` |
| Docs (Gemini 4 Neon) | `docs/**` (Markdown guides and Get Started, rendered by the site) |

### Design critique and open gaps

- The hero reads as its own thing at 390 and 1440: an Anton wordmark with a
  slanted strip of preset inks that sets the tint, beside a specimen that
  really ships a build (validation, progress, live, cancel). White sheets on
  warm paper make the workbench read as a bench, not a dashboard.
- The page is one long reading path (about 57k px at 1440). The rail and the
  phone menu carry it, but splitting the reference into its own page would
  read better.
- Site JS grew from 79 to 113 kB gz: inlined example sources and the parsed
  docs. A later pass could load the reference sources on demand.
- The extruded wordmark loses punch under a yellow tint.
- Long lines in copied source scroll sideways on phones.
- No compound variants are used by the built-in components; the docs show
  one in a custom recipe rather than inventing a need.
